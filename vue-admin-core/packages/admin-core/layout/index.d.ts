import type { App, Component, Plugin } from 'vue'
import type { AdminLayoutProps } from './types'
export * from './types'
export * from './themeConfig'
export * from './useAdminLayoutTheme'

declare const AdminLayoutComponent: Component<AdminLayoutProps> & {
  install: (app: App) => App
}

declare const AdminLayout: typeof AdminLayoutComponent

declare const Page404: Component & {
  install: (app: App) => App
}

export { AdminLayout, Page404 }

export default AdminLayoutComponent as typeof AdminLayoutComponent & Plugin
