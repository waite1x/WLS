import { definePlugin } from '@wls-dev/sdk'

export default definePlugin({
  setup(ctx) {
    ctx.routes.register({ name: 'info', path: 'info', component: () => import('./SystemInfo.vue') })
    ctx.menus.register({ id: 'info', title: '系统信息', to: '/plugins/system/info', order: 0 })
  }
})
