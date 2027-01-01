import { parseArguments } from './cli/argumentParser.js'
import { createCommandRegistry } from './cli/createCommandRegistry.js'

async function main(): Promise<void> {
  const invocation = parseArguments(process.argv.slice(2))
  await createCommandRegistry().dispatch(invocation)
}

try {
  await main()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
