using System.Text.Json;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Volo.Abp;
using Volo.Abp.Modularity;
using Volo.Abp.Modularity.PlugIns;

namespace WLS.Platform;

public static class WlsHosting
{
    // ABP Core only: one ASP.NET service provider, explicit module lifecycle and MVC application parts.
    public static async Task RunWlsAsync<TModule>(this WebApplicationBuilder builder)
        where TModule : AbpModule
    {
        var catalog = PluginCatalog.Discover(builder);
        using var abp = await AbpApplicationFactory.CreateAsync<TModule>(builder.Services, options =>
        {
            // Load only the explicitly declared module assemblies, not copied platform dependencies.
            options.PlugInSources.AddFiles(catalog.ServerAssemblies.ToArray());
        });
        var mvc = builder.Services.AddControllers();
        foreach (var assembly in abp.Modules.SelectMany(m => m.AllAssemblies).Distinct())
            mvc.AddApplicationPart(assembly);

        await using var app = builder.Build();
        if (app.Environment.IsDevelopment())
            foreach (var assembly in abp.Modules.SelectMany(m => m.AllAssemblies).Distinct())
                app.Logger.LogInformation("Loaded WLS module assembly: {AssemblyPath}", assembly.Location);
        app.MapStaticAssets();
        foreach (var plugin in catalog.Installed.Where(p => p.WebDirectory != null))
        {
            var provider = new PhysicalFileProvider(plugin.WebDirectory!);
            app.Lifetime.ApplicationStopped.Register(provider.Dispose);
            app.UseStaticFiles(new StaticFileOptions
            {
                FileProvider = provider,
                RequestPath = $"/plugin-assets/{plugin.Manifest.Id}/{plugin.Manifest.Version}"
            });
        }

        app.MapControllers();
        app.MapGet("/api/wls/runtime", (HttpContext context) =>
        {
            context.Response.Headers.CacheControl = "no-store";
            return GetRuntime(app.Environment.IsDevelopment(), context.Request.PathBase);
        });
        app.MapGet("/api/wls/plugins", (HttpContext context) =>
        {
            context.Response.Headers.CacheControl = "no-store";
            return catalog.GetEntries(context.Request.PathBase);
        });
        app.MapGet("/", (HttpContext ctx) => Results.Redirect($"{ctx.Request.PathBase}/app/"));
        if (app.Environment.IsDevelopment())
            app.MapGet("/web", (HttpContext ctx) => Results.Redirect($"{ctx.Request.PathBase}/app/"));
        app.MapFallback("/app/{*path:nonfile}", (HttpContext ctx) =>
        {
            ctx.Response.Headers.CacheControl = "no-store";
            var pathBase = ctx.Request.PathBase.ToString();
            var runtime = GetRuntime(app.Environment.IsDevelopment(), pathBase);
            var importMap = JsonSerializer.Serialize(new { imports = runtime.Imports });
            // Paths originate from PathBase and fixed trusted constants, not plugin manifests.
            var prefix = System.Net.WebUtility.HtmlEncode($"{pathBase}/_content/WLS.Platform");
            var baseJson = JsonSerializer.Serialize(pathBase);
            var html = $$"""
                <!doctype html>
                <html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
                <title>WLS · 模块化平台</title>
                <link rel="stylesheet" href="{{prefix}}/runtime/{{runtime.Mode}}/shared.css">
                <link rel="stylesheet" href="{{prefix}}/host/host.css">
                <script type="importmap">{{importMap}}</script>
                <script>window.__WLS_BASE__={{baseJson}};</script>
                </head><body><div id="app">正在初始化 WLS…</div>
                <script type="module" src="{{prefix}}/host/host.js"></script></body></html>
                """;
            return Results.Content(html, "text/html; charset=utf-8");
        });

        await abp.InitializeAsync(app.Services);
        try
        {
            await app.StartAsync();
            await app.WaitForShutdownAsync();
        }
        finally
        {
            await abp.ShutdownAsync();
        }
    }

    private static RuntimeManifest GetRuntime(bool dev, string pathBase)
    {
        var mode = dev ? "development" : "production";
        var root = $"{pathBase}/_content/WLS.Platform/runtime/{mode}/";
        return new(PluginCatalog.RuntimeVersion, mode, new()
        {
            ["vue"] = root + "vue.js",
            ["vue-router"] = root + "vue-router.js",
            ["pinia"] = root + "pinia.js",
            ["element-plus"] = root + "element-plus.js",
            ["@element-plus/icons-vue"] = root + "icons.js",
            ["@wls-dev/sdk"] = root + "sdk.js",
            ["@wls-dev/ui"] = root + "ui.js"
        });
    }
    private sealed record RuntimeManifest(string Version, string Mode, Dictionary<string, string> Imports);
}
