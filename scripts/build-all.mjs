import { execFileSync } from 'node:child_process'
execFileSync(process.execPath, ['scripts/build-platform.mjs'], { stdio: 'inherit' })
execFileSync(
  process.execPath,
  [
    'node_modules/@wls-dev/cli/bin/wls.mjs',
    'build',
    '--app',
    'samples/sample-app',
    '--output',
    'artifacts/publish'
  ],
  {
    stdio: 'inherit'
  }
)
