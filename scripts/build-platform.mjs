import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

mkdirSync('artifacts/nuget', { recursive: true })
mkdirSync('artifacts/npm', { recursive: true })
execFileSync(process.execPath, ['scripts/build-app.mjs'], { stdio: 'inherit' })
execFileSync(
  'dotnet',
  [
    'pack',
    'src/backend/WLS.Platform/WLS.Platform.csproj',
    '-c',
    'Release',
    '-o',
    'artifacts/nuget'
  ],
  {
    stdio: 'inherit'
  }
)
rmSync('artifacts/packages/wls.platform/0.1.1', { recursive: true, force: true })
for (const name of ['sdk', 'ui', 'vite-plugin', 'cli']) {
  execFileSync(
    'npm',
    ['pack', `./src/app/packages/${name}`, '--pack-destination', 'artifacts/npm'],
    {
      stdio: 'inherit',
      shell: process.platform === 'win32'
    }
  )
}
