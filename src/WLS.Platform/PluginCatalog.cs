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
internal sealed record InstalledPlugin(PluginManifest Manifest, string Directory, string? WebDirectory, string? ServerDirectory);

internal sealed class PluginCatalog
{
    internal const string RuntimeVersion = "0.1.0";
    internal readonly List<InstalledPlugin> Installed = [];
    internal readonly List<PluginEntry> Development = [];

    internal static PluginCatalog Discover(WebApplicationBuilder builder)
    {
        var catalog = new PluginCatalog();
        var root = Path.GetFullPath(builder.Configuration["Wls:PluginsDirectory"] ?? "plugins", builder.Environment.ContentRootPath);
        if (Directory.Exists(root))
        {
            foreach (var dir in Directory.EnumerateDirectories(root).Order())
            {
                var file = Path.Combine(dir, "plugin.json");
                if (!File.Exists(file)) continue;
                var manifest = JsonSerializer.Deserialize<PluginManifest>(File.ReadAllText(file), new JsonSerializerOptions(JsonSerializerDefaults.Web))
                    ?? throw new InvalidDataException($"Empty manifest: {file}");
                ValidateId(manifest.Id);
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
                    server = Path.Combine(dir, "server");
                    ValidateFile(server, manifest.Server.Assembly);
                }
                catalog.Installed.Add(new(manifest, dir, web, server));
            }
        }
        if (builder.Environment.IsDevelopment())
        {
            foreach (var item in builder.Configuration.GetSection("Wls:DevelopmentPlugins").GetChildren())
            {
                var id = item["Id"] ?? throw new InvalidDataException("Dev plugin Id missing");
                ValidateId(id);
                var origin = new Uri(item["Origin"] ?? throw new InvalidDataException("Dev Origin missing"));
                if (origin.Scheme != "http" || !origin.IsLoopback || origin.AbsolutePath != "/" ||
                    origin.UserInfo.Length != 0 || origin.Query.Length != 0 || origin.Fragment.Length != 0)
                    throw new InvalidDataException("Dev plugin must use a local HTTP origin.");
                catalog.Development.Add(new(id, item["Name"] ?? id, "0.1.0", RuntimeVersion,
                    new Uri(origin, "/src/index.ts").AbsoluteUri, [], new Uri(origin, "/@vite/client").AbsoluteUri));
            }
            if (catalog.Development.Select(p => p.Id).Distinct().Count() != catalog.Development.Count)
                throw new InvalidDataException("Duplicate development plugin id");
        }
        return catalog;
    }

    internal IEnumerable<string> ServerDirectories => Installed.Where(p => p.ServerDirectory != null).Select(p => p.ServerDirectory!);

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
        foreach (var dev in Development) entries[dev.Id] = dev;
        return entries.Values.OrderBy(x => x.Id).ToArray();
    }

    private static void ValidateId(string id)
    {
        if (!Regex.IsMatch(id, @"^[a-z][a-z0-9-]{0,63}$")) throw new InvalidDataException($"Invalid plugin id: {id}");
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
