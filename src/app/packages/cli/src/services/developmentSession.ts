import type { ChildProcess } from 'node:child_process'
import { join } from 'node:path'
import type { DevServer } from '../types.js'
import { AppProjectLocator } from './appProjectLocator.js'
import { PluginDevelopmentServer } from './pluginDevelopmentServer.js'
import { ProcessRunner } from './processRunner.js'

export type DevelopmentMode = 'dev' | 'dev:host' | 'dev:plugins'

export class DevelopmentSession {
  constructor(
    private readonly projects: AppProjectLocator,
    private readonly processes: ProcessRunner,
    private readonly pluginServer: PluginDevelopmentServer
  ) {}

  async run(appRoot: string, mode: DevelopmentMode, noBuild: boolean): Promise<void> {
    let host: ChildProcess | undefined
    let vite: DevServer | undefined
    let viteClose: Promise<void> | undefined
    let stopping = false
    let resolveStopped: () => void = () => undefined
    const stopped = new Promise<void>(resolveStop => { resolveStopped = resolveStop })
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
        host = this.startHost(appRoot, !noBuild)
        host.on('exit', onHostExit)
        host.on('error', onHostError)
      }
      if (mode !== 'dev:host') {
        vite = await this.pluginServer.start(
          appRoot,
          process.env.WLS_HOST || 'http://localhost:5080',
          abort.signal
        )
      }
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

  private startHost(appRoot: string, shouldBuild: boolean): ChildProcess {
    const project = this.projects.getHostProject(appRoot)
    if (shouldBuild) this.processes.run('dotnet', ['build', project, '-c', 'Debug'], appRoot)
    return this.processes.start('dotnet', [
      'run', '--no-build', '--project', project,
      '--urls', process.env.WLS_HOST || 'http://localhost:5080'
    ], join(appRoot, 'host'), { ...process.env, ASPNETCORE_ENVIRONMENT: 'Development' })
  }
}
