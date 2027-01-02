using Microsoft.AspNetCore.Mvc;
using Volo.Abp.Modularity;

namespace WLS.Platform;

// 隨 WLS 平台套件提供的內建模組。
/// <summary>WLS 內建系統模組。</summary>
public sealed class WlsSystemModule : AbpModule { }

[ApiController]
[Route("api/wls/system")]
/// <summary>提供平台系統資訊的內建 API。</summary>
public sealed class WlsSystemController(WlsPlatformInfo info) : ControllerBase
{
    /// <summary>取得 WLS 平台與執行階段版本。</summary>
    [HttpGet]
    public object Get() => new { info.Version, info.RuntimeVersion, BuiltIn = true };
}
