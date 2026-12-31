# WLS — ASP.NET Core 10 + Vue 3 模块化平台 Demo

WLS 演示 **NuGet 分发宿主、启动时加载 ABP 后端模块、共享 Vue 运行时的独立前端插件**。平台内置系统信息插件随 NuGet 发布；外部订单模块同时演示真实 REST API、插件路由/菜单/工作台扩展、共享 Pinia、Element Plus 和 Vue SFC + TSX。

> Demo 使用内存订单数据，没有生产认证、数据库、插件签名或不可信代码沙箱。仅加载可信模块；安装/更新后重启，不支持运行时热插拔。

## 环境要求

- .NET SDK 10（开发工具可用 Visual Studio 2026 / Rider / VS Code C# Dev Kit）
- Node.js 22.12+（推荐 24 LTS）、npm
- 现代浏览器（原生 Import Map）
- 可访问 NuGet 和 npm registry

## 快速开始：构建并运行已部署的插件

在仓库根目录：

```bash
npm ci
npm run check
npm run build
```

构建过程：

1. 构建 development / production 两套公共运行时。
2. 构建 Vue 宿主，将宿主、内置 system 插件 JS/CSS 放入 WLS.Platform RCL 的 wwwroot。
3. 执行 dotnet pack 生成 `artifacts/nuget/WLS.Platform.0.1.0.nupkg`、npm SDK tarball。
4. 独立构建订单后端 DLL 和订单 Vue ESM 插件。
5. 从本地 NuGet 源发布纯宿主项目，复制订单插件到其 plugins 目录。

启动：

```bash
cd artifacts/publish
dotnet WLS.DemoHost.dll --urls http://localhost:5080
```

打开 <http://localhost:5080/app/>。工作台展示内置系统信息与外部订单插件；左侧订单管理支持创建、查询和审核订单。

确认宿主项目只引用 NuGet，不引用平台源项目或订单源项目：

```xml
<PackageReference Include="WLS.Platform" Version="0.1.0" />
```

生产只需 ASP.NET Core 10 Runtime，无需 Node.js。订单数据为进程内存，重启恢复初始值。

## 插件前后端本地联调（同一个应用启动项目）

整个 Demo 只有 **WLS.DemoHost** 一个 ASP.NET 启动项目，既是业务应用，也是调试宿主。它不引用订单后端项目或 DLL，不需要单独 DevHost。内置系统信息模块和外部订单插件同时运行。仓库开发使用平台源码引用，发布验收使用平台 NuGet 引用。

先确保根目录运行过 `npm ci` 和 `npm run build:platform`，关闭生产演示服务（端口 5080）。

终端 A：独立编译外部插件（Debug DLL + Portable PDB），再启动原应用：

```bash
npm run dev:host
```

该命令等价于：

```bash
dotnet build samples/Orders/Backend/WLS.Orders.Backend.csproj -c Debug
dotnet run --project templates/WLS.DemoHost/WLS.DemoHost.csproj -- --Wls:DevelopmentConfig=../../eng/orders-development.json
```

终端 B：启动前端插件开发服务器：

```bash
npm run dev:plugin
```

打开 <http://localhost:5080/app/plugins/orders/list>，或 <http://localhost:5080/app/plugins/system/info> 查看内置模块。

### 开发配置

仓库样例由开发命令自动传入同样的配置。自行开发时，可在应用的 `appsettings.Development.json` 添加以下配置，相对路径基于宿主 ContentRoot。

```json
{
  "Wls": {
    "DevelopmentPlugins": [
      {
        "Id": "orders",
        "Name": "订单管理",
        "ServerAssembly": "../../samples/Orders/Backend/bin/Debug/net10.0/WLS.Orders.Backend.dll",
        "Origin": "http://localhost:5173"
      }
    ]
  }
}
```

ServerAssembly 指定独立编译的 DLL；PDB 文件与 DLL 放在同一目录，宿主不复制它们，也不在 .csproj 添加 ProjectReference/Reference。Origin 指定 Vite 源码地址。两项可分别配置：只调试后端时省略 Origin，仍使用已部署前端；只调试前端时省略 ServerAssembly，仍使用已部署后端。同一 ID 的开发配置优先于安装目录相应部分，内置 system 模块始终保留。生产模式忽略开发配置。

### C# 源码调试

1. 在 Rider/Visual Studio 打开业务插件源文件和应用项目（仓库 WLS.slnx 包含两者，但无项目引用关系）。
2. 独立构建订单后端 Debug，保留 DLL/PDB；在 OrdersController.Get/Create/Approve 设置断点。
3. 使用 IDE Debug 启动 WLS.DemoHost（Development），或使用 IDE Attach 附加到正在运行的 WLS.DemoHost 进程。
4. 若断点未绑定，在 Modules / Loaded Assemblies 检查实际 DLL 路径和符号加载；打开匹配源码、加载同目录 PDB，必要时关闭 Just My Code。开发日志输出已加载模块程序集路径。
5. 修改 C# 后停止宿主、重新构建插件并重启原应用。无需重新打包 NuGet；本 Demo 不做独立 DLL 后端 Hot Reload。

VS Code 可选择 F5 配置 “WLS DemoHost (external plugin Debug DLL)”（需 C# 调试扩展），预启动任务独立编译插件和应用。

### Vue 源码调试

