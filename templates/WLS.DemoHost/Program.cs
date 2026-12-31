using Volo.Abp.Modularity;
using WLS.Platform;

var builder = WebApplication.CreateBuilder(args);
await builder.RunWlsAsync<DemoHostModule>();

[DependsOn(typeof(WlsPlatformModule))]
public sealed class DemoHostModule : AbpModule { }
