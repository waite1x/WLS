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

## 在同一个宿主中调试插件

首次运行 `npm ci` 和 `npm run build:platform`，随后运行 `npm run dev:host`，或使用 IDE 调试 WLS.DemoHost。仓库内 Debug 构建通过 MSBuild 目标自动构建订单插件，插件项目输出到以下目录：

```text
templates/WLS.DemoHost/plugins/orders/
├── plugin.json
├── server/
│   ├── WLS.Orders.Backend.dll
│   └── WLS.Orders.Backend.pdb
└── web/
    └── index.js
```

Host 通过清单加载插件，应用配置无需填写 DevelopmentPlugins。打开 <http://localhost:5080/app/plugins/orders/list>，在 OrdersController 中设置断点。VS Code 的 F5 配置会执行相同的 Debug 构建。后端修改后重新构建并重启宿主，前端修改后重新构建并刷新页面。前端资源由插件的 Vite 构建生成。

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

`templates/WLS.DemoHost` 同时是解决方案启动项目和 `wls-host` 的模板源码。模板目录外的 `templates/Directory.Build.targets` 在仓库内接入平台源码。完整生产构建显式选择 NuGet 引用，仓库外生成的项目默认引用同版本平台 NuGet。订单插件通过仓库内的 Debug 构建目标自动构建。

```bash
npm run build:platform
npm run build:templates
dotnet new install ./artifacts/nuget/WLS.Templates.0.1.0.nupkg
dotnet new wls-host -n Acme.Host -o /path/to/Acme.Host
dotnet new wls-plugin -n Acme.Inventory -o /path/to/Acme.Inventory --pluginId inventory
```

生成项目的 NuGet 源需能找到 `WLS.Platform`。本地可将仓库的 `artifacts/nuget` 添加到部署工作区的 NuGet.Config。前端从发布了 WLS SDK 的 npm 源执行 `npm install`。使用本地构建产物时，在生成插件的 Web 目录执行 `npm install --no-save /path/to/wls-sdk-0.1.0.tgz /path/to/wls-ui-0.1.0.tgz /path/to/wls-vite-plugin-0.1.0.tgz`，三个包位于 `artifacts/npm`。

生成的插件项目支持将产物直接输出到宿主插件目录。在插件根目录执行：

```bash
dotnet build Backend/Acme.Inventory.Backend.csproj -c Debug -p:WlsPluginsDirectory=/absolute/path/Acme.Host/plugins
```

如果希望 F5 自动生成插件，可在应用项目加入 Debug 构建目标：

```xml
<Target Name="BuildInventoryPlugin" BeforeTargets="BeforeBuild"
        Condition="'$(Configuration)' == 'Debug' and '$(DesignTimeBuild)' != 'true'">
  <Exec Command="dotnet build &quot;../Acme.Inventory/Backend/Acme.Inventory.Backend.csproj&quot; -c Debug &quot;-p:WlsPluginsDirectory=$(MSBuildProjectDirectory)/plugins&quot;" />
</Target>
```

先在 Web 安装 SDK 依赖，再启动宿主，访问 `/app/plugins/inventory/home`。宿主扫描生成的插件目录。

生产时在生成的插件根目录执行 `node scripts/package.mjs`，复制整个 `artifacts/plugins/inventory` 到已发布宿主的 `plugins/` 中并重启应用。模板包、平台 NuGet 和 SDK 的示例版本是 0.1.0。仓库外生成验证使用 `npm run smoke:templates`，前置条件是已构建平台和模板包。
