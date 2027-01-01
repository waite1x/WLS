import { createRequire } from 'node:module'
import { join } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import type { Plugin, PluginOption } from 'vite'
import type { DevServer } from '../types.js'
import { AppProjectLocator } from './appProjectLocator.js'

interface ViteModule {
  createServer(config: Record<string, unknown>): Promise<DevServer>
}

interface WlsVitePluginModule {
  wlsPlugin(options: { host: string; port: number }): PluginOption
}

export class PluginDevelopmentServer {
  constructor(private readonly projects: AppProjectLocator) {}

  async start(appRoot: string, hostUrl: string, signal: AbortSignal): Promise<DevServer> {
    const settingsPath = join(appRoot, 'host', 'appsettings.Development.json')
    const settings = JSON.parse(readFileSync(settingsPath, 'utf8')) as {
      Wls?: { PluginDevServer?: string }
    }
    const configuredOrigin = process.env.Wls__PluginDevServer || settings.Wls?.PluginDevServer
    if (!configuredOrigin) throw new Error(`Set Wls:PluginDevServer in ${settingsPath}`)

    const origin = new URL(configuredOrigin)
    const localHosts = ['localhost', '127.0.0.1', '[::1]']
    if (
      origin.protocol !== 'http:' ||
      !localHosts.includes(origin.hostname) ||
      origin.href !== `${origin.origin}/`
    ) {
      throw new Error('Wls:PluginDevServer requires a local HTTP origin')
    }

    const roots = this.projects.getPluginRoots(appRoot)
    const frontends = roots.filter((root) => existsSync(join(root, 'frontend', 'src', 'index.ts')))
    if (frontends.length === 0) throw new Error('No plugins/*/frontend/src/index.ts found')
    await this.waitForHost(hostUrl, signal)

    const appRequire = createRequire(join(appRoot, 'package.json'))
    const { createServer } = appRequire('vite') as ViteModule
    const { wlsPlugin } = appRequire('@wls-dev/vite-plugin') as WlsVitePluginModule
    const pluginsRoot = join(appRoot, 'plugins')

    // 所有插件共用一個 Vite 根目錄與監聽埠，新增插件不必再配置服務。
    const reloadPlugin: Plugin = {
      name: 'wls-reload-plugin-source',
      enforce: 'post',
      handleHotUpdate({ file, server }) {
        // 宿主只在啟動時註冊路由與選單。重新載入頁面可同步更新已註冊的元件。
        const path = file.replaceAll('\\', '/')
        if (
          !frontends.some((root) => path.startsWith(root.replaceAll('\\', '/') + '/frontend/src/'))
        )
          return
        if (/\.(css|less|scss|sass|styl)$/i.test(path)) return
        server.ws.send({ type: 'full-reload', path: '*' })
        return []
      }
    }
    const server = await createServer({
      root: pluginsRoot,
      configFile: false,
      envDir: false,
      plugins: [wlsPlugin({ host: hostUrl, port: Number(origin.port || 80) }), reloadPlugin],
      server: {
        host: origin.hostname.replace(/[\[\]]/g, ''),
        origin: origin.origin,
        fs: { allow: frontends },
        watch: { ignored: ['**/backend/**', '**/dist/**'] }
      }
    })
    try {
      await server.listen()
    } catch (error) {
      await server.close()
      throw error
    }
    console.log(`Serving ${frontends.length} plugin frontend(s) at ${origin.origin}`)
    return server
  }

  private async waitForHost(hostUrl: string, signal: AbortSignal): Promise<void> {
    for (let attempt = 0; attempt < 100; attempt++) {
      signal.throwIfAborted()
      const requestSignal = AbortSignal.any([signal, AbortSignal.timeout(1000)])
      const response = await fetch(new URL('/api/wls/runtime', hostUrl), {
        signal: requestSignal
      }).catch(() => null)
      if (response?.ok) return
      if (attempt === 99) throw new Error(`Start the WLS host at ${hostUrl} first`)
      await delay(300, undefined, { signal })
    }
  }
}
