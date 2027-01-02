# WLS 前后端模块化插件平台技术设计

版本：0.1.0（演示版）

## 1. 目标与边界

- ASP.NET Core 10 后端，ABP Core 管理模块依赖、发现及生命周期。
- Vue 3 + Element Plus + Vue Router + Pinia；单 Vue App、共享框架和公共业务组件。
- 宿主前后端独立开发，构建后合并到 WLS.Platform NuGet（RCL Static Web Assets）。
- 插件前后端可独立开发、编译、调试，生产部署只需 .NET Runtime。
- 插件随应用启动加载，不要求运行时启用、卸载或 DLL 可回收。
- 可信插件模型，插件有完整宿主访问权限；不是沙箱。
- Demo 仅实现订单 API、内存数据、菜单路由、组件扩展及公共服务。认证、事务、数据库和正式插件治理留作后续。

## 2. 总体架构

```mermaid
flowchart TB
  D[二次开发工程] --> B[ABP Module 后端 DLL]
  D --> W[Vue SFC / TSX 插件]
  B --> C[启动时插件扫描]
  W --> P[ESM Plugin Loader]
  C --> A[ASP.NET Core 10 + ABP Core]
  A --> H[WLS Vue Host]
  P --> H
  H --> R[Shared Runtime: Vue / Router / Pinia / Element Plus / SDK / UI]
  N[WLS.Platform.nupkg] --> A
  N --> H
  N --> R
```

### 2.1 核心决策

| 项目         | 决策                                                   |
| ------------ | ------------------------------------------------------ |
| 后端 DI      | ASP.NET 默认 DI                                        |
| 模块框架     | Volo.Abp.Core，避免 MVC/DDD/EF Core 整套依赖           |
| Controller   | Microsoft MVC Application Parts                        |
| 宿主静态资源 | Razor Class Library 与 Static Web Assets               |
| 插件静态资源 | 只发布 web 子目录，独立 URL                            |
| 前端构建     | Vite Library Mode ESM                                  |
| 外部模块解析 | 浏览器 Import Map                                      |
| UI           | Element Plus 全局注册 + 显式导入                       |
| SDK          | @wls-dev/sdk、@wls-dev/ui、@wls-dev/vite-plugin        |
| 开发调试     | 同一应用启动项目 + 配置式 Debug DLL/PDB，Vite 插件源码 |
| 发布         | 预编译静态资源与 DLL，不需要 Node.js                   |
| 生命周期     | 服务器启动、页面启动；更新后重启                       |

## 3. 工程与分发

Platform 项目单独封装为 NuGet，包含 ASP.NET 集成和已经打包的公共 Runtime、宿主 JS/CSS、内置 system 前端插件和 WlsSystemModule 后端模块。NuGet 恢复后 RCL 资产通过
`/_content/WLS.Platform/` 访问。npm
SDK 包包含开发契约、可公开的 UI 实现及 Vite 配置辅助工具；不是宿主源码。

订单插件包含以下部署结构：

```text
plugins/orders/
├── plugin.json
├── server/
│   ├── WLS.Orders.dll
│   └── WLS.Orders.pdb   # 可选
└── web/
    ├── index.js
    ├── style.css
    └── assets/
```

`plugin.json`
明确插件 ID、版本、Runtime 兼容版本、后端入口及前端入口。只有 web 子目录对浏览器开放，服务器 DLL 不应通过静态资源接口暴露。Demo 每个 ID 仅支持一个安装目录；可扩展为版本目录和启用版本配置。

## 4. 后端模块化

### 4.1 启动流程

1. 读取宿主配置与 plugins 目录。
2. 校验描述协议、ID、重复项、版本、文件路径。
3. 调用 AbpApplicationFactory.CreateAsync<TModule>(builder.Services, options)，利用外部 ASP.NET
   IServiceCollection 注册 ABP 模块。
4. 对 ABP 发现的模块程序集调用 AddApplicationPart，注册 Controller。
5. 构建唯一 ASP.NET DI 容器，映射 API 和静态资源。
6. 调用 InitializeAsync(app.Services)，启动 Web 服务。
7. 正常关闭时 ShutdownAsync，释放服务。

平台不需要 Volo.Abp.AspNetCore.Mvc、Autofac、DDD Application 或 ABP 自带 UI。

