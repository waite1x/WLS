using Volo.Abp.Modularity;
using WLS.Platform;
using WlsSampleApp.Host;

var builder = WebApplication.CreateBuilder(args);
await builder.RunWlsAsync<AppModule>();

namespace WlsSampleApp.Host
{
    [DependsOn(typeof(WlsPlatformModule))]
    public sealed class AppModule : AbpModule { }
}
