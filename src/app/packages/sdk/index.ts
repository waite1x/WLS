import { inject, type InjectionKey, type Component } from 'vue'
import type { RouteRecordRaw } from 'vue-router'

export interface Menu {
  id: string
  title: string
  to: string
  order?: number
}
export interface Widget {
  id: string
  component: Component
}
export interface Services {
  http: {
    get<T>(path: string): Promise<T>
    post<T>(path: string, body?: unknown): Promise<T>
  }
}
export interface PluginContext {
  readonly pluginId: string
  routes: { register(route: RouteRecordRaw): void }
  menus: { register(menu: Menu): void }
  widgets: { register(widget: Widget): void }
}
export interface WlsPlugin {
  setup(ctx: PluginContext): void | Promise<void>
}
export const definePlugin = (plugin: WlsPlugin) => plugin
export const ServicesKey: InjectionKey<Services> = Symbol('wls.services')
export function useWls(): Services {
  const s = inject(ServicesKey)
  if (!s) throw new Error('WLS service context is not initialized')
  return s
}
