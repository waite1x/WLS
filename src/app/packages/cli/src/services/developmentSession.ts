import { existsSync, readFileSync } from 'node:fs'
import type { ChildProcess } from 'node:child_process'
import { join } from 'node:path'
import type { DevServer } from '../types.js'
import { AppProjectLocator } from './appProjectLocator.js'
import { PluginDevelopmentServer } from './pluginDevelopmentServer.js'
import { ProcessRunner } from './processRunner.js'

export type DevelopmentMode = 'dev' | 'dev:host' | 'dev:plugins'

function getHostUrl(appRoot: string): string {
  if (process.env.WLS_HOST) return process.env.WLS_HOST
  const path = join(appRoot, 'host', 'Properties', 'launchSettings.json')
  if (existsSync(path)) {
    const settings = JSON.parse(readFileSync(path, 'utf8')) as {
      profiles?: Record<string, { commandName: string; applicationUrl?: string }>
    }
    // 與 dotnet run 使用相同的專案設定，讓 Vite 與瀏覽器連到同一個宿主。
    const profile = Object.values(settings.profiles ?? {}).find((p) => p.commandName === 'Project')
    const url = profile?.applicationUrl
      ?.split(';')
      .map((value) => value.trim())
      .find((value) => value.startsWith('http://'))
    if (url) return url
  }
  return 'http://localhost:5080'
}

export class DevelopmentSession {
  constructor(
    private readonly projects: AppProjectLocator,
    private readonly processes: ProcessRunner,
    private readonly pluginServer: PluginDevelopmentServer
  ) {}

  async run(appRoot: string, mode: DevelopmentMode, noBuild: boolean): Promise<void> {
    const hostUrl = getHostUrl(appRoot)
    let host: ChildProcess | undefined
    let vite: DevServer | undefined
    let viteClose: Promise<void> | undefined
    let stopping = false
    let resolveStopped: () => void = () => undefined
    const stopped = new Promise<void>((resolveStop) => {
      resolveStopped = resolveStop
    })
    const abort = new AbortController()
    const closeVite = (): Promise<void> => {
      if (!vite) return Promise.resolve()
      viteClose ??= vite.close()
      return viteClose
    }
    const stop = (code: number): void => {
      if (stopping) return
      stopping = true
      process.exitCode = code
      // 停止訊號同時取消 host 探測，避免 host 已退出時開發服務仍等待。
      abort.abort()
      host?.kill()
      void closeVite().finally(resolveStopped)
    }
    const onSignal = (): void => stop(0)
    const onHostExit = (code: number | null): void => stop(code ?? 1)
    const onHostError = (error: Error): void => {
      console.error(error)
      stop(1)
    }

    process.once('SIGINT', onSignal)
    process.once('SIGTERM', onSignal)

    try {
      if (mode !== 'dev:plugins') {
        host = this.startHost(appRoot, !noBuild, hostUrl)
        host.on('exit', onHostExit)
        host.on('error', onHostError)
      }
      if (mode !== 'dev:host') {
        vite = await this.pluginServer.start(appRoot, hostUrl, abort.signal)
      }
      if (!stopping) console.log('WLS app:', new URL('/app/', hostUrl).href)
      if (stopping) await closeVite()
      else await stopped
    } catch (error) {
      if (!stopping) {
        console.error(error instanceof Error ? error.message : error)
        stop(1)
      }
      await stopped
    } finally {
      process.removeListener('SIGINT', onSignal)
      process.removeListener('SIGTERM', onSignal)
      host?.removeListener('exit', onHostExit)
      host?.removeListener('error', onHostError)
      await closeVite()
    }
  }

  private startHost(appRoot: string, shouldBuild: boolean, hostUrl: string): ChildProcess {
    const project = this.projects.getHostProject(appRoot)
    if (shouldBuild) this.processes.run('dotnet', ['build', project, '-c', 'Debug'], appRoot)
    return this.processes.start(
      'dotnet',
      ['run', '--no-build', '--project', project, '--urls', hostUrl],
      join(appRoot, 'host'),
      { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development' }
    )
  }
}
