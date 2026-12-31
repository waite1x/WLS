import { execFileSync } from 'node:child_process'
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
const manifest = JSON.parse(readFileSync('plugin.json', 'utf8'))
if (!/^[a-z][a-z0-9-]{0,63}$/.test(manifest.id)) throw new Error('Invalid plugin ID')
const output = join('artifacts', 'plugins', manifest.id)
execFileSync('dotnet', ['build', 'Backend/WlsPlugin.Backend.csproj', '-c', 'Release'], { stdio: 'inherit' })
execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], { cwd: 'Web', stdio: 'inherit' })
rmSync(output, { recursive: true, force: true })
mkdirSync(join(output, 'server'), { recursive: true })
const backend = 'Backend/bin/Release/net10.0'
for (const file of [manifest.server.assembly, manifest.server.assembly.replace(/\.dll$/, '.pdb')]) {
  copyFileSync(join(backend, file), join(output, 'server', file))
}
cpSync('Web/dist', join(output, 'web'), { recursive: true })
if (existsSync('Web/dist/style.css')) manifest.web.styles = ['style.css']
writeFileSync(join(output, 'plugin.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log(output)
