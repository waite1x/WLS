using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.Modularity;

namespace WLS.Platform;

[DependsOn(typeof(WlsSystemModule))]
/// <summary>註冊 WLS 平台服務的 ABP 模組。</summary>
public sealed class WlsPlatformModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        context.Services.AddSingleton(new WlsPlatformInfo("0.1.0", "0.1.0"));
    }
}
/// <summary>提供 WLS 平台與執行階段版本資訊。</summary>
/// <param name="Version">平台版本。</param>
/// <param name="RuntimeVersion">執行階段版本。</param>
public sealed record WlsPlatformInfo(string Version, string RuntimeVersion);
