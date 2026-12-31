# Demo 实测记录

本次演示在 Linux 上使用 .NET SDK 10.0.405、Node.js 24.24.0、npm 11.21.3、Chromium 158 完成验证。

| 测试 | 实测结果 |
| --- | --- |
| `npm run check` | 通过，Vue SFC / TypeScript / TSX 类型检查 |
| `npm run build` | 通过，NuGet、npm SDK、插件 ESM、后端 DLL、发布目录生成 |
| `npm run smoke` | 通过，生产静态资源、ABP 模块加载、订单 API、SPA fallback、DLL 不对外暴露 |
| `npm run smoke:browser` 生产 | 通过，真实浏览器加载插件、共享 Vue/Element Plus 身份检查、新建/审核订单、页面刷新 |
| `npm run smoke:browser` 开发 | 通过，NuGet DevHost + ProjectReference + Vite 源码，修改 SFC 后 HMR 并保留搜索输入状态 |

- 编译后的订单 ESM 入口约 1.5 kB（未压缩），懒加载订单页面约 5.2 kB，未重复打包 Vue、Element Plus、Pinia、Router。
- WLS.Platform.0.1.0.nupkg 约 2.3 MB，包含开发与生产公共运行时及宿主资源，不包含整个 ASP.NET Runtime。
- C# DevHost 编译及 Controller 调用已验证；未在 Visual Studio / Rider 中实际交互式命中断点。
- GitHub Actions 工作流已提供，但远端执行结果以实际 Actions 记录为准。
- Demo 使用内存数据和可信插件；生产所需认证、持久化、签名、复杂依赖隔离尚未实施。

## 纯 Vue 插件模式回归

删除订单 Web 项目的 `index.html`，共享 Vite 配置改为 `appType: custom` 后再次验证：

- `npm run check`、`npm run build:plugin`、`npm run build` 均通过。
- 插件 dist 只包含 ESM、CSS、源码映射，无 HTML。
- `npm run smoke` 通过：生产宿主、DLL 插件及 REST API。
- `npm run smoke:browser` 通过：生产订单流程；开发 Vite 的 `/`、`/index.html`、`/plugins/orders/list` 均返回 404，`/@vite/client` 和 `/src/index.ts` 可访问；宿主内 HMR 后搜索输入状态保持。
