import { AppProjectLocator } from './appProjectLocator.js'
import { ProcessRunner } from './processRunner.js'

export class PluginBuildService {
  constructor(
    private readonly projects: AppProjectLocator,
    private readonly processes: ProcessRunner
  ) {}

  buildAll(appRoot: string, configuration: string, output: string): void {
    const seenIds = new Set<string>()
    for (const root of this.projects.getPluginRoots(appRoot)) {
      const manifest = this.projects.getPluginManifest(root)
      if (seenIds.has(manifest.id)) throw new Error(`Duplicate plugin ID: ${manifest.id}`)
      seenIds.add(manifest.id)

      const plugin = this.projects.getPluginBackend(root, manifest)
      if (!plugin) continue
      // 插件各自建置並由 MSBuild target 暫存，避免將插件組件連結進 host。
      this.processes.run(
        'dotnet',
        ['build', plugin.projectPath, '-c', configuration, `-p:WlsPluginsDirectory=${output}`],
        appRoot
      )
    }
  }
}
