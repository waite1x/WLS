import { execFileSync } from 'node:child_process'
import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'

const vite = resolve('node_modules/vite/bin/vite.js')
const wwwroot = 'src/backend/WLS.Platform/wwwroot'

function build(entry, mode) {
  execFileSync(
    process.execPath,
    [vite, 'build', '--config', `src/app/${entry}/vite.config.ts`, '--mode', mode],
    {
      stdio: 'inherit',
      env: { ...process.env, NODE_ENV: mode }
    }
  )
}

for (const mode of ['development', 'production']) {
  build('runtime', mode)
  const suffix = mode === 'production' ? '.prod' : ''
  copyFileSync(
    `node_modules/vue/dist/vue.runtime.esm-browser${suffix}.js`,
    `${wwwroot}/runtime/${mode}/vue.js`
  )
}
build('host', 'production')
