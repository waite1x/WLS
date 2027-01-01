export interface CliOptions {
  appRoot: string
  configuration: string
  output?: string
  noBuild: boolean
}

export interface CliInvocation {
  commandName?: string
  commandArgs: string[]
  help: boolean
  options: CliOptions
}

export interface CliCommand {
  readonly names: readonly string[]
  execute(invocation: CliInvocation): Promise<void> | void
}

export interface PluginManifest {
  id: string
  server?: {
    assembly?: string
  }
  web?: {
    entry?: string
    styles?: string[]
  }
}

export interface PluginBackendProject {
  root: string
  manifest: PluginManifest
  backendDirectory: string
  projectPath: string
}

export interface DevServer {
  listen(): Promise<void>
  close(): Promise<void>
}
