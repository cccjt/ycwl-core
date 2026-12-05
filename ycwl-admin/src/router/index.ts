import { createRouter, createWebHashHistory } from 'vue-router'
import { adminRoutes } from './modules/admin.routes'

export const router = createRouter({
  history: createWebHashHistory(),
  routes: adminRoutes,
  scrollBehavior: () => ({ left: 0, top: 0 }),
})
