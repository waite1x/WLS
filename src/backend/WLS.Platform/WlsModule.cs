using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Volo.Abp;
using Volo.Abp.Modularity;

namespace WLS.Platform;

/// <summary>
/// WLS 後端外掛模組的基底類別。由基底類別保留 ABP 生命週期入口，統一攔截外掛例外，
/// 並在服務設定階段失敗時還原服務註冊。外掛應覆寫受保護的 OnPlugin 或 On... 鉤子。
/// </summary>
[DependsOn(typeof(WlsPlatformModule))]
public abstract class WlsModule : AbpModule
{
    private int _faulted;

    /// <summary>
    /// 取得此模組是否已在生命週期鉤子中發生錯誤。
    /// </summary>
    public bool IsFaulted => Volatile.Read(ref _faulted) != 0;

    /// <summary>
    /// 在服務預設定階段執行外掛鉤子，並攔截外掛例外。
    /// </summary>
    public sealed override void PreConfigureServices(ServiceConfigurationContext context) =>
        Run("PreConfigureServices", () => OnPreConfigureServices(context), context.Services);

    /// <summary>
    /// 非同步執行服務預設定鉤子，並攔截外掛例外。
    /// </summary>
    public sealed override Task PreConfigureServicesAsync(ServiceConfigurationContext context) =>
        RunAsync("PreConfigureServicesAsync", () => OnPreConfigureServicesAsync(context), context.Services);

    /// <summary>
    /// 在服務設定階段執行外掛鉤子，失敗時還原服務註冊。
    /// </summary>
    public sealed override void ConfigureServices(ServiceConfigurationContext context) =>
        Run("ConfigureServices", () => OnConfigureServices(context), context.Services);

    /// <summary>
    /// 非同步執行服務設定鉤子，失敗時還原服務註冊。
    /// </summary>
    public sealed override Task ConfigureServicesAsync(ServiceConfigurationContext context) =>
        RunAsync("ConfigureServicesAsync", () => OnConfigureServicesAsync(context), context.Services);

    /// <summary>
    /// 在服務後設定階段執行外掛鉤子，並攔截外掛例外。
    /// </summary>
    public sealed override void PostConfigureServices(ServiceConfigurationContext context) =>
        Run("PostConfigureServices", () => OnPostConfigureServices(context), context.Services);

    /// <summary>
    /// 非同步執行服務後設定鉤子，並攔截外掛例外。
    /// </summary>
    public sealed override Task PostConfigureServicesAsync(ServiceConfigurationContext context) =>
        RunAsync("PostConfigureServicesAsync", () => OnPostConfigureServicesAsync(context), context.Services);

    /// <summary>
    /// 在應用程式預初始化階段執行外掛鉤子。
    /// </summary>
    public sealed override void OnPreApplicationInitialization(ApplicationInitializationContext context) =>
        Run("OnPreApplicationInitialization", () => OnPluginPreApplicationInitialization(context));

    /// <summary>
    /// 非同步執行應用程式預初始化鉤子。
    /// </summary>
    public sealed override Task OnPreApplicationInitializationAsync(ApplicationInitializationContext context) =>
        RunAsync("OnPreApplicationInitializationAsync", () => OnPluginPreApplicationInitializationAsync(context));

    /// <summary>
    /// 在應用程式初始化階段執行外掛鉤子。
    /// </summary>
    public sealed override void OnApplicationInitialization(ApplicationInitializationContext context) =>
        Run("OnApplicationInitialization", () => OnPluginApplicationInitialization(context));

    /// <summary>
    /// 非同步執行應用程式初始化鉤子。
    /// </summary>
    public sealed override Task OnApplicationInitializationAsync(ApplicationInitializationContext context) =>
        RunAsync("OnApplicationInitializationAsync", () => OnPluginApplicationInitializationAsync(context));

    /// <summary>
    /// 在應用程式後初始化階段執行外掛鉤子。
    /// </summary>
    public sealed override void OnPostApplicationInitialization(ApplicationInitializationContext context) =>
        Run("OnPostApplicationInitialization", () => OnPluginPostApplicationInitialization(context));

    /// <summary>
    /// 非同步執行應用程式後初始化鉤子。
    /// </summary>
    public sealed override Task OnPostApplicationInitializationAsync(ApplicationInitializationContext context) =>
        RunAsync("OnPostApplicationInitializationAsync", () => OnPluginPostApplicationInitializationAsync(context));

    /// <summary>
    /// 在應用程式關閉階段執行外掛清理鉤子。
    /// </summary>
    public sealed override void OnApplicationShutdown(ApplicationShutdownContext context) =>
        Run("OnApplicationShutdown", () => OnPluginApplicationShutdown(context));

    /// <summary>
    /// 非同步執行應用程式關閉與外掛清理鉤子。
    /// </summary>
    public sealed override Task OnApplicationShutdownAsync(ApplicationShutdownContext context) =>
        RunAsync("OnApplicationShutdownAsync", () => OnPluginApplicationShutdownAsync(context));

