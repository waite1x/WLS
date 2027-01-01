import { rmSync } from 'node:fs'
import { join } from 'node:path'
import { AppProjectLocator } from './appProjectLocator.js'
import { PluginBuildService } from './pluginBuildService.js'
import { ProcessRunner } from './processRunner.js'

export class ApplicationBuilder {
  constructor(
    private readonly projects: AppProjectLocator,
    private readonly processes: ProcessRunner,
    private readonly plugins: PluginBuildService
  ) {}

  build(appRoot: string, configuration: string, output?: string): void {
    const publishDirectory = output ?? join(appRoot, 'artifacts', 'publish')
    // 發佈前清除舊輸出，避免已移除的插件或開發設定殘留。
    rmSync(publishDirectory, { recursive: true, force: true })
    this.processes.run(
      'dotnet',
      [
        'publish',
        this.projects.getHostProject(appRoot),
        '-c',
        configuration,
        '--self-contained',
        'false',
        '-p:WlsBuildPlugins=false',
        '-o',
        publishDirectory
      ],
      appRoot
    )
    this.plugins.buildAll(appRoot, configuration, join(publishDirectory, 'plugins'))
    console.log(`Application published to ${publishDirectory}`)
  }
}
