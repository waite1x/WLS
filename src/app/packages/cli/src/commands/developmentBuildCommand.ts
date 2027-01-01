import type { CliCommand, CliInvocation } from '../types.js'
import { AppProjectLocator } from '../services/appProjectLocator.js'
import { ProcessRunner } from '../services/processRunner.js'

export class DevelopmentBuildCommand implements CliCommand {
  readonly names = ['dev:build']

  constructor(
    private readonly projects: AppProjectLocator,
    private readonly processes: ProcessRunner
  ) {}

  execute({ options }: CliInvocation): void {
    this.processes.run(
      'dotnet',
      ['build', this.projects.getHostProject(options.appRoot), '-c', 'Debug'],
      options.appRoot
    )
  }
}
