import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { hostDirectory, hostPath, root, run } from './application.mjs'

const args = process.argv.slice(2)
let configuration = 'Release'
let output
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--configuration') configuration = args[++i]
  else if (args[i] === '--output') output = resolve(root, args[++i])
  else throw new Error(`Unknown argument: ${args[i]}`)
}

if (!output) {
  const hostText = readFileSync(hostPath, 'utf8')
  const framework = hostText.match(/<TargetFramework>([^<]+)<\/TargetFramework>/)?.[1]
  if (!framework) throw new Error(`No TargetFramework found in ${hostPath}`)
  output = join(hostDirectory, 'bin', configuration, framework, 'plugins')
}

const pluginsDirectory = join(root, 'plugins')
const pluginRoots = readdirSync(pluginsDirectory, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => join(pluginsDirectory, entry.name))
  .sort()

const ids = new Set()
for (const pluginRoot of pluginRoots) {
  const manifestPath = join(pluginRoot, 'plugin.json')
  const { id, server } = JSON.parse(readFileSync(manifestPath, 'utf8'))
  if (!/^[a-z][a-z0-9-]{0,63}$/.test(id) || id === 'system' || ids.has(id)) {
    throw new Error(`Invalid or duplicate plugin ID in ${manifestPath}`)
  }
  ids.add(id)
  const backend = join(pluginRoot, 'backend')
  const project = readdirSync(backend).find(file =>
    file.endsWith('.csproj') && file.replace(/\.csproj$/, '.dll') === server?.assembly)
  if (!project) throw new Error(`No project matching ${server?.assembly} in ${backend}`)
  run('dotnet', ['build', join(backend, project), '-c', configuration,
    `-p:WlsPluginsDirectory=${output}`])
}
