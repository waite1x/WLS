import { CommandRegistry } from './commandRegistry.js'
import { BuildCommand } from '../commands/buildCommand.js'
import { BuildPluginsCommand } from '../commands/buildPluginsCommand.js'
import { DevelopmentBuildCommand } from '../commands/developmentBuildCommand.js'
import { DevelopmentCommand } from '../commands/developmentCommand.js'
import { StagePluginCommand } from '../commands/stagePluginCommand.js'
import { AppProjectLocator } from '../services/appProjectLocator.js'
import { ApplicationBuilder } from '../services/applicationBuilder.js'
import { DevelopmentSession } from '../services/developmentSession.js'
import { PluginBuildService } from '../services/pluginBuildService.js'
import { PluginDevelopmentServer } from '../services/pluginDevelopmentServer.js'
import { PluginStager } from '../services/pluginStager.js'
import { ProcessRunner } from '../services/processRunner.js'

const usage = `WLS application commands

  wls dev [--app <directory>] [--no-build]
  wls dev:host [--app <directory>] [--no-build]
  wls dev:plugins [--app <directory>]
  wls dev:build [--app <directory>]
  wls build [--app <directory>] [--configuration <name>] [--output <directory>]
  wls build:plugins [--app <directory>] [--configuration <name>] [--output <directory>]
`

export function createCommandRegistry(): CommandRegistry {
  const projects = new AppProjectLocator()
  const processes = new ProcessRunner()
  const pluginBuilds = new PluginBuildService(projects, processes)
  const applicationBuilder = new ApplicationBuilder(projects, processes, pluginBuilds)
  const pluginStager = new PluginStager(projects, processes)
  const pluginServer = new PluginDevelopmentServer(projects)
  const development = new DevelopmentSession(projects, processes, pluginServer)

  // 命令模式將各項操作分開，CLI 入口只負責解析參數與派送命令。
  return new CommandRegistry(usage)
    .register(new BuildCommand(applicationBuilder))
    .register(new BuildPluginsCommand(projects, pluginBuilds))
    .register(new DevelopmentBuildCommand(projects, processes))
    .register(new DevelopmentCommand(development))
    .register(new StagePluginCommand(pluginStager))
}
