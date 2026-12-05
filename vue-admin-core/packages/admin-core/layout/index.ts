import type { App, Plugin } from 'vue'
import AdminLayoutComponent from './index.vue'
export * from './types'
export * from './useAdminLayoutTheme'

AdminLayoutComponent.install = function (app: App): App {
  app.component((AdminLayoutComponent.name || 'AdminLayout') as string, AdminLayoutComponent)
  return app
}

export default AdminLayoutComponent as typeof AdminLayoutComponent & Plugin

const AdminLayout: typeof AdminLayoutComponent = AdminLayoutComponent

import Page404 from './error/404.vue'
Page404.install = function (app: App): App {
  app.component(Page404.name as string, Page404)
  return app
}

export { Page404, AdminLayout }
