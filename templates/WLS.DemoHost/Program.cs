using Volo.Abp.Modularity;
using WLS.Platform;

var builder = WebApplication.CreateBuilder(args);
if (builder.Environment.IsDevelopment() && builder.Configuration["Wls:DevelopmentConfig"] is { Length: > 0 } config)
    builder.Configuration.AddJsonFile(Path.GetFullPath(config, builder.Environment.ContentRootPath), optional: false, reloadOnChange: false);
await builder.RunWlsAsync<DemoHostModule>();

[DependsOn(typeof(WlsPlatformModule))]
public sealed class DemoHostModule : AbpModule { }
