import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const root = mkdtempSync(join(tmpdir(), 'wls-templates-'))
const hive = join(root, 'hive')
const host = join(root, 'host')
const plugin = join(root, 'plugin')
const feed = resolve('artifacts/nuget')
const packages = ['sdk', 'ui', 'vite-plugin'].map(name => resolve('artifacts/npm', 'wls-' + name + '-0.1.0.tgz'))
const run = (program, args, cwd = root) => execFileSync(program, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' })
const template = (...args) => run('dotnet', ['new', ...args, '--debug:custom-hive', hive])
const base = 'http://localhost:5098'
const children = []

async function start(program, args, cwd, url, env = {}) {
  const child = spawn(program, args, { cwd, stdio: 'inherit', env: { ...process.env, ...env } })
  children.push(child)
  for (let i = 0; i < 150; i++) {
    if (child.exitCode !== null) throw new Error(program + ' exited')
    try {
      const response = await fetch(url)
      if (response.ok) return
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 200))
  }
  throw new Error('Service did not start: ' + url)
}

async function stop(child) {
  if (child.exitCode === null) {
    child.kill()
    await once(child, 'exit')
  }
}

try {
  template('install', join(feed, 'WLS.Templates.0.1.0.nupkg'))
  template('wls-host', '-n', 'Acme.Host', '-o', host)
  template('wls-plugin', '-n', 'Acme.Inventory', '-o', plugin, '--pluginId', 'inventory')
  assert(!readFileSync(join(host, 'Acme.Host.csproj'), 'utf8').includes('ProjectReference'))
  const localFeed = join(root, 'feed')
  mkdirSync(localFeed)
  copyFileSync(join(feed, 'WLS.Platform.0.1.0.nupkg'), join(localFeed, 'WLS.Platform.0.1.0.nupkg'))
  for (const path of readdirSync('artifacts/packages', { recursive: true })) {
    const file = path.split(/[\\/]/).at(-1)
    if (file.endsWith('.nupkg') && !file.startsWith('wls.platform.')) {
      copyFileSync(join('artifacts/packages', path), join(localFeed, file))
    }
  }
  writeFileSync(join(root, 'NuGet.Config'), '<configuration><packageSources><clear/><add key="wls-test" value="./feed"/></packageSources></configuration>')
  const output = join(root, 'publish')
  run('dotnet', ['publish', 'Acme.Host.csproj', '-c', 'Release', '-o', output], host)
  const runtime = base + '/api/wls/runtime'
  const origin = { ASPNETCORE_ENVIRONMENT: 'Production' }
  await start('dotnet', ['Acme.Host.dll', '--urls', base], output, runtime, origin)
  const list = async () => (await fetch(base + '/api/wls/plugins')).json()
  assert.deepEqual((await list()).map(p => p.id), ['system'])
  await stop(children.at(-1))
  run('npm', ['install', '--no-save', '--prefer-offline', '--no-audit', ...packages], join(plugin, 'Web'))
  run('node', ['scripts/package.mjs'], plugin)
  mkdirSync(join(output, 'plugins'), { recursive: true })
  cpSync(join(plugin, 'artifacts/plugins/inventory'), join(output, 'plugins/inventory'), { recursive: true })
  await start('dotnet', ['Acme.Host.dll', '--urls', base], output, runtime, origin)
  const inventory = (await list()).find(p => p.id === 'inventory')
  assert(inventory)
  assert((await fetch(base + inventory.entry)).ok)
  assert.equal((await (await fetch(base + '/api/plugins/inventory')).json()).message, 'Acme.Inventory is running')
  await stop(children.at(-1))
  run('dotnet', ['build', 'Backend/Acme.Inventory.Backend.csproj', '-c', 'Debug',
    '-p:WlsPluginsDirectory=' + join(host, 'plugins')], plugin)
  run('dotnet', ['build', 'Acme.Host.csproj', '-c', 'Debug'], host)
  await start('dotnet', ['bin/Debug/net10.0/Acme.Host.dll', '--urls', base], host, runtime, {
    ASPNETCORE_ENVIRONMENT: 'Development'
  })
  assert((await fetch(base + '/api/plugins/inventory')).ok)
  assert.equal((await list()).find(p => p.id === 'inventory').entry, '/plugin-assets/inventory/0.1.0/index.js')
  console.log('PASS: packed host and plugin generated outside the repository, development and production verified')
} finally {
  for (const child of children.reverse()) await stop(child)
  rmSync(root, { recursive: true, force: true })
}
