import type { CliCommand, CliInvocation } from '../types.js'
import { ApplicationBuilder } from '../services/applicationBuilder.js'

export class BuildCommand implements CliCommand {
  readonly names = ['build']

  constructor(private readonly builder: ApplicationBuilder) {}

  execute({ options }: CliInvocation): void {
    this.builder.build(options.appRoot, options.configuration, options.output)
  }
}
