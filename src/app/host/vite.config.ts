import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import { resolve } from 'node:path'
export default defineConfig({
  plugins: [vue(), vueJsx()],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  base: './',
  build: {
    lib: {
      entry: {
        host: resolve('src/app/host/src/main.ts'),
        system: resolve('src/app/host/src/builtin/system.ts')
      },
      formats: ['es'],
      fileName: (_format, name) => name + '.js',
      cssFileName: 'host'
    },
    outDir: resolve('src/backend/WLS.Platform/wwwroot/host'),
    emptyOutDir: true,
    rolldownOptions: {
      external: [
        'vue',
        'vue-router',
        'pinia',
        'element-plus',
        '@element-plus/icons-vue',
        '@wls-dev/sdk',
        '@wls-dev/ui'
      ],
      output: { chunkFileNames: 'chunks/[name]-[hash].js' }
    }
  }
})
