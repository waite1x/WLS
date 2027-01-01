# WlsPluginTemplate

Run `npm install` from the application root after adding this plugin. The application provides the shared MSBuild targets and frontend dependencies.

```bash
dotnet build plugins/WlsPluginTemplate/backend/WlsPluginTemplate.Backend.csproj -c Debug
```

The plugin backend stages its assembly, manifest and frontend output under `host/bin/<Configuration>/<TargetFramework>/plugins/wls-example/`. The host project automatically builds plugin backends under `plugins/*/backend` and loads them on F5. A prebuilt plugin can also be copied directly into that runtime `plugins/` directory.

For frontend hot reload, add the plugin's ID, name and Vite origin to `Wls:DevelopmentPlugins` in `host/appsettings.Development.json`:

```json
{
  "Id": "wls-example",
  "Name": "Wls Example",
  "Origin": "http://localhost:5173"
}
```

Run `npm run dev` to start the host, then run `npm run dev --workspace @wls-dev/wls-example` in another terminal. Open `/app/plugins/wls-example/home`. For multiple plugins, assign each Vite server a unique `WLS_PLUGIN_PORT` and match its `Origin` port.
