import type { CliCommand, CliInvocation } from '../types.js'
import type { DevelopmentMode } from '../services/developmentSession.js'
import { DevelopmentSession } from '../services/developmentSession.js'

const developmentModes = new Set<DevelopmentMode>(['dev', 'dev:host', 'dev:plugins'])

export class DevelopmentCommand implements CliCommand {
  readonly names = ['dev', 'dev:host', 'dev:plugins']

  constructor(private readonly session: DevelopmentSession) {}

  execute({ commandName, options }: CliInvocation): Promise<void> {
    if (!commandName || !developmentModes.has(commandName as DevelopmentMode)) {
      throw new Error(`Unsupported development command: ${commandName ?? '(empty)'}`)
    }
    return this.session.run(options.appRoot, commandName as DevelopmentMode, options.noBuild)
  }
}
