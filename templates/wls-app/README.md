# WlsAppTemplate

This directory is a complete application: an ASP.NET Core host, a full stack sample plugin, a solution file, and a dependency on the shared build CLI. The host loads plugins from `plugins/` beside the running host assembly.

## Requirements

- .NET SDK 10
- Node.js 22.12 or newer and npm
- NuGet access to `WLS.Platform` 0.1.1 and npm access to the WLS SDK and CLI packages

The NuGet configuration includes `artifacts/nuget` and nuget.org. Copy `WLS.Platform.0.1.1.nupkg` to that local feed or add the private feed URL to `NuGet.Config`.

## Build and run

From the generated application root:

```bash
npm install
npm run build
cd artifacts/publish
dotnet WlsAppTemplate.Host.dll --urls http://localhost:5080
```

The `@wls-dev/cli` development dependency publishes the host to `artifacts/publish/`, builds every plugin backend and frontend, and stages each plugin under `artifacts/publish/plugins/`. Open `http://localhost:5080/app/` to use the host.

For local development, run:

```bash
npm install
npm run dev
```

Open `http://localhost:5080/app/plugins/wls-example/home`. The command starts the host and one shared Vite server for all plugin frontends. Configure its origin once in `host/appsettings.Development.json` under `Wls:PluginDevServer` (default `http://localhost:5173`). For F5 or `npm run dev:host`, start `npm run dev:plugins` separately. Set `WLS_HOST` if the host uses another URL.

The server discovers `plugins/*/frontend/src/index.ts` alongside each plugin manifest at startup. After adding plugins, run `npm install` and restart. Shared development uses the app-level Vite settings. Individual Vite configs still control production builds.

## Add plugins

From the application root, create a plugin with:

```bash
dotnet new wls-plugin -n WlsAppTemplate.Inventory --pluginId inventory
```

The plugin template creates `plugins/WlsAppTemplate.Inventory/` in the current directory. The root npm workspace includes each `plugins/*/frontend` directory. `host/Directory.Build.targets` adds every `plugins/*/backend/*.csproj` as a build-only project reference, so F5 builds the host and all plugin backends without linking plugin assemblies into the host. `npm run build` also stages every plugin beside the published host.

After npm install, building a plugin backend directly stages its frontend, assembly and manifest under `host/bin/<Configuration>/<TargetFramework>/plugins/<id>/`, the directory scanned by the running host. The short `Directory.Build.targets` files import the build targets shipped with `@wls-dev/cli`. To install a prebuilt plugin, copy its complete `<id>/` directory into the host runtime's `plugins/` directory. Set `-p:WlsPluginsDirectory=...` to override the destination.

Build all plugins for the development host with the following command.

```bash
npm run build:plugins -- --configuration Debug
```

This project keeps the `@wls-dev/cli` dependency in `package.json`; the CLI owns the reusable build, development, and plugin staging commands. To update compatible tooling, run `npm update @wls-dev/cli` and commit the updated lockfile. For a newer major version, install the desired version explicitly with `npm install --save-dev @wls-dev/cli@latest`.
