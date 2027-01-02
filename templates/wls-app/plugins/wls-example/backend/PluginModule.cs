using Microsoft.AspNetCore.Mvc;
using WLS.Platform;

namespace WlsAppTemplate.Sample;

public sealed class PluginModule : WlsModule { }

[ApiController]
[Route("api/plugins/wls-example")]
public sealed class PluginController : ControllerBase
{
    [HttpGet]
    public object Get() => new { Message = "WlsAppTemplate plugin is running" };
}