修改 OrderList.vue、StatusCell.tsx、CSS，可在真实宿主页面热更新；入口 index.ts 变化会整页刷新重新注册。浏览器依旧从 ASP.NET 获取共享 Vue、Element Plus、SDK、Pinia 和 Router，不需要宿主前端源码。

插件没有 `index.html`、`main.ts` 或独立的 Vue App。Vite 仅提供 ESM 源码转换及 HMR（`appType: custom`），不提供 HTML 页面和 SPA fallback。不要访问 5173 的网页入口；始终通过 5080 的 WLS 宿主调试。

## 目录

```text
WLS/
├── src/WLS.Platform/           # ABP Core + 原生 MVC + NuGet/RCL
├── frontend/
│   ├── runtime/                # 共享模块多入口构建
│   ├── host/                   # Vue 宿主、扩展注册及内置 system 插件
│   └── packages/
│       ├── sdk/                # 插件 API / 注入服务
│       ├── ui/                 # WlsPage 公共业务组件
│       └── vite-plugin/        # 开发共享依赖重定向及 ESM 构建
├── templates/
│   ├── WLS.DemoHost/           # 唯一启动项和宿主模板
│   └── WlsPlugin/              # 前后端插件模板
├── samples/
│   └── Orders/
│       ├── Backend/            # ABP Module + 原生 Controller
│       ├── Web/                # Vue 独立插件、开发服务器、TSX
│       └── plugin.json
├── scripts/                    # 跨平台构建和测试
├── docs/ARCHITECTURE.md         # 前后端完整技术方案
└── .github/workflows/ci.yml
```

## 单独测试

```bash
npm run check
npm run smoke
npm run smoke:browser
```

前两者分别进行 TS/SFC 类型检查和生产发布 API/静态资源测试。浏览器测试使用 Playwright（默认需 `npx playwright install chromium`；也可设置 `WLS_CHROMIUM` 为已有 Chromium 的绝对路径），验证真实页面共享运行时、订单操作及开发 HMR。

## 独立二次开发的分发边界

`artifacts/nuget` 可作为本地或私有 NuGet 源，包含宿主前端编译产物。 `artifacts/npm` 中有三个 npm tarball，可以发布至私有 npm 仓库（演示脚本不上传公开包）。外部项目使用相同版本的 Vue / Element Plus 等 peer dependency 与 SDK；开发人员只需要 SDK 包，不需要宿主源码。当前演示使用 npm workspaces 方便快速验证。

如重新构建同版本 NuGet，务必使用新版本号或清理该本地包缓存，避免使用旧资产。仓库本地构建脚本负责刷新 WLS 缓存，不会修改系统级 NuGet 缓存。

## 实施约束

- 不支持运行时卸载；所有后端模块在 DI 构建前注册，所有前端插件在 Vue mount 前 setup。
- 示例固定 Runtime 0.1.0 及框架精确版本，插件须兼容。
- DLL 插件是可信代码。实际生产需完善文件完整性校验、程序集解析、授权、日志、配置隔离和版本升级流程。
- ABP 仅引入 Volo.Abp.Core；其许可证及其他依赖许可证需按分发方式遵守。此 Demo 不代表所有第三方代码可随意重新许可。

实测结果参见 [docs/VALIDATION.md](docs/VALIDATION.md)。

## 发布和使用项目模板

`templates/WLS.DemoHost` 同时是解决方案启动项目和 `wls-host` 的模板源码。模板目录外的 `templates/Directory.Build.targets` 在仓库内接入平台源码。完整生产构建显式选择 NuGet 引用，仓库外生成的项目默认引用同版本平台 NuGet。订单联调配置位于 `eng/orders-development.json`，由开发脚本或 VS Code 启动配置传入。

```bash
npm run build:platform
npm run build:templates
dotnet new install ./artifacts/nuget/WLS.Templates.0.1.0.nupkg
dotnet new wls-host -n Acme.Host -o /path/to/Acme.Host
dotnet new wls-plugin -n Acme.Inventory -o /path/to/Acme.Inventory --pluginId inventory
```

生成项目的 NuGet 源需能找到 `WLS.Platform`。本地可将仓库的 `artifacts/nuget` 添加到部署工作区的 NuGet.Config。前端从发布了 WLS SDK 的 npm 源执行 `npm install`。使用本地构建产物时，在生成插件的 Web 目录执行 `npm install --no-save /path/to/wls-sdk-0.1.0.tgz /path/to/wls-ui-0.1.0.tgz /path/to/wls-vite-plugin-0.1.0.tgz`，三个包位于 `artifacts/npm`。

开发时单独 Debug 构建插件 Backend，在宿主 `appsettings.Development.json` 的 `Wls:DevelopmentPlugins` 填入插件 ID、Debug DLL 路径和 Vite Origin。在 Web 执行 `npm run dev`，从原宿主访问 `/app/plugins/inventory/home`。多个插件可通过环境变量 `WLS_PLUGIN_PORT` 分配端口。

生产时在生成的插件根目录执行 `node scripts/package.mjs`，复制整个 `artifacts/plugins/inventory` 到已发布宿主的 `plugins/` 中并重启应用。模板包、平台 NuGet 和 SDK 的示例版本是 0.1.0。仓库外生成验证使用 `npm run smoke:templates`，前置条件是已构建平台和模板包。