```csharp
public sealed class OrdersModule : WlsModule
{
    protected override void OnConfigureServices(ServiceConfigurationContext context)
    {
        context.Services.AddSingleton<OrderService>();
    }
}
```

`WlsModule` 封装 ABP 模块的全部同步和异步生命周期入口。入口保留 ABP 原有方法名、可见性及参数签名，并由基类捕获异常、标记插件故障和记录日志。插件业务代码通过对应的受保护 `On...` 钩子实现；基类入口为 `sealed override`，确保异常处理不会被插件重写绕过。服务配置钩子失败时恢复该钩子调用前的服务描述符列表，无法撤销已注册对象的内部变更或外部副作用。配置或初始化失败后跳过该模块后续钩子，关闭时仍尝试清理。宿主按模块和阶段记录异常，在启动前从插件列表隐藏关联入口，并对故障模块所在程序集的 MVC 控制器返回 HTTP 503。同一程序集中的控制器共享故障状态。该机制不覆盖清单解析、程序集加载、模块构造或请求业务逻辑中的异常。

订单插件 Controller 是正常的 ASP.NET ControllerBase。NuGet 只作为编译及运行时依赖；发布 DLL 由 ABP
PlugInSources.AddFiles 按清单指定的程序集文件在启动时加载。不要求运行时卸载。

### 4.2 调试方案

- 完整应用模板的 host 项目只引用平台 NuGet；业务插件项目可以独立所在目录或解决方案中构建，无 ProjectReference/Reference。
- Development 模式下，`Wls:PluginDevServer`
  为所有源码插件提供共享 Vite 地址。宿主将清单 ID 映射到各目录的
  `frontend/src/index.ts`，所有入口共用 `/@vite/client`。
- 兼容旧配置，应用的 appsettings.Development.json 可通过 Wls:DevelopmentPlugins 按插件 ID 指定 ServerAssembly（Debug
  CLR 程序集的绝对路径或相对 ContentRoot 路径）。配置共享 PluginDevServer 时，Origin 由共享地址接管。
- ABP 按准确 DLL 文件路径发现模块；同目录可放匹配的 Portable
  PDB，IDE 启动应用或附加其 .NET 进程即可调试业务源码。开发日志包含实际程序集路径。修改 C# 后须重新构建插件、重启应用，不支持外部 DLL 的运行时替换与 Hot
  Reload。
- Production 模式忽略 PluginDevServer 和 DevelopmentPlugins；根据插件 manifest 加载部署的 DLL/ESM。内置 system
  ID 保留，后端由 WlsPlatformModule 依赖 WlsSystemModule；前端从 NuGet 的 RCL
  system.js 以同一 SDK 协议注册。
- 示例插件没有额外私有程序集依赖；实际依赖复杂时须实现严格的程序集路径解析、版本处理，必要时使用专门的 AssemblyLoadContext。不应同时将多份 ABP/Core/平台程序集放入插件目录。

### 4.3 API

| API                           | 用途                                      |
| ----------------------------- | ----------------------------------------- |
| GET /api/wls/runtime          | 当前 Runtime 版本、模式、Import Map       |
| GET /api/wls/plugins          | 本次启动确定的前端插件清单（内置 + 外部） |
| GET /api/wls/system           | NuGet 内置系统信息模块                    |
| GET /api/orders               | 查询订单                                  |
| POST /api/orders              | 创建订单                                  |
| POST /api/orders/{id}/approve | 审核订单                                  |

宿主 SPA 在 /app/ 下，插件页面如 /app/plugins/orders/list；插件资源另用 /plugin-assets/{id}/{version}/，避免 SPA
fallback 将 JS 404 返回成 HTML。

## 5. Shared Runtime

Vue 使用官方 browser runtime ESM 构建；其他公共库通过多入口构建共享模块图。

```json
{
  "imports": {
    "vue": "/_content/WLS.Platform/runtime/production/vue.js",
    "vue-router": "/_content/WLS.Platform/runtime/production/vue-router.js",
    "pinia": "/_content/WLS.Platform/runtime/production/pinia.js",
    "element-plus": "/_content/WLS.Platform/runtime/production/element-plus.js",
    "@element-plus/icons-vue": "/_content/WLS.Platform/runtime/production/icons.js",
    "@wls-dev/sdk": "/_content/WLS.Platform/runtime/production/sdk.js",
    "@wls-dev/ui": "/_content/WLS.Platform/runtime/production/ui.js"
  }
}
```

