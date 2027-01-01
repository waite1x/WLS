import { resolve } from 'node:path'
import type { CliInvocation } from '../types.js'

function readValue(args: string[], index: number, option: string): string {
  const value = args[index + 1]
  if (!value || value.startsWith('--')) throw new Error(`${option} requires a value`)
  return value
}

export function parseArguments(args: string[], cwd = process.cwd()): CliInvocation {
  const options: CliInvocation['options'] = {
    appRoot: cwd,
    configuration: 'Release',
    noBuild: false
  }
  const positional: string[] = []
  let help = false

  for (let index = 0; index < args.length; index++) {
    const arg = args[index]
    if (arg === '--app') {
      options.appRoot = resolve(cwd, readValue(args, index, arg))
      index++
    } else if (arg === '--configuration') {
      options.configuration = readValue(args, index, arg)
      index++
    } else if (arg === '--output') {
      options.output = resolve(cwd, readValue(args, index, arg))
      index++
    } else if (arg === '--no-build') {
      options.noBuild = true
    } else if (arg === '--help' || arg === '-h') {
      help = true
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`)
    } else {
      positional.push(arg)
    }
  }

  return {
    commandName: positional[0],
    commandArgs: positional.slice(1),
    help,
    options
  }
}
