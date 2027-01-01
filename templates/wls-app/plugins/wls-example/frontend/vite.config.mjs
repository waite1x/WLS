import { defineConfig } from 'vite'
import { wlsPlugin } from '@wls-dev/vite-plugin'

export default defineConfig({
  plugins: [
    wlsPlugin({
      host: process.env.WLS_HOST || 'http://localhost:5080',
      port: Number(process.env.WLS_PLUGIN_PORT || 5173),
      outDir: 'dist'
    })
  ]
})
