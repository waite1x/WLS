import { spawnSync } from 'node:child_process'
import { readdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const hostDirectory = join(root, 'host')
const hostProject = readdirSync(hostDirectory).find(file => file.endsWith('.csproj'))
if (!hostProject) throw new Error('No host project found under host/')

function run(program, args) {
  const result = spawnSync(program, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' })
  if (result.status !== 0) throw new Error(`${program} failed with status ${result.status}`)
}

const publishDirectory = join(root, 'artifacts', 'publish')
rmSync(publishDirectory, { recursive: true, force: true })
run('dotnet', ['publish', join(hostDirectory, hostProject), '-c', 'Release', '-o', publishDirectory])
run(process.execPath, [
  join(root, 'scripts', 'build-plugins.mjs'),
  '--configuration', 'Release',
  '--output', join(publishDirectory, 'plugins')
])
console.log(`Application published to ${publishDirectory}`)
