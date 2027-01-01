using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.Modularity;
using WLS.Platform;

namespace WLS.Orders;

[DependsOn(typeof(WlsPlatformModule))]
public sealed class OrdersModule : AbpModule
{
    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        context.Services.AddSingleton<OrderService>();
    }
}
