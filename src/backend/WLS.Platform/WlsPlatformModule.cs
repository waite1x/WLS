using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.Modularity;

namespace WLS.Platform;

[DependsOn(typeof(WlsSystemModule))]
public sealed class WlsPlatformModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        context.Services.AddSingleton(new WlsPlatformInfo("0.1.0", "0.1.0"));
    }
}
public sealed record WlsPlatformInfo(string Version, string RuntimeVersion);
