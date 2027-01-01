using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;

namespace WLS.Platform;

public sealed record WebDefinition(string Entry, string[]? Styles);
public sealed record ServerDefinition(string Assembly);
public sealed record PluginManifest(string Id, string Name, string Version,
    string RuntimeVersion, ServerDefinition? Server, WebDefinition? Web);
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

    internal static PluginCatalog Discover(WebApplicationBuilder builder)
    {
        var catalog = new PluginCatalog();
        var root = Path.GetFullPath(builder.Configuration["Wls:PluginsDirectory"] ?? "plugins", AppContext.BaseDirectory);
        if (Directory.Exists(root))
        {
            foreach (var dir in Directory.EnumerateDirectories(root).Order())
            {
                var file = Path.Combine(dir, "plugin.json");
                if (!File.Exists(file)) continue;
                var manifest = JsonSerializer.Deserialize<PluginManifest>(File.ReadAllText(file), new JsonSerializerOptions(JsonSerializerDefaults.Web))
                    ?? throw new InvalidDataException($"Empty manifest: {file}");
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
            }
        }
        if (builder.Environment.IsDevelopment())
        {
            var sharedOrigin = builder.Configuration["Wls:PluginDevServer"];
            if (!string.IsNullOrWhiteSpace(sharedOrigin))
                catalog.DiscoverFrontends(builder.Environment.ContentRootPath, LocalOrigin(sharedOrigin));

            var ids = new HashSet<string>(StringComparer.Ordinal);
            foreach (var item in builder.Configuration.GetSection("Wls:DevelopmentPlugins").GetChildren())
            {
                var id = item["Id"] ?? throw new InvalidDataException("Dev plugin Id missing");
                ValidateExternalId(id);
                if (!ids.Add(id)) throw new InvalidDataException($"Duplicate development plugin id: {id}");

                // Trusted local configuration points directly at the plugin's independent Debug output.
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

    private void DiscoverFrontends(string hostRoot, Uri origin)
    {
        var plugins = Path.GetFullPath("../plugins", hostRoot);
        if (!Directory.Exists(plugins)) return;
        var ids = new HashSet<string>(StringComparer.Ordinal);
        var client = new Uri(origin, "/@vite/client").AbsoluteUri;
        foreach (var dir in Directory.EnumerateDirectories(plugins).Order())
        {
            var file = Path.Combine(dir, "plugin.json");
            if (!File.Exists(file) || !File.Exists(Path.Combine(dir, "frontend", "src", "index.ts"))) continue;
            var manifest = JsonSerializer.Deserialize<PluginManifest>(File.ReadAllText(file), JsonSerializerOptions.Web)
                ?? throw new InvalidDataException($"Empty manifest: {file}");
            ValidateExternalId(manifest.Id);
            if (!ids.Add(manifest.Id) || manifest.RuntimeVersion != RuntimeVersion)
                throw new InvalidDataException($"Duplicate or incompatible development plugin: {file}");
            var folder = Uri.EscapeDataString(Path.GetFileName(dir));
            var entry = new Uri(origin, $"/{folder}/frontend/src/index.ts");
            Development.Add(new(manifest.Id, manifest.Name, manifest.Version, manifest.RuntimeVersion,
                entry.AbsoluteUri, [], client));
        }
    }

    internal IEnumerable<string> ServerAssemblies
    {
        get
        {
            var assemblies = Installed.Where(p => p.ServerAssembly != null)
                .ToDictionary(p => p.Manifest.Id, p => p.ServerAssembly!, StringComparer.Ordinal);
            foreach (var (id, file) in DevelopmentAssemblies) assemblies[id] = file;
            return assemblies.Values.Distinct(StringComparer.Ordinal);
        }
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
        return entries.Values.OrderBy(x => x.Id).ToArray();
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
        // Only safe URL path segments; reject traversal, absolute paths and platform-specific separators.
        if (string.IsNullOrWhiteSpace(relative) || relative.Split('/').Any(s => s is "." or ".." || !Regex.IsMatch(s, @"^[a-zA-Z0-9_.-]+$")))
            throw new InvalidDataException($"Invalid relative file: {relative}");
        var full = Path.Combine(root, relative);
        if (!File.Exists(full)) throw new FileNotFoundException("Plugin entry missing", full);
    }
}
