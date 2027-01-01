import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { PluginBackendProject, PluginManifest } from '../types.js'

const pluginIdPattern = /^[a-z][a-z0-9-]{0,63}$/

export class AppProjectLocator {
  getHostProject(appRoot: string): string {
    const hostDirectory = join(appRoot, 'host')
    const projects = readdirSync(hostDirectory).filter((file) => file.endsWith('.csproj'))
    if (projects.length !== 1) {
      throw new Error(`Expected one host project in ${hostDirectory}, found ${projects.length}`)
    }
    return join(hostDirectory, projects[0])
  }

  getTargetFramework(appRoot: string): string {
    const project = readFileSync(this.getHostProject(appRoot), 'utf8')
    const framework = project.match(/<TargetFramework>([^<]+)<\/TargetFramework>/)?.[1]
    if (!framework) throw new Error('No TargetFramework found in the host project')
    return framework
  }

  getPluginRoots(appRoot: string): string[] {
    const pluginsDirectory = join(appRoot, 'plugins')
    if (!existsSync(pluginsDirectory)) return []
    return readdirSync(pluginsDirectory, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => join(pluginsDirectory, entry.name))
      .filter((root) => existsSync(join(root, 'plugin.json')))
      .sort()
  }

  getPluginManifest(pluginRoot: string): PluginManifest {
    const manifestPath = join(pluginRoot, 'plugin.json')
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as PluginManifest
    this.assertPluginId(manifest.id, manifestPath)
    return manifest
  }

  getPluginBackend(
    pluginRoot: string,
    manifest = this.getPluginManifest(pluginRoot)
  ): PluginBackendProject | undefined {
    const assembly = manifest.server?.assembly
    if (!assembly) return undefined

    const backendDirectory = join(pluginRoot, 'backend')
    const project = readdirSync(backendDirectory).find(
      (file) => file.endsWith('.csproj') && file.replace(/\.csproj$/, '.dll') === assembly
    )
    if (!project) {
      throw new Error(`No backend project matching ${assembly} in ${backendDirectory}`)
    }
    return {
      root: pluginRoot,
      manifest,
      backendDirectory,
      projectPath: join(backendDirectory, project)
    }
  }

  assertPluginId(id: string | undefined, manifestPath: string): asserts id is string {
    if (!id || !pluginIdPattern.test(id) || id === 'system') {
      throw new Error(`Invalid plugin ID in ${manifestPath}`)
    }
  }
}
