import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'
const root = process.cwd()
export default defineConfig(({ mode }) => ({
  plugins: [vue()],
  define: { 'process.env.NODE_ENV': JSON.stringify(mode) },
  base: './',
  resolve: { dedupe: ['vue', 'vue-router', 'pinia', 'element-plus', '@element-plus/icons-vue'] },
  build: {
    lib: {
      entry: Object.fromEntries(
        ['vue-router', 'pinia', 'element-plus', 'icons', 'sdk', 'ui'].map((n) => [
          n,
          resolve(root, 'src/app/runtime/entries', n + '.ts')
        ])
      ),
      formats: ['es'],
      fileName: (_format, name) => name + '.js',
      cssFileName: 'shared'
    },
    outDir: resolve(root, 'src/backend/WLS.Platform/wwwroot/runtime', mode),
    emptyOutDir: true,
    cssCodeSplit: false,
    minify: mode !== 'development',
    sourcemap: mode === 'development',
    rolldownOptions: { external: ['vue'], output: { chunkFileNames: 'chunks/[name]-[hash].js' } }
  }
}))
