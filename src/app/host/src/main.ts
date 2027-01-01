import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import { ServicesKey, type Services } from '@wls-dev/sdk'
import App from './App.vue'
import Home from './Home.vue'
import { registerPlugins, routes } from './registry'
import './host.css'

declare global {
  interface Window {
    __WLS_BASE__?: string
  }
}
const base = window.__WLS_BASE__ ?? ''
async function request<T>(path: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(base + path, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  })
  if (!res.ok) throw new Error((await res.text()) || 'HTTP ' + res.status)
  return res.status === 204 ? (undefined as T) : await res.json()
}
const services: Services = {
  http: { get: (path) => request(path, 'GET'), post: (path, body) => request(path, 'POST', body) }
}
async function start() {
  const app = createApp(App)
  app.use(createPinia())
  app.use(ElementPlus)
  app.provide(ServicesKey, services)
  await registerPlugins(await services.http.get('/api/wls/plugins'))
  const router = createRouter({
    history: createWebHistory(base + '/app/'),
    routes: [
      { path: '/', name: 'home', component: Home },
      ...routes,
      { path: '/:pathMatch(.*)*', redirect: { name: 'home' } }
    ]
  })
  app.use(router)
  await router.isReady()
  app.mount('#app')
}
start().catch((e) => {
  console.error(e)
  document.getElementById('app')!.textContent = 'WLS 初始化失败：' + String(e)
})
