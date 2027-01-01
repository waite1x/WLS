# WlsAppTemplate

This directory is a complete application: an ASP.NET Core host, a full stack sample plugin, a solution file, and root build scripts. The host loads plugins from `plugins/` beside the running host assembly.

## Requirements

- .NET SDK 10
- Node.js 22.12 or newer and npm
- NuGet access to `WLS.Platform` 0.1.0 and npm access to the WLS SDK packages

The NuGet configuration includes `artifacts/nuget` and nuget.org. Copy `WLS.Platform.0.1.0.nupkg` to that local feed or add the private feed URL to `NuGet.Config`.

## Build and run

From the generated application root:

```bash
npm install
npm run build
cd artifacts/publish
dotnet WlsAppTemplate.Host.dll --urls http://localhost:5080
```

The build publishes the host to `artifacts/publish/`, builds every plugin backend and frontend, and stages each plugin under `artifacts/publish/plugins/`. Open `http://localhost:5080/app/` to use the host.

For local development, run:

```bash
npm install
npm run dev
```

This builds the host and every plugin backend in Debug mode, stages the plugins beside the host assembly, and runs the host at `http://localhost:5080`. To run the included plugin's Vite server with HMR in a second terminal, use `npm run dev --workspace @wls-dev/wls-example` (replace `sample` with the plugin ID selected at template creation).

## Add plugins

From the application root, create a plugin with:

```bash
dotnet new wls-plugin -n WlsAppTemplate.Inventory --pluginId inventory
```

The plugin template creates `plugins/WlsAppTemplate.Inventory/` in the current directory. The root npm workspace includes each `plugins/*/frontend` directory. `host/Directory.Build.targets` adds every `plugins/*/backend/*.csproj` as a build-only project reference, so F5 builds the host and all plugin backends without linking plugin assemblies into the host. `npm run build` also stages every plugin beside the published host.

After npm install, building a plugin backend directly stages its frontend, assembly and manifest under `host/bin/<Configuration>/<TargetFramework>/plugins/<id>/`, the directory scanned by the running host. MSBuild automatically imports `plugins/Directory.Build.targets`, which imports the app-level `WlsAppTemplate.Plugin.targets`. To install a prebuilt plugin, copy its complete `<id>/` directory into the host runtime's `plugins/` directory. Set `-p:WlsPluginsDirectory=...` to override the destination.

Build all plugins for the development host with the following command.

```bash
npm run build:plugins -- --configuration Debug
```
