using System.Text.Json;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Volo.Abp;
using Volo.Abp.Modularity;
using Volo.Abp.Modularity.PlugIns;

namespace WLS.Platform;

/// <summary>
/// 提供 WLS ASP.NET Core 主機啟動入口。
/// </summary>
public static class WlsHosting
{
    private sealed class RecordedSource(string path, RunReport report) : IPlugInSource
    {
        public Type[] GetModules()
        {
            var step = report.Begin("FilePlugInSource.GetModules", path);
            try
            {
                var modules = new FilePlugInSource([path]).GetModules();
                step.DiscoveredModules = modules.Select(t => t.FullName ?? t.Name).ToArray();
                report.End();
                return modules;
            }
            catch (Exception error)
            {
                report.End(error);
                throw;
            }
        }
    }

    // 使用單一 ASP.NET 服務提供者，並明確管理 ABP 模組生命週期與 MVC 控制器探索。
    /// <summary>
    /// 探索外掛、建立 ABP 應用程式並執行 WLS 主機。
    /// </summary>
    /// <typeparam name="TModule">宿主 ABP 模組型別。</typeparam>
    /// <param name="builder">用來建置 ASP.NET Core 應用程式的建置器。</param>
    /// <returns>代表主機執行期間的工作。</returns>
    public static async Task RunWlsAsync<TModule>(this WebApplicationBuilder builder)
        where TModule : AbpModule
    {
        // 此記錄器跟隨本次宿主執行；結束時還原外層 AsyncLocal 狀態。
        var report = new RunReport(builder.Environment);
        var previous = RunReport.Current.Value;
        RunReport.Current.Value = report;
        try
        {
            report.Save("starting");
            await RunHostAsync<TModule>(builder, report);
            report.Save("stopped");
        }
        catch (Exception error)
        {
            report.Abort(error);
            throw;
        }
        finally
        {
            RunReport.Current.Value = previous;
        }
    }

    private static async Task RunHostAsync<TModule>(WebApplicationBuilder builder, RunReport report)
        where TModule : AbpModule
    {
        // 將外掛探索、ABP 建置、初始化、HTTP 啟動與關閉分別記成可追蹤步驟。
        report.Begin("PluginCatalog.Discover");
        var catalog = PluginCatalog.Discover(builder, report);
        report.Bind(catalog.Backends);
        report.End();
        report.Save("starting");
        report.Begin("AbpApplicationFactory.CreateAsync");
        using var abp = await AbpApplicationFactory.CreateAsync<TModule>(builder.Services, options =>
        {
            // 僅載入外掛明確指定的模組組件，不掃描複製到目錄中的平台相依項。
            foreach (var path in catalog.ServerAssemblies)
            {
                report.Begin("PlugInSources.Add", path);
                options.PlugInSources.Add(new RecordedSource(path, report));
                report.End();
            }
        });
        report.End();
        report.Modules = abp.Modules.Select(m => new
        {
            module = m.Type.FullName, assembly = m.Type.Assembly.FullName, path = m.Type.Assembly.Location,
            pluginIds = report.Ids(m.Type.Assembly.Location), tracked = m.Instance is WlsModule,
            dependencies = m.Dependencies.Select(d => d.Type.FullName).ToArray()
        }).ToArray();
        report.Save("starting");
        report.Begin("AddControllers");
        var plugins = abp.Modules.Select(m => m.Instance).OfType<WlsModule>().ToArray();
        var mvc = builder.Services.AddControllers();
        foreach (var assembly in abp.Modules.SelectMany(m => m.AllAssemblies).Distinct())
        {
            report.Begin("AddApplicationPart", assembly.Location);
            mvc.AddApplicationPart(assembly);
            report.End();
        }
        report.End();
        report.Begin("WebApplicationBuilder.Build");

        await using var app = builder.Build();
        report.End();
        report.Begin("ConfigurePipeline");
        void LogFailures()
        {
            foreach (var plugin in plugins) plugin.LogFailures(app.Logger);
        }
        LogFailures();
        if (app.Environment.IsDevelopment())
            foreach (var assembly in abp.Modules.SelectMany(m => m.AllAssemblies).Distinct())
                app.Logger.LogInformation("Loaded WLS module assembly: {AssemblyPath}", assembly.Location);
        app.MapStaticAssets();
        foreach (var plugin in catalog.Installed.Where(p => p.WebDirectory != null))
        {
            report.Begin("UseStaticFiles", plugin.WebDirectory).PluginIds = [plugin.Manifest.Id];
            var provider = new PhysicalFileProvider(plugin.WebDirectory!);
            app.Lifetime.ApplicationStopped.Register(provider.Dispose);
            app.UseStaticFiles(new StaticFileOptions
            {
                FileProvider = provider,
                RequestPath = $"/plugin-assets/{plugin.Manifest.Id}/{plugin.Manifest.Version}"
            });
            report.End();
        }

        // MVC 可能會在初始化完成前快取動作描述資訊。
        var disabled = new HashSet<System.Reflection.Assembly>();
        app.UseRouting();
        app.Use(async (context, next) =>
        {
            var action = context.GetEndpoint()?.Metadata.GetMetadata<ControllerActionDescriptor>();
            if (action != null && disabled.Contains(action.ControllerTypeInfo.Assembly))
            {
                context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
                return;
            }
            await next(context);
        });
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
            // 路徑只使用 PathBase 與固定常數，不取自外掛清單。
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

        report.End();
        report.Begin("Abp.InitializeAsync");
        try
        {
            await abp.InitializeAsync(app.Services);
            report.End();
        }
        finally
        {
            LogFailures();
        }
        // MVC 動作已經建立，故障模組的組件會由請求中介軟體回覆 503。
        foreach (var plugin in plugins.Where(p => p.IsFaulted))
        {
            var assembly = plugin.GetType().Assembly;
            disabled.Add(assembly);
            report.Begin("DisableBackend", assembly.Location);
            catalog.DisableBackend(assembly.Location);
            report.End();
        }
        try
        {
            report.Begin("WebApplication.StartAsync");
            await app.StartAsync();
            report.End();
            report.Save("running");
            report.Begin("WaitForShutdownAsync");
            await app.WaitForShutdownAsync();
            report.End();
        }
        catch (Exception error)
        {
            report.End(error);
            throw;
        }
        finally
        {
            try
            {
                report.Begin("Abp.ShutdownAsync");
                await abp.ShutdownAsync();
                report.End();
            }
            finally
            {
                LogFailures();
            }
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
