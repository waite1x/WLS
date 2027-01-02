using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;

namespace WLS.Platform;

/// <summary>
/// 外掛前端入口與樣式檔設定。
/// </summary>
/// <param name="Entry">相對於外掛 Web 目錄的進入點。</param>
/// <param name="Styles">相對於外掛 Web 目錄的樣式檔路徑。</param>
public sealed record WebDefinition(string Entry, string[]? Styles);
/// <summary>
/// 外掛後端組件設定。
/// </summary>
/// <param name="Assembly">相對於伺服器外掛目錄的組件檔名。</param>
public sealed record ServerDefinition(string Assembly);
/// <summary>
/// 描述可安裝外掛的清單資料。
/// </summary>
/// <param name="Id">外掛的唯一識別碼。</param>
/// <param name="Name">外掛顯示名稱。</param>
/// <param name="Version">外掛版本。</param>
/// <param name="RuntimeVersion">相容的 WLS 執行階段版本。</param>
/// <param name="Server">後端組件設定，未提供時不載入後端模組。</param>
/// <param name="Web">前端入口設定，未提供時不公開前端入口。</param>
public sealed record PluginManifest(string Id, string Name, string Version,
    string RuntimeVersion, ServerDefinition? Server, WebDefinition? Web);
/// <summary>
/// 提供給 WLS 前端執行階段的外掛入口資料。
/// </summary>
/// <param name="Id">外掛唯一識別碼。</param>
/// <param name="Name">外掛顯示名稱。</param>
/// <param name="Version">外掛版本。</param>
/// <param name="RuntimeVersion">相容的執行階段版本。</param>
/// <param name="Entry">前端模組的載入網址。</param>
/// <param name="Styles">前端樣式檔網址。</param>
/// <param name="ViteClient">開發模式使用的 Vite 客戶端網址。</param>
public sealed record PluginEntry(string Id, string Name, string Version,
    string RuntimeVersion, string Entry, string[] Styles, string? ViteClient);
internal sealed record InstalledPlugin(PluginManifest Manifest, string Directory, string? WebDirectory, string? ServerAssembly);

internal sealed class PluginCatalog
{
    internal const string RuntimeVersion = "0.1.0";
    internal readonly List<InstalledPlugin> Installed = [];
    internal readonly List<PluginEntry> Development = [];
    private readonly Dictionary<string, string> DevelopmentAssemblies = new(StringComparer.Ordinal);
    private const string SystemPluginId = "system";

