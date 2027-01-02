using Microsoft.AspNetCore.Mvc;
using WLS.Platform;

namespace WlsPluginTemplate;

public sealed class PluginModule : WlsModule { }

[ApiController]
[Route("api/plugins/wls-example")]
public sealed class PluginController : ControllerBase
{
    [HttpGet]
    public object Get() => new { Message = "WlsPluginTemplate is running" };
}
