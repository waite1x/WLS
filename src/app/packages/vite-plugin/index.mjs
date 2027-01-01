import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
export const shared = [
  'vue',
  'vue-router',
  'pinia',
  'element-plus',
  '@element-plus/icons-vue',
  '@wls-dev/sdk',
  '@wls-dev/ui'
]
const isInternal = (id) => shared.some((name) => id.startsWith(name + '/'))
export function wlsPlugin({ host = 'http://localhost:5080', port = 5173, outDir = 'dist' } = {}) {
  let urls = {}
  return [
    {
      name: 'wls-shared-runtime',
      enforce: 'pre',
      async config(_config, env) {
        if (env.command === 'serve') {
          const resource = new URL('/api/wls/runtime', host)
          const response = await fetch(resource)
          if (!response.ok)
            throw new Error('WLS runtime manifest unavailable; start the WLS application first.')
          const data = await response.json()
          if (data.version !== '0.1.0' || data.mode !== 'development')
            throw new Error('Incompatible WLS development runtime')
          urls = Object.fromEntries(
            shared.map((name) => {
              if (!data.imports[name]) throw new Error('Missing runtime ' + name)
              return [name, new URL(data.imports[name], host).href]
            })
          )
        }
        return {
          // A WLS plugin is an ESM library, not a standalone HTML application.
          appType: 'custom',
          base: './',
          optimizeDeps: { noDiscovery: true, include: [], exclude: shared },
          server: {
            host: 'localhost',
            port,
            strictPort: true,
            origin: 'http://localhost:' + port,
            cors: { origin: new URL(host).origin }
          },
          build: {
            lib: {
              entry: 'src/index.ts',
              formats: ['es'],
              fileName: () => 'index.js',
              cssFileName: 'style'
            },
            outDir,
            emptyOutDir: true,
            cssCodeSplit: false,
            sourcemap: true,
            rolldownOptions: {
              external: shared,
              output: { chunkFileNames: 'assets/[name]-[hash].js' }
            }
          }
        }
      },
      resolveId(id) {
        if (Object.hasOwn(urls, id)) return { id: urls[id], external: true }
        if (isInternal(id)) throw new Error('Use the WLS shared package root: ' + id)
      }
    },
    vue(),
    vueJsx()
  ]
}
