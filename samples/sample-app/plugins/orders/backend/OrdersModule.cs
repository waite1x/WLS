using Microsoft.Extensions.DependencyInjection;
using Volo.Abp.Modularity;
using WLS.Platform;

namespace WLS.Orders;

public sealed class OrdersModule : WlsModule
{
    protected override void OnConfigureServices(ServiceConfigurationContext context)
    {
        context.Services.AddSingleton<OrderService>();
    }
}
