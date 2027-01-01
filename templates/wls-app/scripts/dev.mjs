import { spawn } from 'node:child_process'
import { hostDirectory, hostPath, run } from './application.mjs'

run('dotnet', ['build', hostPath, '-c', 'Debug'])

const host = spawn('dotnet', ['run', '--no-build', '--project', hostPath, '--urls', 'http://localhost:5080'], {
  cwd: hostDirectory,
  stdio: 'inherit',
  env: { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development' }
})
host.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => host.kill(signal))