    internal static PluginCatalog Discover(WebApplicationBuilder builder, RunReport report)
    {
        var catalog = new PluginCatalog();
        var root = Path.GetFullPath(builder.Configuration["Wls:PluginsDirectory"] ?? "plugins", AppContext.BaseDirectory);
        if (Directory.Exists(root))
        {
            foreach (var dir in Directory.EnumerateDirectories(root).Order())
            {
                var file = Path.Combine(dir, "plugin.json");
                if (!File.Exists(file)) continue;
                var step = report.Begin("DiscoverInstalled", file);
                var manifest = JsonSerializer.Deserialize<PluginManifest>(File.ReadAllText(file), new JsonSerializerOptions(JsonSerializerDefaults.Web))
                    ?? throw new InvalidDataException($"Empty manifest: {file}");
                step.PluginIds = [manifest.Id];
                step.Name = manifest.Name;
                step.Version = manifest.Version;
                ValidateExternalId(manifest.Id);
                if (manifest.RuntimeVersion != RuntimeVersion)
                    throw new InvalidDataException($"Plugin {manifest.Id}: incompatible runtime {manifest.RuntimeVersion}");
                if (catalog.Installed.Any(p => p.Manifest.Id == manifest.Id))
                    throw new InvalidDataException($"Duplicate plugin id: {manifest.Id}");
                if (!Regex.IsMatch(manifest.Version, @"^[0-9]+\.[0-9]+\.[0-9]+$"))
                    throw new InvalidDataException("Invalid plugin version");
                string? web = null, server = null;
                if (manifest.Web is not null)
                {
                    web = Path.Combine(dir, "web");
                    ValidateFile(web, manifest.Web.Entry);
                    foreach (var css in manifest.Web.Styles ?? []) ValidateFile(web, css);
                }
                if (manifest.Server is not null)
                {
                    var serverDirectory = Path.Combine(dir, "server");
                    ValidateFile(serverDirectory, manifest.Server.Assembly);
                    server = ValidateAssembly(Path.Combine(serverDirectory, manifest.Server.Assembly));
                }
                catalog.Installed.Add(new(manifest, dir, web, server));
                report.End();
            }
        }
        if (builder.Environment.IsDevelopment())
        {
            var sharedOrigin = builder.Configuration["Wls:PluginDevServer"];
            if (!string.IsNullOrWhiteSpace(sharedOrigin))
                catalog.DiscoverFrontends(builder.Environment.ContentRootPath, LocalOrigin(sharedOrigin), report);

            var ids = new HashSet<string>(StringComparer.Ordinal);
            foreach (var item in builder.Configuration.GetSection("Wls:DevelopmentPlugins").GetChildren())
            {
                var step = report.Begin("DiscoverDevelopment", item.Path);
                var id = item["Id"] ?? throw new InvalidDataException("Dev plugin Id missing");
                step.PluginIds = [id];
                step.Name = item["Name"] ?? id;
                ValidateExternalId(id);
                if (!ids.Add(id)) throw new InvalidDataException($"Duplicate development plugin id: {id}");

                // 本機開發設定可直接指向外掛獨立建置的 Debug 輸出。
                var assembly = item["ServerAssembly"];
                var webOrigin = item["Origin"];
                if (string.IsNullOrWhiteSpace(assembly) && string.IsNullOrWhiteSpace(webOrigin))
                    throw new InvalidDataException($"Dev plugin {id} must specify ServerAssembly or Origin.");
                if (!string.IsNullOrWhiteSpace(assembly))
                    catalog.DevelopmentAssemblies.Add(id, ValidateAssembly(
                        Path.GetFullPath(assembly, builder.Environment.ContentRootPath)));

                if (string.IsNullOrWhiteSpace(sharedOrigin) && !string.IsNullOrWhiteSpace(webOrigin))
                {
                    var origin = LocalOrigin(webOrigin);
                    catalog.Development.Add(new(id, item["Name"] ?? id, "0.1.0", RuntimeVersion,
                        new Uri(origin, "/src/index.ts").AbsoluteUri, [], new Uri(origin, "/@vite/client").AbsoluteUri));
                }
                report.End();
            }
        }
        return catalog;
    }

    private static Uri LocalOrigin(string value)
    {
        if (!Uri.TryCreate(value, UriKind.Absolute, out var origin) ||
            origin.Scheme != "http" || !origin.IsLoopback || origin.AbsolutePath != "/" ||
            origin.UserInfo.Length != 0 || origin.Query.Length != 0 || origin.Fragment.Length != 0)
            throw new InvalidDataException("Dev plugin must use a local HTTP origin.");
        return origin;
    }

    private void DiscoverFrontends(string hostRoot, Uri origin, RunReport report)
    {
        var plugins = Path.GetFullPath("../plugins", hostRoot);
        if (!Directory.Exists(plugins)) return;
        var ids = new HashSet<string>(StringComparer.Ordinal);
        var client = new Uri(origin, "/@vite/client").AbsoluteUri;
        foreach (var dir in Directory.EnumerateDirectories(plugins).Order())
        {
            var file = Path.Combine(dir, "plugin.json");
            if (!File.Exists(file) || !File.Exists(Path.Combine(dir, "frontend", "src", "index.ts"))) continue;
            var step = report.Begin("DiscoverFrontend", file);
            var manifest = JsonSerializer.Deserialize<PluginManifest>(File.ReadAllText(file), JsonSerializerOptions.Web)
                ?? throw new InvalidDataException($"Empty manifest: {file}");
            step.PluginIds = [manifest.Id];
            step.Name = manifest.Name;
            step.Version = manifest.Version;
            ValidateExternalId(manifest.Id);
            if (!ids.Add(manifest.Id) || manifest.RuntimeVersion != RuntimeVersion)
                throw new InvalidDataException($"Duplicate or incompatible development plugin: {file}");
            var folder = Uri.EscapeDataString(Path.GetFileName(dir));
            var entry = new Uri(origin, $"/{folder}/frontend/src/index.ts");
            Development.Add(new(manifest.Id, manifest.Name, manifest.Version, manifest.RuntimeVersion,
                entry.AbsoluteUri, [], client));
            report.End();
        }
    }

