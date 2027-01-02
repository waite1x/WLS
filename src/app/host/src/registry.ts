import type { Menu, Widget, WlsPlugin } from '@wls-dev/sdk'
import type { RouteRecordRaw } from 'vue-router'
import { ref } from 'vue'
import { ElButton } from 'element-plus'

export interface Descriptor {
  id: string
  name: string
  version: string
  runtimeVersion: string
  entry: string
  styles: string[]
  viteClient?: string
}
export interface RegisteredWidget extends Widget {
  pluginId: string
}
export const menus: Menu[] = []
export const widgets: RegisteredWidget[] = []
export const routes: RouteRecordRaw[] = []
export const results: { id: string; name: string; status: string; detail?: string }[] = []

function parseDescriptor(value: unknown): Descriptor {
  if (!value || typeof value !== 'object') throw new Error('Invalid plugin descriptor')
  const item = value as Record<string, unknown>
  if (
    typeof item.id !== 'string' ||
    typeof item.name !== 'string' ||
    typeof item.version !== 'string' ||
    typeof item.runtimeVersion !== 'string' ||
    typeof item.entry !== 'string' ||
    !Array.isArray(item.styles) ||
    item.styles.some((style) => typeof style !== 'string')
  )
    throw new Error('Invalid plugin descriptor')
  if (item.viteClient !== undefined && typeof item.viteClient !== 'string')
    throw new Error('Invalid Vite client URL')
  return item as unknown as Descriptor
}

function loadStyle(href: string) {
  return new Promise<HTMLLinkElement>((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    link.onload = () => resolve(link)
    link.onerror = () => {
      link.remove()
      reject(new Error('CSS load failure: ' + href))
    }
    document.head.append(link)
  })
}
export async function registerPlugins(descriptors: Descriptor[]) {
  const candidates: unknown[] = Array.isArray(descriptors) ? descriptors : []
  for (const candidate of candidates) {
    let d: Descriptor
    try {
      d = parseDescriptor(candidate)
    } catch (e) {
      results.push({ id: 'unknown', name: '未知插件', status: '失败', detail: String(e) })
      console.error('Invalid plugin descriptor', candidate, e)
      continue
    }

    const stagedRoutes: RouteRecordRaw[] = [],
      stagedMenus: Menu[] = [],
      stagedWidgets: RegisteredWidget[] = []
    const styles: HTMLLinkElement[] = []
    try {
      if (d.runtimeVersion !== '0.1.0') throw new Error('Runtime mismatch')
      for (const css of d.styles) styles.push(await loadStyle(css))
      if (d.viteClient) await import(/* @vite-ignore */ d.viteClient)
      const mod = await import(/* @vite-ignore */ d.entry)
      const plugin: WlsPlugin = mod.default
      if (typeof plugin?.setup !== 'function') throw new Error('Missing setup')
      if (
        mod.runtimeIdentity &&
        (mod.runtimeIdentity.ref !== ref || mod.runtimeIdentity.ElButton !== ElButton)
      )
        throw new Error('Duplicate shared Vue/Element Plus runtime')
      await plugin.setup({
        pluginId: d.id,
        routes: {
          register: (route) => {
            if (
              !route ||
              typeof route.path !== 'string' ||
              route.path.startsWith('/') ||
              route.path.includes('..')
            )
              throw new Error('Plugin routes must be relative')
            if (!route.name || typeof route.name !== 'string')
              throw new Error('Plugin route requires a name')
            stagedRoutes.push({
              ...route,
              path: '/plugins/' + d.id + '/' + route.path,
              name: d.id + ':' + route.name,
              meta: { ...route.meta, wlsPluginId: d.id }
            })
          }
        },
        menus: {
          register: (menu) => {
            if (
              !menu ||
              typeof menu.id !== 'string' ||
              typeof menu.title !== 'string' ||
              typeof menu.to !== 'string'
            )
              throw new Error('Plugin menu requires id, title and to')
            stagedMenus.push({ ...menu, id: d.id + ':' + menu.id })
          }
        },
        widgets: {
          register: (widget) => {
            if (!widget || typeof widget.id !== 'string' || !widget.component)
              throw new Error('Plugin widget requires id and component')
            stagedWidgets.push({ ...widget, id: d.id + ':' + widget.id, pluginId: d.id })
          }
        }
      })
      const names = [...routes, ...stagedRoutes].map((r) => r.name)
      if (new Set(names).size !== names.length) throw new Error('Duplicate route')
      routes.push(...stagedRoutes)
      menus.push(...stagedMenus)
      widgets.push(...stagedWidgets)
      results.push({ id: d.id, name: d.name, status: '已加载' })
    } catch (e) {
      styles.forEach((s) => s.remove())
      results.push({ id: d.id, name: d.name, status: '失败', detail: String(e) })
      console.error('Plugin load error', d.id, e)
    }
  }
  menus.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
}
