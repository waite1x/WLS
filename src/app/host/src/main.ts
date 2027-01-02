import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import { ServicesKey, type Services } from '@wls-dev/sdk'
import App from './App.vue'
import Home from './Home.vue'
import { registerPlugins, results, routes, type Descriptor } from './registry'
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
  app.config.errorHandler = (error, _instance, info) => {
    // PluginErrorBoundary consumes plugin component errors. This final handler keeps an
    // unexpected plugin promise/render error from becoming a browser-level fatal error.
    console.error('WLS runtime error', info, error)
  }
  app.use(createPinia())
  app.use(ElementPlus)
  app.provide(ServicesKey, services)
  let descriptors: Descriptor[] = []
  try {
    const payload = await services.http.get<unknown>('/api/wls/plugins')
    if (!Array.isArray(payload)) throw new Error('Invalid plugin catalog response')
    descriptors = payload as Descriptor[]
  } catch (e) {
    // The host can still render its home page when the optional plugin catalog is unavailable.
    results.push({ id: 'plugin-catalog', name: '插件清单', status: '失败', detail: String(e) })
    console.error('Plugin catalog unavailable', e)
  }
  await registerPlugins(descriptors)
  const router = createRouter({
    history: createWebHistory(base + '/app/'),
    routes: [
      { path: '/', name: 'home', component: Home },
      ...routes,
      { path: '/:pathMatch(.*)*', redirect: { name: 'home' } }
    ]
  })
  app.use(router)
  router.onError((error, to) => {
    console.error('Plugin route error', to.fullPath, error)
    void router.replace({ name: 'home' }).catch((replaceError) => {
      console.error('Failed to recover from plugin route error', replaceError)
    })
  })
  try {
    await router.isReady()
  } catch (e) {
    console.error('Initial route error', e)
    await router.replace({ name: 'home' }).catch((replaceError) => {
      console.error('Failed to recover initial route', replaceError)
    })
  }
  app.mount('#app')
}
start().catch((e) => {
  console.error(e)
  document.getElementById('app')!.textContent = 'WLS 初始化失败：' + String(e)
})
