import { Page404, type AdminLayoutMenuItem } from '@ycwlsoft/admin-core/layout'

// 路由同时作为 AdminLayout 菜单来源，避免维护两套标题、图标和地址。
export const adminRoutes: AdminLayoutMenuItem[] = [
  {
    path: '/',
    name: 'AdminRoot',
    redirect: '/overview',
    meta: { hidden: true, title: '首页' },
  },
  {
    path: '/overview',
    name: 'AdminOverview',
    component: () => import('@/views/overview/index.vue'),
    meta: { title: '运营工作台', icon: 'ep:odometer', keepAlive: true },
  },
  {
    path: '/system/users',
    name: 'AdminUsers',
    component: () => import('@/views/system/users/index.vue'),
    meta: { title: '成员管理', icon: 'ep:user', keepAlive: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'AdminNotFound',
    component: Page404,
    meta: { hidden: true, title: '页面不存在' },
  },
]
