import { execFileSync } from 'node:child_process'
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, join, resolve } from 'node:path'

const [projectRoot, assembly, pluginsDirectory] = process.argv.slice(2)
const manifest = JSON.parse(readFileSync(join(projectRoot, 'plugin.json'), 'utf8'))
if (!/^[a-z][a-z0-9-]{0,63}$/.test(manifest.id) || manifest.id === 'system') throw new Error('Invalid plugin ID')
if (manifest.server.assembly !== basename(assembly)) throw new Error('Plugin manifest assembly does not match the build output')

const frontend = join(projectRoot, 'frontend')
const requireFromFrontend = createRequire(join(frontend, 'package.json'))
const vite = join(dirname(requireFromFrontend.resolve('vite/package.json')), 'bin/vite.js')
execFileSync(process.execPath, [vite, 'build'], { cwd: frontend, stdio: 'inherit' })

const dist = join(frontend, 'dist')
const output = resolve(pluginsDirectory, manifest.id)
rmSync(join(output, 'web'), { recursive: true, force: true })
mkdirSync(join(output, 'server'), { recursive: true })
copyFileSync(assembly, join(output, 'server', basename(assembly)))
const pdb = assembly.replace(/\.dll$/i, '.pdb')
const outputPdb = join(output, 'server', basename(pdb))
if (existsSync(pdb)) copyFileSync(pdb, outputPdb)
else rmSync(outputPdb, { force: true })
cpSync(dist, join(output, 'web'), { recursive: true })
manifest.web.styles = [...new Set([...(manifest.web.styles ?? []), 'style.css'])]
  .filter(file => existsSync(join(dist, file)))
writeFileSync(join(output, 'plugin.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log('Plugin staged: ' + output)