    /// <summary>
    /// 供外掛覆寫的服務預設定同步鉤子。
    /// </summary>
    /// <param name="context">目前模組服務設定內容。</param>
    protected virtual void OnPreConfigureServices(ServiceConfigurationContext context) { }
    /// <summary>
    /// 供外掛覆寫的服務預設定非同步鉤子。
    /// </summary>
    protected virtual Task OnPreConfigureServicesAsync(ServiceConfigurationContext context)
    {
        OnPreConfigureServices(context);
        return Task.CompletedTask;
    }
    /// <summary>
    /// 供外掛覆寫的服務設定同步鉤子。
    /// </summary>
    protected virtual void OnConfigureServices(ServiceConfigurationContext context) { }
    /// <summary>
    /// 供外掛覆寫的服務設定非同步鉤子。
    /// </summary>
    protected virtual Task OnConfigureServicesAsync(ServiceConfigurationContext context)
    {
        OnConfigureServices(context);
        return Task.CompletedTask;
    }
    /// <summary>
    /// 供外掛覆寫的服務後設定同步鉤子。
    /// </summary>
    protected virtual void OnPostConfigureServices(ServiceConfigurationContext context) { }
    /// <summary>
    /// 供外掛覆寫的服務後設定非同步鉤子。
    /// </summary>
    protected virtual Task OnPostConfigureServicesAsync(ServiceConfigurationContext context)
    {
        OnPostConfigureServices(context);
        return Task.CompletedTask;
    }
    /// <summary>
    /// 供外掛覆寫的應用程式預初始化同步鉤子。
    /// </summary>
    protected virtual void OnPluginPreApplicationInitialization(ApplicationInitializationContext context) { }
    /// <summary>
    /// 供外掛覆寫的應用程式預初始化非同步鉤子。
    /// </summary>
    protected virtual Task OnPluginPreApplicationInitializationAsync(ApplicationInitializationContext context)
    {
        OnPluginPreApplicationInitialization(context);
        return Task.CompletedTask;
    }
    /// <summary>
    /// 供外掛覆寫的應用程式初始化同步鉤子。
    /// </summary>
    protected virtual void OnPluginApplicationInitialization(ApplicationInitializationContext context) { }
    /// <summary>
    /// 供外掛覆寫的應用程式初始化非同步鉤子。
    /// </summary>
    protected virtual Task OnPluginApplicationInitializationAsync(ApplicationInitializationContext context)
    {
        OnPluginApplicationInitialization(context);
        return Task.CompletedTask;
    }
    /// <summary>
    /// 供外掛覆寫的應用程式後初始化同步鉤子。
    /// </summary>
    protected virtual void OnPluginPostApplicationInitialization(ApplicationInitializationContext context) { }
    /// <summary>
    /// 供外掛覆寫的應用程式後初始化非同步鉤子。
    /// </summary>
    protected virtual Task OnPluginPostApplicationInitializationAsync(ApplicationInitializationContext context)
    {
        OnPluginPostApplicationInitialization(context);
        return Task.CompletedTask;
    }
    /// <summary>
    /// 供外掛覆寫的應用程式關閉同步清理鉤子。
    /// </summary>
    protected virtual void OnPluginApplicationShutdown(ApplicationShutdownContext context) { }
    /// <summary>
    /// 供外掛覆寫的應用程式關閉非同步清理鉤子。
    /// </summary>
    protected virtual Task OnPluginApplicationShutdownAsync(ApplicationShutdownContext context)
    {
        OnPluginApplicationShutdown(context);
        return Task.CompletedTask;
    }

    // 服務描述符可回復到鉤子執行前的狀態，其他外部副作用不在此快照範圍內。
    private void Run(string stage, Action action, IServiceCollection? services = null)
    {
        var step = RunReport.Current.Value?.Hook(GetType(), stage, services?.Count);
        if (IsFaulted && !stage.Contains("Shutdown", StringComparison.Ordinal))
        {
            step?.Finish(skipped: true);
            return;
        }

        var before = services?.ToArray();
        try
        {
            action();
            step?.Finish();
        }
        catch (Exception error)
        {
            if (services is not null) RestoreServices(services, before!);
            Report(stage, error);
            step?.Finish(error);
            if (step != null) step.RolledBack = services != null;
        }
        finally
        {
            if (step != null) step.ServicesAfter = services?.Count;
        }
    }

    private async Task RunAsync(string stage, Func<Task> action, IServiceCollection? services = null)
    {
        var step = RunReport.Current.Value?.Hook(GetType(), stage, services?.Count);
        if (IsFaulted && !stage.Contains("Shutdown", StringComparison.Ordinal))
        {
            step?.Finish(skipped: true);
            return;
        }

        var before = services?.ToArray();
        try
        {
            await action();
            step?.Finish();
        }
        catch (Exception error)
        {
            if (services is not null) RestoreServices(services, before!);
            Report(stage, error);
            step?.Finish(error);
            if (step != null) step.RolledBack = services != null;
        }
        finally
        {
            if (step != null) step.ServicesAfter = services?.Count;
        }
    }

    private static void RestoreServices(IServiceCollection services, ServiceDescriptor[] original)
    {
        services.Clear();
        foreach (var service in original) services.Add(service);
    }

    private void Report(string stage, Exception error)
    {
        Interlocked.Exchange(ref _faulted, 1);
        _errors.Enqueue((stage, error));
    }

    private readonly System.Collections.Concurrent.ConcurrentQueue<(string Stage, Exception Error)> _errors = new();

    internal void LogFailures(ILogger logger)
    {
        while (_errors.TryDequeue(out var failure))
            logger.LogError(failure.Error, "WLS plugin {Module} failed in {Stage}", GetType().FullName, failure.Stage);
    }
}
