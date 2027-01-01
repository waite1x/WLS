using Volo.Abp.Modularity;
using WLS.Platform;
using WlsAppTemplate.Host;

var builder = WebApplication.CreateBuilder(args);
await builder.RunWlsAsync<AppModule>();

namespace WlsAppTemplate.Host
{
    [DependsOn(typeof(WlsPlatformModule))]
    public sealed class AppModule : AbpModule { }
}
