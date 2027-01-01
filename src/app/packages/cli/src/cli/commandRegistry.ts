import type { CliCommand, CliInvocation } from '../types.js'

export class CommandRegistry {
  private readonly commands = new Map<string, CliCommand>()

  constructor(private readonly usage: string) {}

  register(command: CliCommand): this {
    for (const name of command.names) {
      if (this.commands.has(name)) throw new Error(`Command already registered: ${name}`)
      this.commands.set(name, command)
    }
    return this
  }

  async dispatch(invocation: CliInvocation): Promise<void> {
    if (invocation.help || !invocation.commandName || invocation.commandName === 'help') {
      console.log(this.usage)
      return
    }

    const command = this.commands.get(invocation.commandName)
    if (!command) throw new Error(`Unknown command: ${invocation.commandName}\n\n${this.usage}`)
    await command.execute(invocation)
  }
}
