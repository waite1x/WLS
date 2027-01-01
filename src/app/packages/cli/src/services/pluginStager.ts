import { createRequire } from 'node:module'
import { basename, dirname, join, resolve } from 'node:path'
import { copyFileSync, cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { ProcessRunner } from './processRunner.js'
import { AppProjectLocator } from './appProjectLocator.js'

export class PluginStager {
  constructor(
    private readonly projects: AppProjectLocator,
    private readonly processes: ProcessRunner
  ) {}

  stage(pluginRoot: string, assembly: string, pluginsDirectory: string): void {
    const manifest = this.projects.getPluginManifest(pluginRoot)
    if (manifest.server?.assembly !== basename(assembly)) {
      throw new Error('Plugin manifest assembly does not match the build output')
    }

    const frontend = join(pluginRoot, 'frontend')
    const frontendPackage = join(frontend, 'package.json')
    if (!existsSync(frontendPackage))
      throw new Error(`Missing plugin frontend package: ${frontendPackage}`)
    const requireFromFrontend = createRequire(frontendPackage)
    const vite = join(dirname(requireFromFrontend.resolve('vite/package.json')), 'bin', 'vite.js')
    this.processes.run(process.execPath, [vite, 'build'], frontend)

    const dist = join(frontend, 'dist')
    const output = resolve(pluginsDirectory, manifest.id)
    rmSync(join(output, 'web'), { recursive: true, force: true })
    mkdirSync(join(output, 'server'), { recursive: true })
    copyFileSync(assembly, join(output, 'server', basename(assembly)))

    const pdb = assembly.replace(/\.dll$/i, '.pdb')
    const outputPdb = join(output, 'server', basename(pdb))
    if (existsSync(pdb)) copyFileSync(pdb, outputPdb)
    else rmSync(outputPdb, { force: true })
    if (existsSync(dist)) cpSync(dist, join(output, 'web'), { recursive: true })

    // 僅更新建置產生的樣式清單，保留插件提供的其他 manifest 設定。
    manifest.web ??= { entry: 'index.js', styles: [] }
    manifest.web.styles = [...new Set([...(manifest.web.styles ?? []), 'style.css'])].filter(
      (file) => existsSync(join(dist, file))
    )
    writeFileSync(join(output, 'plugin.json'), `${JSON.stringify(manifest, null, 2)}\n`)
    console.log(`Plugin staged: ${output}`)
  }
}
