# Demo 实测记录

初版演示在 Linux 上使用 .NET SDK 10.0.405、Node.js 24.24.0、npm 11.21.3、Chromium 158 完成验证。

| 测试 | 实测结果 |
| --- | --- |
| `npm run check` | 通过，Vue SFC / TypeScript / TSX 类型检查 |
| `npm run build` | 通过，NuGet、npm SDK、插件 ESM、后端 DLL、发布目录生成 |
| `npm run smoke` | 通过，生产静态资源、ABP 模块加载、订单 API、SPA fallback、DLL 不对外暴露 |
| `npm run smoke:browser` 生产 | 通过，真实浏览器加载插件、共享 Vue/Element Plus 身份检查、新建/审核订单、页面刷新 |
| `npm run smoke:browser` 开发 | 通过，初版的 NuGet DevHost + ProjectReference + Vite 源码，修改 SFC 后 HMR 并保留搜索输入状态 |

- 编译后的订单 ESM 入口约 1.5 kB（未压缩），懒加载订单页面约 5.2 kB，未重复打包 Vue、Element Plus、Pinia、Router。
- WLS.Platform.0.1.0.nupkg 约 2.3 MB，包含开发与生产公共运行时及宿主资源，不包含整个 ASP.NET Runtime。
- 初版 C# DevHost 编译及 Controller 调用已验证；未在 Visual Studio / Rider 中实际交互式命中断点。
- GitHub Actions 工作流已提供，但远端执行结果以实际 Actions 记录为准。
- Demo 使用内存数据和可信插件；生产所需认证、持久化、签名、复杂依赖隔离尚未实施。

## 纯 Vue 插件模式回归

删除订单 Web 项目的 `index.html`，共享 Vite 配置改为 `appType: custom` 后再次验证：

- `npm run check`、`npm run build:plugin`、`npm run build` 均通过。
- 插件 dist 只包含 ESM、CSS、源码映射，无 HTML。
- `npm run smoke` 通过：生产宿主、DLL 插件及 REST API。
- `npm run smoke:browser` 通过：生产订单流程；开发 Vite 的 `/`、`/index.html`、`/plugins/orders/list` 均返回 404，`/@vite/client` 和 `/src/index.ts` 可访问；宿主内 HMR 后搜索输入状态保持。

## 单启动项目、无业务后端引用回归

现行版本删除独立订单 DevHost，统一由 WLS.DemoHost 运行，新增 NuGet 内置 system 插件。
在 Linux 上使用 .NET SDK 10.0.405、Node 24 和 Chromium 实测：

| 检查 | 结果 |
| --- | --- |
| npm run check / npm run build | 通过 |
| npm run smoke | 通过：生产忽略开发路径配置，内置与外部模块 API/ESM 均可用 |
| 开发配置未进入生产发布目录 | 通过 |
| npm run smoke:browser 生产 | 通过：两个插件加载、系统信息与订单页面、订单创建审核刷新 |
| 原启动项目动态加载 Debug DLL | 通过：日志显示实际加载路径为订单插件 bin/Debug/net10.0，宿主输出目录和 deps.json 均无订单 DLL 依赖 |
| 用 Debug DLL/Vite 覆盖已部署同 ID 插件 | 通过，内置 system 仍正常 |
| 未安装订单插件时直接 dotnet run 原启动项目 | 通过；加载 Debug DLL 并提供订单 API |
| DLL/PDB/源码匹配 | 通过：PE CodeView 与 Portable PDB ID 相符，OrdersController.cs 源码哈希匹配，Get/Create/Approve 有源码序列点（scripts/verify-debug-symbols.cs） |
| npm run smoke:browser 开发 | 通过：Vite ESM/HMR、内置系统信息和业务订单路由、SFC 热更新保留搜索状态 |

尚未在 Rider/Visual Studio/VS Code 中手动命中 C# 断点；上述验证确认调试符号条件，提供 IDE 启动和附加进程配置。后端修改需要停止应用、重新构建插件、重新启动，非运行时 DLL 热替换。
