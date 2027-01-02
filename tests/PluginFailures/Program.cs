using System.Text.Json;
using System.Net;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.AspNetCore.Mvc;
using Volo.Abp;
using Volo.Abp.Modularity;
using WLS.Platform;

var file = Path.Combine(AppContext.BaseDirectory, "wls-run.json");
var invalid = WebApplication.CreateBuilder(args);
var root = Directory.CreateTempSubdirectory();
try
{
    var folder = root.CreateSubdirectory("bad");
    File.WriteAllText(Path.Combine(folder.FullName, "plugin.json"), "{");
    invalid.Configuration["Wls:PluginsDirectory"] = root.FullName;
    await invalid.RunWlsAsync<TestHost>();
    throw new Exception("Invalid manifest accepted");
}
catch (JsonException) { }
finally
{
    root.Delete(true);
}
using var failed = JsonDocument.Parse(File.ReadAllText(file));
if (failed.RootElement.GetProperty("status").GetString() != "failed" ||
    failed.RootElement.GetProperty("error").GetProperty("message").GetString() == null)
    throw new Exception("Missing startup failure");

var builder = WebApplication.CreateBuilder(new WebApplicationOptions { Args = args, EnvironmentName = "Development" });
builder.Configuration["Wls:DevelopmentPlugins:0:Id"] = "broken";
builder.Configuration["Wls:DevelopmentPlugins:0:ServerAssembly"] = typeof(Broken).Assembly.Location;
builder.WebHost.UseUrls("http://127.0.0.1:0");
var probe = new TaskCompletionSource<IServiceProvider>(TaskCreationOptions.RunContinuationsAsynchronously);
builder.Services.AddSingleton(provider => new Root(provider));
builder.Services.AddSingleton(probe);
var host = builder.RunWlsAsync<TestHost>();
await Task.WhenAny(host, probe.Task).WaitAsync(TimeSpan.FromSeconds(20));
if (host.IsCompleted) await host;
var provider = await probe.Task;
var lifetime = provider.GetRequiredService<IHostApplicationLifetime>();
try
{
    var address = provider.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()!.Addresses.Single();
    using var client = new HttpClient { BaseAddress = new Uri(address) };
    using var running = JsonDocument.Parse(File.ReadAllText(file));
    if (running.RootElement.GetProperty("status").GetString() != "running" ||
        !running.RootElement.GetProperty("plugins")[0].GetProperty("disabled").GetBoolean())
        throw new Exception("Missing running snapshot");
    if (provider.GetService<Marker>() != null || Broken.Initialized ||
        (await client.GetAsync("/broken")).StatusCode != HttpStatusCode.ServiceUnavailable ||
        (await client.GetAsync("/api/wls/system")).StatusCode != HttpStatusCode.OK)
        throw new Exception("Plugin isolation failed");
}
finally
{
    lifetime.StopApplication();
    await host;
}
if (!Broken.Stopped) throw new Exception("Shutdown skipped");

using var stopped = JsonDocument.Parse(File.ReadAllText(file));
var report = stopped.RootElement;
var steps = report.GetProperty("steps").EnumerateArray().ToArray();
JsonElement Step(string method) => steps.Single(s => s.GetProperty("method").GetString() == method);
if (report.GetProperty("runId").GetGuid() == failed.RootElement.GetProperty("runId").GetGuid() ||
    report.GetProperty("status").GetString() != "stopped" ||
    report.GetProperty("startupMs").GetDouble() <= 0 ||
    Step("FilePlugInSource.GetModules").GetProperty("pluginIds")[0].GetString() != "broken" ||
    !Step("ConfigureServicesAsync").GetProperty("rolledBack").GetBoolean() ||
    Step("OnApplicationInitializationAsync").GetProperty("status").GetString() != "skipped" ||
    Step("OnApplicationShutdownAsync").GetProperty("error").GetProperty("message").GetString() != "Expected shutdown failure" ||
    steps.Any(s => s.GetProperty("durationMs").GetDouble() < 0))
    throw new Exception("Incomplete run report");

[DependsOn(typeof(WlsPlatformModule))]
public class TestHost : AbpModule
{
    public override void OnApplicationInitialization(ApplicationInitializationContext context)
    {
        var provider = context.ServiceProvider.GetRequiredService<Root>().Provider;
        var probe = provider.GetRequiredService<TaskCompletionSource<IServiceProvider>>();
        provider.GetRequiredService<IHostApplicationLifetime>().ApplicationStarted.Register(() => probe.SetResult(provider));
    }
}

public record Root(IServiceProvider Provider);
public class Marker { }

public class Broken : WlsModule
{
    public static bool Initialized, Stopped;

    protected override async Task OnConfigureServicesAsync(ServiceConfigurationContext context)
    {
        context.Services.AddSingleton(new Marker());
        await Task.Yield();
        throw new InvalidOperationException("Expected configuration failure");
    }

    protected override void OnPluginApplicationInitialization(ApplicationInitializationContext context) => Initialized = true;

    protected override void OnPluginApplicationShutdown(ApplicationShutdownContext context)
    {
        Stopped = true;
        throw new InvalidOperationException("Expected shutdown failure");
    }
}

public class BrokenController : ControllerBase
{
    [HttpGet("/broken")]
    public string Get() => "unexpected";
}
