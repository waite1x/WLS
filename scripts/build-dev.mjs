import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'

mkdirSync('artifacts/nuget', { recursive: true })
const assets = ['host/host.js', 'runtime/development/vue.js', 'runtime/production/vue.js']
if (assets.some((file) => !existsSync(`src/backend/WLS.Platform/wwwroot/${file}`))) {
  execFileSync(process.execPath, ['scripts/build-app.mjs'], { stdio: 'inherit' })
}

execFileSync(
  process.execPath,
  ['node_modules/@wls-dev/cli/bin/wls.mjs', 'dev:build', '--app', 'samples/sample-app'],
  {
    stdio: 'inherit'
  }
)
