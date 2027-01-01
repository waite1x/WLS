import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'

const appRoot = resolve('samples/sample-app')
const hostProject = resolve(appRoot, 'host/WlsSampleApp.Host.csproj')
const targetFramework = readFileSync(hostProject, 'utf8').match(/<TargetFramework>([^<]+)<\/TargetFramework>/)?.[1]
if (!targetFramework) throw new Error('No TargetFramework found in the sample host project')
const pluginsDirectory = resolve(appRoot, 'host/bin/Debug', targetFramework, 'plugins')
for (const entry of readdirSync(resolve(appRoot, 'plugins'), { withFileTypes: true }).filter(item => item.isDirectory())) {
  const manifestPath = join(appRoot, 'plugins', entry.name, 'plugin.json')
  if (!existsSync(manifestPath)) continue
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  rmSync(join(pluginsDirectory, manifest.id), { recursive: true, force: true })
}

function run(program, args) {
  const result = spawnSync(program, args, { stdio: 'inherit', shell: process.platform === 'win32' })
  if (result.status !== 0) throw new Error(`${program} failed with status ${result.status}`)
}

run('dotnet', ['build', hostProject, '-c', 'Debug'])
