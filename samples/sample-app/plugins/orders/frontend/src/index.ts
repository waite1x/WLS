import { definePlugin } from '@wls-dev/sdk'
import { ref } from 'vue'
import { ElButton } from 'element-plus'
import OrdersWidget from './OrdersWidget.vue'

export const runtimeIdentity = { ref, ElButton }
export default definePlugin({
  setup(ctx) {
    ctx.routes.register({ name: 'list', path: 'list', component: () => import('./OrderList.vue') })
    ctx.menus.register({ id: 'list', title: '订单管理', to: '/plugins/orders/list', order: 10 })
    ctx.widgets.register({ id: 'summary', component: OrdersWidget })
  }
})
if (import.meta.hot) import.meta.hot.accept(() => location.reload())
