# WLS Sample App

This is a complete application project based on the `wls-app` template. It is the repository's development host and the starting point for platform work.

Unlike the distributable template in `templates/wls-app`, this sample references `src/backend/WLS.Platform/WLS.Platform.csproj` directly from the host and Orders plugin backend. Platform changes can be built and debugged in this application without packing and installing a NuGet package.

## Projects

- `host/` contains the ASP.NET Core host.
- `plugins/orders/` contains the Orders full stack plugin.
- `WlsSampleApp.slnx` includes the host, Orders backend, and WLS.Platform source project.
- `scripts/` contains the app build and plugin staging scripts.

The Orders plugin replaces the template's basic sample plugin so this app demonstrates a complete backend API and frontend plugin together.
MSBuild automatically imports `plugins/Directory.Build.targets` for the backend project under `plugins/orders/backend`; that file imports `WlsSampleApp.Plugin.targets` to stage the built plugin.

## Build and run

From the repository root, install dependencies and start the development host:

```bash
npm ci
npm run dev:host
```

The host project automatically builds the Orders backend and stages the plugin under `host/bin/Debug/net10.0/plugins/orders/`. The host is available at <http://localhost:5080/app/>. Open <http://localhost:5080/app/plugins/orders/list> for the Orders plugin.

The default development configuration requires the Orders Vite server. Start it in a second terminal from the repository root before opening the plugin.

```bash
npm run dev:plugin
```

After editing platform frontend sources in `src/app`, run `npm run build:app` and restart the host.

The Development settings route the `orders` plugin to `http://localhost:5173`, so changes to its Vue and TypeScript files appear without rebuilding the plugin.

To create a production publish directory, run `npm run build` from the repository root. It builds the platform runtime, publishes this host, and stages the Orders plugin under `artifacts/publish/plugins/`.

To build only this application and its included plugin, first run `npm run build:platform` from the repository root, then run from this directory:

```bash
npm run build
```

The standalone app build writes to `artifacts/publish/`. The template source remains under `templates/wls-app` and uses a `WLS.Platform` NuGet reference for generated applications. A prebuilt plugin can be copied directly into `host/bin/Debug/net10.0/plugins/<id>/` for F5 development.
