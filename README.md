# WLS — ASP.NET Core 10 + Vue 3 模块化平台 Demo

WLS 演示
**NuGet 分发宿主、启动时加载 ABP 后端模块、共享 Vue 运行时的独立前端插件**。平台内置系统信息插件随 NuGet 发布；外部订单模块同时演示真实 REST
API、插件路由/菜单/工作台扩展、共享 Pinia、Element Plus 和 Vue SFC + TSX。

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
3. 执行 dotnet pack 生成
   `artifacts/nuget/WLS.Platform.0.1.1.nupkg`，并打包 SDK、UI、Vite 插件和应用 CLI npm tarball。
4. 由 `@wls-dev/cli` 发布 `samples/sample-app` 中直接引用平台源码的宿主，并构建 Orders 插件。
5. 将所有插件放进宿主的 `plugins/` 目录。

启动：

```bash
cd artifacts/publish
dotnet WlsSampleApp.Host.dll --urls http://localhost:5080
```

打开
<http://localhost:5080/app/>。工作台展示内置系统信息与外部订单插件；左侧订单管理支持创建、查询和审核订单。

示例宿主直接引用平台项目，便于在此应用中开发和调试平台：

```xml
<ProjectReference Include="../../../src/backend/WLS.Platform/WLS.Platform.csproj" />
```

可分发的 `wls-app` 模板仍使用 `WLS.Platform` NuGet 包。生产只需 ASP.NET Core 10
Runtime，无需 Node.js。订单数据为进程内存，重启恢复初始值。

## 在同一个宿主中调试插件

在仓库根目录执行 `npm ci`，然后运行
`npm run dev`。宿主监听 5080，所有插件前端共用一个 Vite 服务。使用 F5 或 `npm run dev:host`
启动后端时，单独运行一次 `npm run dev:plugins` 即可。

开发构建会在缺少平台前端入口时自动构建资源。修改 `src/app` 后运行 `npm run build:app`
并重启宿主。使用其他 IDE 时，首次打开 `src/backend/WLS.slnx` 前先运行 `npm run build:platform`。

Orders 插件的 Debug 输出目录如下。

```text
samples/sample-app/host/bin/Debug/net10.0/plugins/orders/
├── plugin.json
├── server/
│   ├── WLS.Orders.dll
│   └── WLS.Orders.pdb
└── web/
    └── index.js
```

打开 <http://localhost:5080/app/plugins/orders/list>，在 `OrdersController`
中设置断点。宿主从清单加载后端 DLL。插件项目通过 `plugins/Directory.Build.targets`
自动导入应用根目录的共享构建配置。修改后端代码后重新构建并重启宿主。

在 `host/appsettings.Development.json` 中用 `Wls:PluginDevServer` 统一指定 Vite 地址，默认是
`http://localhost:5173`。也可临时运行
`Wls__PluginDevServer=http://localhost:5198 npm run dev`。开发时按 `plugins/*/plugin.json`
和同目录的 `frontend/src/index.ts`
发现插件。新增插件后安装依赖并重启开发命令。只有预编译文件的插件继续使用静态资源。旧配置里的单项 Origin 会由共享地址接管，ServerAssembly 仍可独立用于后端调试。

## 目录

```text
WLS/
├── src/
│   ├── app/                    # 平台前端源码
│   │   ├── runtime/            # 共享模块多入口构建
│   │   ├── host/               # Vue 宿主、扩展注册及内置 system 插件
│   │   └── packages/           # SDK、公共 UI、Vite 插件与 CLI
│   └── backend/
│       ├── WLS.slnx            # 平台与 sample-app 的后端解决方案
│       └── WLS.Platform/       # ABP Core + 原生 MVC + NuGet/RCL
├── templates/
│   ├── wls-app/                # 完整应用项目模板
│   └── wls-plugin/             # 生成到现有应用 plugins/ 下的插件模板
├── samples/
│   └── sample-app/             # 完整应用示例、Orders 插件与平台开发宿主
├── packaging/                  # 模板 NuGet 打包项目
├── scripts/                    # 平台资源和发布工作流
├── docs/ARCHITECTURE.md         # 前后端完整技术方案
└── .github/workflows/ci.yml
```

## 类型检查和构建

```bash
npm run check
npm run build
```

`npm run check` 检查 Vue SFC、TypeScript 和 TSX。`npm run build` 构建平台包并发布应用及插件。

## 独立二次开发的分发边界

