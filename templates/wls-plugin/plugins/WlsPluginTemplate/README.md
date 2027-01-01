# WlsPluginTemplate

Run `npm install` from the application root after adding this plugin. The application provides the shared MSBuild targets and frontend dependencies.

```bash
dotnet build plugins/WlsPluginTemplate/backend/WlsPluginTemplate.csproj -c Debug
```

The plugin backend stages its assembly, manifest and frontend output under `host/bin/<Configuration>/<TargetFramework>/plugins/wls-example/`. The host project automatically builds plugin backends under `plugins/*/backend` and loads them on F5. A prebuilt plugin can also be copied directly into that runtime `plugins/` directory.

Run `npm run dev` from the application root and open `/app/plugins/wls-example/home`. With F5, run `npm run dev:plugins` once for all plugins. Restart the shared server after adding this plugin.

Build and development commands are provided by the containing application's `@wls-dev/cli` dependency.
