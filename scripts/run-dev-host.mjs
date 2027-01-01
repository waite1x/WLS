import { spawn } from 'node:child_process'
import { resolve } from 'node:path'

const hostDirectory = resolve('samples/sample-app/host')
const host = spawn('dotnet', ['run', '--no-build', '--project', 'WlsSampleApp.Host.csproj', '--urls', 'http://localhost:5080'], {
  cwd: hostDirectory,
  stdio: 'inherit',
  env: { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development' }
})
host.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => host.kill(signal))
