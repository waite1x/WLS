using Volo.Abp.Modularity;
using WLS.Platform;
using WLS.Orders.Backend;

var builder = WebApplication.CreateBuilder(args);
await builder.RunWlsAsync<OrdersDevModule>(loadBackendPlugins: false);

[DependsOn(typeof(WlsPlatformModule), typeof(OrdersModule))]
public sealed class OrdersDevModule : AbpModule { }