`artifacts/nuget` 可作为本地或私有 NuGet 源，包含宿主前端编译产物。`artifacts/npm` 中的 npm
tarball 可以发布至 npm 仓库（演示脚本不上传公开包）。外部项目使用相同版本的 Vue / Element
Plus 等 peer dependency 与 SDK；开发人员只需要 SDK 包和 CLI，不需要宿主源码。当前演示使用 npm
workspaces 方便快速验证。

如重新构建同版本 NuGet，务必使用新版本号或清理该本地包缓存，避免使用旧资产。仓库本地构建脚本负责刷新 WLS 缓存，不会修改系统级 NuGet 缓存。

## 实施约束

- 不支持运行时卸载；所有后端模块在 DI 构建前注册，所有前端插件在 Vue mount 前 setup。
- 示例固定 Runtime 0.1.0 及框架精确版本，插件须兼容。
- DLL 插件是可信代码。实际生产需完善文件完整性校验、程序集解析、授权、日志、配置隔离和版本升级流程。
- ABP 仅引入 Volo.Abp.Core；其许可证及其他依赖许可证需按分发方式遵守。此 Demo 不代表所有第三方代码可随意重新许可。

实测结果参见 [docs/VALIDATION.md](docs/VALIDATION.md)。

## 发布和使用项目模板

模板包提供两个项目模板：`wls-app`
会创建完整应用目录，包含 host、示例插件、解决方案和 NuGet/npm 配置，并将 `@wls-dev/cli`
安装为开发依赖以提供构建、调试和插件打包命令；在应用目录运行 `wls-plugin` 会把插件项目创建到
`plugins/<项目名>/`，并由同一个 CLI 管理构建和部署。已有应用可以通过 npm 更新 CLI 来获得兼容的工具更新。仓库演示和后续平台开发使用
`samples/sample-app`，模板源保留在 `templates/wls-app`。

在仓库根目录运行：

```bash
npm run build:platform
npm run build:templates
dotnet new install ./artifacts/nuget/WLS.Templates.0.1.1.nupkg
dotnet new wls-app -n Acme.App -o /path/to/Acme.App --pluginId sample
cd /path/to/Acme.App
dotnet new wls-plugin -n Acme.Inventory --pluginId inventory
```

如果此前安装过同 ID 的旧模板包，先运行 `dotnet new uninstall WLS.Templates`，再安装刚生成的 nupkg。

完整应用的 npm scripts 调用 `@wls-dev/cli` 执行构建和开发：

```bash
cd /path/to/Acme.App
mkdir -p artifacts/nuget
cp /path/to/WLS.Platform.0.1.1.nupkg artifacts/nuget/
npm install
npm run build
cd artifacts/publish
dotnet Acme.App.Host.dll --urls http://localhost:5080
```

`wls-plugin` 在当前应用目录下生成 `plugins/<项目名>/`。`npm run build` 发布 host、构建
`plugins/*/backend` 下所有插件，并将插件前后端产物放进发布目录。`npm run dev`
则在本机 Debug 构建 host 和插件后启动应用。生成项目的 NuGet 源需能找到
`WLS.Platform`；需要私有源时，将它加入生成目录中的 `NuGet.Config`。前端从发布了 WLS 包的 npm 源执行
`npm install`。使用本地构建产物时，在生成应用根目录执行
`npm install --no-save /path/to/wls-dev-sdk-0.1.0.tgz /path/to/wls-dev-ui-0.1.0.tgz /path/to/wls-dev-vite-plugin-0.1.0.tgz /path/to/wls-dev-cli-0.1.0.tgz`，四个包位于仓库的
`artifacts/npm`。

`plugins/Directory.Build.targets` 和 `host/Directory.Build.targets` 会导入 CLI npm 包中的 MSBuild
targets。host target 自动引用 `plugins/*/backend/*.csproj`
作为 build-only 项目引用；直接 F5 启动 host 即可构建并调试这些插件。插件产物进入
`host/bin/<Configuration>/<TargetFramework>/plugins/<插件ID>/`，也可以把完整的预构建插件目录放到该运行目录。CLI 通过
`WlsPluginsDirectory` 指定发布目录。使用本地 npm
tarball 时，按上面的命令安装依赖。在 host 项目启动后，打开
`/app/plugins/inventory/home`。宿主扫描运行目录下的插件。模板和平台 NuGet 为 0.1.1，前端运行时协议仍为 0.1.0。
