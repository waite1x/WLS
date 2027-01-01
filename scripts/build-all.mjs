import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { join, resolve } from 'node:path'

const app = 'samples/sample-app'
const publish = resolve('artifacts/publish')
execFileSync(process.execPath, ['scripts/build-platform.mjs'], { stdio: 'inherit' })

// Remove stale development settings and plugins from earlier publishes.
rmSync(publish, { recursive: true, force: true })
execFileSync('dotnet', [
  'publish', join(app, 'host/WlsSampleApp.Host.csproj'), '-c', 'Release',
  '--self-contained', 'false', '-p:WlsBuildPlugins=false', '-o', publish
], { stdio: 'inherit' })
execFileSync(process.execPath, [
  join(app, 'scripts/build-plugins.mjs'), '--configuration', 'Release',
  '--output', join(publish, 'plugins')
], { stdio: 'inherit' })
console.log(`Publish complete: ${publish}`)
