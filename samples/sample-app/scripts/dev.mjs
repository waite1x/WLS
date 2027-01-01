import { spawn } from 'node:child_process'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { hostDirectory, hostPath, root, run } from './application.mjs'

const hostUrl = process.env.WLS_HOST || 'http://localhost:5080'
const pluginsOnly = process.argv.includes('--plugins-only')
const hostOnly = process.argv.includes('--host-only')
let host
let vite
let stopping = false

async function stop(code) {
  if (stopping) return
  stopping = true
  process.exitCode = code
  host?.kill()
  await vite?.close()
}

async function startPlugins() {
  const settings = JSON.parse(readFileSync(join(hostDirectory, 'appsettings.Development.json'), 'utf8'))
  const configuredOrigin = process.env.Wls__PluginDevServer || settings.Wls?.PluginDevServer
  if (!configuredOrigin) throw new Error('Set Wls:PluginDevServer in host/appsettings.Development.json')
  const origin = new URL(configuredOrigin)
  if (origin.protocol !== 'http:' || !['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname) ||
      origin.href !== origin.origin + '/') throw new Error('Wls:PluginDevServer requires a local HTTP origin')
  const plugins = join(root, 'plugins')
  const frontends = readdirSync(plugins).map(name => join(plugins, name, 'frontend'))
    .filter(dir => existsSync(join(dir, 'src/index.ts')) && existsSync(join(dir, '../plugin.json')))
  if (!frontends.length) throw new Error('No plugins/*/frontend/src/index.ts found')

  // The shared-runtime plugin reads the host import map during Vite startup.
  for (let attempt = 0; !stopping; attempt++) {
    const response = await fetch(new URL('/api/wls/runtime', hostUrl), {
      signal: AbortSignal.timeout(1000)
    }).catch(() => null)
    if (response?.ok) break
    if (attempt >= 100) throw new Error(`Start the WLS host at ${hostUrl} first`)
    await delay(300)
  }
  if (stopping) return
  const { createServer } = await import('vite')
  const { wlsPlugin } = await import('@wls-dev/vite-plugin')
  const port = Number(origin.port || 80)
  vite = await createServer({
    root: plugins,
    configFile: false,
    envDir: false,
    plugins: wlsPlugin({ host: hostUrl, port }),
    server: {
      host: origin.hostname.replace(/[\[\]]/g, ''), origin: origin.origin,
      fs: { allow: frontends },
      watch: { ignored: ['**/backend/**', '**/dist/**'] }
    }
  })
  if (stopping) return vite.close()
  await vite.listen()
  console.log(`Serving ${frontends.length} plugin frontend(s) at ${origin.origin}`)
}

try {
  if (!pluginsOnly) {
    if (!process.argv.includes('--no-build')) run('dotnet', ['build', hostPath, '-c', 'Debug'])
    host = spawn('dotnet', ['run', '--no-build', '--project', hostPath, '--urls', hostUrl], {
      cwd: hostDirectory, stdio: 'inherit',
      env: { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development' }
    })
    host.on('exit', code => stop(code ?? 1))
    host.on('error', error => { console.error(error); stop(1) })
  }
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop(0))
  if (!hostOnly) await startPlugins()
} catch (error) {
  console.error(error)
  await stop(1)
}
