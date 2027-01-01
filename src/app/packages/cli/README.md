# @wls-dev/cli

Node.js CLI and MSBuild targets for WLS applications. The `wls-app` template adds this package as a
development dependency, so application and plugin projects can use the same build tooling.

The CLI is developed in TypeScript under `src/` and compiled to `dist/` before npm packing. Commands
are registered through a command registry; reusable project, process, build, staging, and
development services live in separate modules.

## Commands

- `wls dev` builds the host and plugin backends, starts the host, and serves every plugin frontend
  through one shared Vite server.
- `wls dev:host` builds the host and its plugin backend references, then starts the host without
  Vite. Start `wls dev:plugins` separately when launching the host through an IDE.
- `wls dev:plugins` starts the shared Vite server for all plugin frontends in an already running
  host.
- `wls build` publishes the host and stages all plugins under `artifacts/publish/`.
- `wls build:plugins` builds and stages all plugin backends in the host's development output
  directory.

Commands accept `--app <directory>`. Build commands also accept `--configuration <name>` and
`--output <directory>`.

The app's `host/Directory.Build.targets` and `plugins/Directory.Build.targets` import the MSBuild
targets shipped with this package. Building a plugin backend directly stages its assembly, manifest,
and frontend under the host runtime's `plugins/<plugin-id>/` directory. The host target adds every
`plugins/*/backend/*.csproj` as a build-only project reference, so F5 also builds plugin backends.

Update compatible tooling in an existing app with `npm update @wls-dev/cli` and commit the lockfile
change.
