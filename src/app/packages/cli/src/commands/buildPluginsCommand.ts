import { join } from 'node:path'
import type { CliCommand, CliInvocation } from '../types.js'
import { AppProjectLocator } from '../services/appProjectLocator.js'
import { PluginBuildService } from '../services/pluginBuildService.js'

export class BuildPluginsCommand implements CliCommand {
  readonly names = ['build:plugins']

  constructor(
    private readonly projects: AppProjectLocator,
    private readonly plugins: PluginBuildService
  ) {}

  execute({ options }: CliInvocation): void {
    const framework = this.projects.getTargetFramework(options.appRoot)
    const output =
      options.output ??
      join(options.appRoot, 'host', 'bin', options.configuration, framework, 'plugins')
    this.plugins.buildAll(options.appRoot, options.configuration, output)
  }
}
