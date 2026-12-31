import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))
execFileSync('dotnet', ['build', 'Backend/WlsPlugin.Backend.csproj', '-c', 'Release',
  '-p:WlsPluginsDirectory=../artifacts/plugins'], { stdio: 'inherit' })
