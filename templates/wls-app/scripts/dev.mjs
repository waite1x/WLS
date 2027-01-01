import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const hostDirectory = join(root, 'host')
const hostProject = readdirSync(hostDirectory).find(file => file.endsWith('.csproj'))
if (!hostProject) throw new Error('No host project found under host/')
const hostPath = join(hostDirectory, hostProject)
const targetFramework = readFileSync(hostPath, 'utf8').match(/<TargetFramework>([^<]+)<\/TargetFramework>/)?.[1]
if (!targetFramework) throw new Error(`No TargetFramework found in ${hostProject}`)
const pluginsDirectory = join(hostDirectory, 'bin', 'Debug', targetFramework, 'plugins')

function run(program, args) {
  const result = spawnSync(program, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' })
  if (result.status !== 0) throw new Error(`${program} failed with status ${result.status}`)
}

for (const entry of readdirSync(join(root, 'plugins'), { withFileTypes: true }).filter(item => item.isDirectory())) {
  const manifestPath = join(root, 'plugins', entry.name, 'plugin.json')
  if (!existsSync(manifestPath)) continue
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  rmSync(join(pluginsDirectory, manifest.id), { recursive: true, force: true })
}
run('dotnet', ['build', hostPath, '-c', 'Debug'])

const host = spawn('dotnet', ['run', '--no-build', '--project', hostPath, '--urls', 'http://localhost:5080'], {
  cwd: hostDirectory,
  stdio: 'inherit',
  env: { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development' }
})
host.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => host.kill(signal))
