import { rmSync } from 'node:fs'
import { join } from 'node:path'
import { hostPath, root, run } from './application.mjs'

const publishDirectory = join(root, 'artifacts', 'publish')
rmSync(publishDirectory, { recursive: true, force: true })
run('dotnet', ['publish', '-p:WlsBuildPlugins=false', hostPath, '-c', 'Release', '-o', publishDirectory])
run(process.execPath, [
  join(root, 'scripts', 'build-plugins.mjs'),
  '--configuration', 'Release',
  '--output', join(publishDirectory, 'plugins')
])
console.log(`Application published to ${publishDirectory}`)