- 生产与开发 Runtime 分开构建，并正确设置 NODE_ENV；开发 Vue 必须包含 HMR Runtime。
- 宿主、插件 external 以上包，统一用 import specifier 根入口，而不是内部子路径。
- Runtime 多入口构建只 external Vue，其余共享模块处于一个模块图以去重。
- Element Plus CSS 只由宿主加载一份，宿主全局安装 Element Plus。
- 不允许另建 Vue App、Pinia 或 Router；插件组件运行在宿主 App 下。
- npm 开发依赖版本须与运行时契约一致；仅声明 peerDependencies 不会阻止重复打包，因此 Vite
  external 及 dev resolver 同时必要。
- 多组件通过共享 SDK 注入标识获取服务；避免各插件复制一份 Symbol。

## 6. 插件 SDK

```ts
export interface WlsPlugin {
  setup(ctx: PluginContext): void | Promise<void>
}
```

Demo 提供 routes、menus、widgets 三类扩展点；插件独立 setup，暂存注册结果，成功后提交，失败则移除本次加载 CSS 并报告错误。运行时不需要 deactivate。后续可以扩展 commands、表格列、工具栏、设置、业务渲染器及权限服务；由宿主明确规定扩展点的组件 Props、事件、命名空间和排序。

Vue SFC 可直接使用全局 Element Plus；复杂渲染场景采用 TSX。订单插件的 StatusCell.tsx 演示 TSX。

## 7. 开发与生产流程

```mermaid
sequenceDiagram
  participant Browser
  participant ASP as ASP.NET WlsSampleApp.Host
  participant Vite
  Browser->>ASP: /app/ (HTML + Import Map)
  Browser->>ASP: shared Runtime ESM
  Browser->>ASP: /api/wls/plugins
  Browser->>Vite: /@vite/client, /src/index.ts
  Browser->>ASP: Vue / Element Plus canonical URLs
  Browser->>ASP: /api/orders
  Vite-->>Browser: WebSocket HMR
```

Vite 配置从宿主 Runtime
API 获取实际模块 URL，经 resolveId 将开发时 import 解析为宿主绝对 URL。必须同时关闭/约束依赖预构建，否则可能从本地 node_modules 加载第二份 Vue。Demo 使用 noDiscovery +
ESM-only 依赖；额外 CommonJS 业务库需要针对优化器验证。只允许本地开发环境显式配置远程插件入口，不允许普通请求改变入口。

插件是纯 ESM 扩展模块，无需独立 `index.html`、`main.ts`、`App.vue` 或 createApp。Vite 使用
`appType: custom`，不提供 HTML 页面或 SPA fallback；宿主负责唯一的 HTML、Vue App 和应用级状态。

插件入口变化触发整页重载；SFC 组件和 CSS 使用 HMR。后端通过 Debug
DLL/PDB 支持 IDE 源码调试，修改后重新编译并重启同一个应用。两个服务器同时运行，浏览器仍访问 .NET 宿主地址。生产插件从 ASP.NET 加载，不再存在 Vite。

## 8. NuGet 版本、缓存与安全

- 公开发布必须使用不可变版本，Runtime 版本对应确定的公共依赖组合。生产长期缓存应绑定版本化路径或 Hash，HTML/清单短缓存。
- Demo 当前使用 0.1.0 固定版本，本地构建清理仓库内包缓存；不能直接当作生产版本升级策略。
- ASP.NET 只提供插件 web 文件；必须防止目录穿越及不可信 DLL 上传。完整生产系统还需防止符号链接逃逸、ZIP
  Slip、恶意文件、路由和权限冲突；采用可信安装路径、管理员授权和签名验证。
- 同页面 JS 与同进程 .NET 插件可以执行宿主权限下的代码，不存在安全隔离。可信企业插件与不可信第三方插件应采用不同运行模型。
- Demo 不包含用户认证、数据持久化、角色权限、HTTP
  CSRF 防护及正式 CSP；生产应使用原生 ASP.NET 认证授权与适当防护。

## 9. 验收