    internal IEnumerable<string> ServerAssemblies => Backends.Values.Distinct(StringComparer.Ordinal);

    internal Dictionary<string, string> Backends
    {
        get
        {
            var assemblies = Installed.Where(p => p.ServerAssembly != null)
                .ToDictionary(p => p.Manifest.Id, p => p.ServerAssembly!, StringComparer.Ordinal);
            foreach (var (id, file) in DevelopmentAssemblies) assemblies[id] = file;
            return assemblies;
        }
    }

    private readonly HashSet<string> _disabled = new(StringComparer.Ordinal);

    internal void DisableBackend(string path)
    {
        var comparison = OperatingSystem.IsWindows() ? StringComparison.OrdinalIgnoreCase : StringComparison.Ordinal;
        foreach (var (id, assembly) in Backends)
            if (string.Equals(assembly, path, comparison))
                _disabled.Add(id);
    }

    internal PluginEntry[] GetEntries(string pathBase)
    {
        var entries = Installed.Where(p => p.Manifest.Web != null)
            .Select(p =>
            {
                var prefix = $"{pathBase}/plugin-assets/{p.Manifest.Id}/{p.Manifest.Version}/";
                return new PluginEntry(p.Manifest.Id, p.Manifest.Name, p.Manifest.Version,
                    p.Manifest.RuntimeVersion, prefix + p.Manifest.Web!.Entry,
                    (p.Manifest.Web.Styles ?? []).Select(s => prefix + s).ToArray(), null);
            }).ToDictionary(x => x.Id);
        entries.Add(SystemPluginId, new(SystemPluginId, "系统信息", RuntimeVersion, RuntimeVersion,
            $"{pathBase}/_content/WLS.Platform/host/system.js", [], null));
        foreach (var dev in Development) entries[dev.Id] = dev;
        return entries.Values.Where(x => !_disabled.Contains(x.Id)).OrderBy(x => x.Id).ToArray();
    }

    private static void ValidateExternalId(string id)
    {
        if (!Regex.IsMatch(id, @"^[a-z][a-z0-9-]{0,63}$")) throw new InvalidDataException($"Invalid plugin id: {id}");
        if (id == SystemPluginId) throw new InvalidDataException($"Reserved built-in plugin id: {id}");
    }

    private static string ValidateAssembly(string file)
    {
        if (!file.EndsWith(".dll", StringComparison.OrdinalIgnoreCase))
            throw new InvalidDataException($"Plugin assembly must be a DLL: {file}");
        if (!File.Exists(file)) throw new FileNotFoundException("Plugin assembly missing; build the plugin first.", file);
        return file;
    }

    private static void ValidateFile(string root, string relative)
    {
        // 僅接受安全的網址路徑片段，拒絕路徑穿越、絕對路徑與平台專用分隔符號。
        if (string.IsNullOrWhiteSpace(relative) || relative.Split('/').Any(s => s is "." or ".." || !Regex.IsMatch(s, @"^[a-zA-Z0-9_.-]+$")))
            throw new InvalidDataException($"Invalid relative file: {relative}");
        var full = Path.Combine(root, relative);
        if (!File.Exists(full)) throw new FileNotFoundException("Plugin entry missing", full);
    }
}
