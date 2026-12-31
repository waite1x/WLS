# WLS — ASP.NET Core 10 + Vue 3 模块化平台 Demo

WLS 演示 **NuGet 分发宿主、启动时加载 ABP 后端模块、共享 Vue 运行时的独立前端插件**。订单模块同时演示真实 REST API、插件路由/菜单/工作台扩展、共享 Pinia、Element Plus 和 Vue SFC + TSX。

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
2. 构建 Vue 宿主，将 JS/CSS 放入 WLS.Platform RCL 的 wwwroot。
3. 执行 dotnet pack 生成 `artifacts/nuget/WLS.Platform.0.1.0.nupkg`、npm SDK tarball。
4. 独立构建订单后端 DLL 和订单 Vue ESM 插件。
5. 从本地 NuGet 源发布纯宿主项目，复制订单插件到其 plugins 目录。

启动：

```bash
cd artifacts/publish
dotnet WLS.DemoHost.dll --urls http://localhost:5080
```

打开 <http://localhost:5080/app/>。工作台展示插件状态和订单小组件；左侧订单管理支持创建、查询和审核订单。

确认宿主项目只引用 NuGet，不引用平台源项目或订单源项目：

```xml
<PackageReference Include="WLS.Platform" Version="0.1.0" />
```

生产只需 ASP.NET Core 10 Runtime，无需 Node.js。订单数据为进程内存，重启恢复初始值。

## 插件前后端本地联调

先确保根目录运行过 `npm ci` 和 `npm run build:platform`，本地 NuGet 源已生成。关闭生产演示服务（端口 5080）。

终端 A：启动专门用于订单插件开发的 ASP.NET DevHost：

```bash
dotnet watch --project samples/Orders/DevHost/WLS.Orders.DevHost.csproj run
```

终端 B：启动 Vite：

```bash
npm run dev:plugin
```

打开 <http://localhost:5080/app/plugins/orders/list>。

- DevHost 引用 WLS.Platform **NuGet**，通过 ProjectReference 引用订单后端，便于 C# 源码调试。
- 在 `samples/Orders/Backend/OrdersController.cs` 的 Get/Create/Approve 方法设置断点，使用 IDE 启动 DevHost 项目（端口 5080）。
- 修改 `samples/Orders/Web/src/OrderList.vue` 的模板、CSS 或脚本，Vite 在宿主页面内热更新。
- 修改 `StatusCell.tsx`，验证 Vue TSX；修改 `src/index.ts` 时整页刷新重新注册。
- 浏览器仍从 ASP.NET 取得 Vue、Element Plus、SDK、Pinia 和 Router；不需要运行宿主源码 Vite Server。
- 可选：VS Code 打开 WLS 文件夹，F5 选择 Order Backend DevHost（需 C# 调试扩展）。

插件没有 `index.html`、`main.ts` 或独立的 Vue App。Vite 仅提供 ESM 源码转换及 HMR（`appType: custom`），不提供 HTML 页面和 SPA fallback。不要访问 5173 的网页入口；始终通过 5080 的 WLS 宿主调试。

## 目录

```text
WLS/
├── src/WLS.Platform/           # ABP Core + 原生 MVC + NuGet/RCL
├── frontend/
│   ├── runtime/                # 共享模块多入口构建
│   ├── host/                   # Vue 宿主、扩展注册及布局
│   └── packages/
│       ├── sdk/                # 插件 API / 注入服务
│       ├── ui/                 # WlsPage 公共业务组件
│       └── vite-plugin/        # 开发共享依赖重定向及 ESM 构建
├── samples/
│   ├── WLS.DemoHost/           # 仅 NuGet 引用，启动时加载 DLL/ESM
│   └── Orders/
│       ├── Backend/            # ABP Module + 原生 Controller
│       ├── DevHost/            # 本地插件后端调试启动项目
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