- 本地 NuGet 生成且包含 host.js、shared.css、开发/生产 Vue。
- 纯 NuGet 宿主（无平台项目引用）成功加载订单 DLL 并公开 API。
- 插件 Vue 业务产物不携带重复 Vue / Element Plus。
- 前端路由自动注册，URL 刷新可用，插件样式正确加载。
- 订单新增、审核、刷新成功。
- 同一 WlsSampleApp.Host 动态加载外部 Debug
  DLL，PDB 在插件输出目录，内置插件与业务插件同时可用；Vite HMR 时宿主不重新编译。
- 生产无需 Node.js；未安装插件时仍可运行宿主。
- DLL 静态资源访问及缺失 JS 资源返回 404。

## 10. 参考

- ABP Application Startup: https://abp.io/docs/latest/framework/fundamentals/application-startup
- ABP Modularity: https://abp.io/docs/latest/framework/architecture/modularity/basics
- ABP Plug-in Modules: https://abp.io/docs/10.7/framework/architecture/modularity/plugin-modules
- ASP.NET Application Parts: https://learn.microsoft.com/aspnet/core/mvc/advanced/app-parts
- ASP.NET 10 Static Files:
  https://learn.microsoft.com/aspnet/core/fundamentals/static-files?view=aspnetcore-10.0
- Vite Library Mode: https://vite.dev/guide/build
- Vite Backend Integration: https://vite.dev/guide/backend-integration
- Browser Import Map:
  https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap
- Element Plus Quick Start: https://element-plus.org/en-US/guide/quickstart

## 11. 启动项目与插件模板

WLS.Templates
NuGet 内包含 wls-app 和 wls-plugin。templates/wls-app 是可分发的完整应用模板，生成的 host 通过 PackageReference 取得 WLS.Platform。host/Directory.Build.targets 自动把 plugins/_/backend/_.csproj 加为 build-only 项目引用，使 F5 构建 host 时同步构建插件后端。插件 targets 将 DLL/PDB、manifest 和前端文件 staging 到 host 的 bin/<Configuration>/<TargetFramework>/plugins/<id>；PluginCatalog 从 AppContext.BaseDirectory 下的 plugins 读取插件。samples/sample-app 基于该模板并通过 ProjectReference 使用平台源码进行平台开发。

wls-plugin 生成独立的 .NET 类库、Vue
ESM 插件、插件清单和打包脚本。生产产物沿用 plugins/<id>/server 与 web 布局。外部生成验证使用隔离的 dotnet
new 模板配置，验证空宿主、插件生产安装和开发 DLL/Vite 接入。

目录式调试使用 WlsPluginsDirectory 构建属性。插件构建生成完整清单、DLL/PDB 和前端 ESM，宿主启动扫描目录。各版本保留的 DevelopmentPlugins 仅适用于显式配置的开发覆盖。

### 后端运行记录

进入 `RunWlsAsync` 时在 `AppContext.BaseDirectory` 创建或替换 `wls-run.json`。发现插件、创建 ABP 应用、启动完成、正常关闭或未处理异常退出时，通过同目录临时文件替换快照。宿主状态依次为 `starting`、`running`、`stopped`，未处理异常为 `failed`。强制终止只保留最近一次成功写入的快照。目录不可写时向标准错误输出诊断。多个进程共享同一应用目录时最后一次写入生效。

- `schemaVersion` 标识格式，`runId` 标识本次运行。UTC 时间用于展示，毫秒耗时使用单调时钟。`startupMs` 从进入宿主方法计至启动完成，`elapsedMs` 计至本次快照。
- `plugins` 按插件 ID 汇总发现、程序集加载和生命周期耗时，包含禁用状态、失败及跳过次数。共享程序集的加载耗时归入每个关联插件。`modules` 列出 ABP 模块、程序集、依赖以及是否启用 WlsModule 钩子计时。
- `steps` 通过 `id` 和 `parentId` 形成时间线。父步骤包含子步骤耗时，不能直接累加。等待关闭的时间包含应用正常运行时间。单个插件失败可与宿主正常运行并存。错误包含类型、消息、调用栈和内部异常，文件可能含敏感信息，仅供本地诊断。

运行 `dotnet run --project tests/PluginFailures` 验证异常隔离及运行记录。
