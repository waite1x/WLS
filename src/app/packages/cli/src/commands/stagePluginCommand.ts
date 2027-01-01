import { resolve } from 'node:path'
import type { CliCommand, CliInvocation } from '../types.js'
import { PluginStager } from '../services/pluginStager.js'

export class StagePluginCommand implements CliCommand {
  readonly names = ['stage-plugin']

  constructor(private readonly stager: PluginStager) {}

  execute({ commandArgs }: CliInvocation): void {
    if (commandArgs.length < 3) {
      throw new Error('stage-plugin requires plugin root, assembly path and plugins output directory')
    }
    this.stager.stage(
      resolve(commandArgs[0]),
      resolve(commandArgs[1]),
      resolve(commandArgs[2])
    )
  }
}
