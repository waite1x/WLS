using Microsoft.AspNetCore.Mvc;
using Volo.Abp.Modularity;

namespace WLS.Platform;

// A built-in module shipped with the platform NuGet, not a business plugin dependency.
public sealed class WlsSystemModule : AbpModule { }

[ApiController]
[Route("api/wls/system")]
public sealed class WlsSystemController(WlsPlatformInfo info) : ControllerBase
{
    [HttpGet]
    public object Get() => new { info.Version, info.RuntimeVersion, BuiltIn = true };
}
