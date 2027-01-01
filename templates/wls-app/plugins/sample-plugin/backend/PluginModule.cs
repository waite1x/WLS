using Microsoft.AspNetCore.Mvc;
using Volo.Abp.Modularity;
using WLS.Platform;

namespace WlsAppTemplate.Sample;

[DependsOn(typeof(WlsPlatformModule))]
public sealed class PluginModule : AbpModule { }

[ApiController]
[Route("api/plugins/wls-example")]
public sealed class PluginController : ControllerBase
{
    [HttpGet]
    public object Get() => new { Message = "WlsAppTemplate plugin is running" };
}
