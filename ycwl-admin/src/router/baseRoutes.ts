import type { AdminLayoutMenuItem } from '@ycwlsoft/admin-core/layout'
import { Page404 } from '@ycwlsoft/admin-core/layout'
import { systemRoutes } from './modules/system.routes'
import { exampleRoutes } from './modules/example.routes'

/** 布局路由组件：所有需要登录的页面都挂在 AdminLayout 下 */
const LayoutComponent = () => import('./layout.vue')

/**
 * 基础路由：登录、首页、404。
 * 这些路由不参与权限过滤，登录后始终可用。
 */
export const baseRoutes: AdminLayoutMenuItem[] = [
  {
    path: '/',
    component: LayoutComponent,
    redirect: '/home',
    name: 'Root',
    meta: {
      title: '首页',
      icon: 'ep:house',
    },
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/index/index.vue'),
        meta: {
          title: '工作台',
          icon: 'ep:house',
          keepAlive: true,
        },
      },
    ],
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      hidden: true,
      title: '登录',
    },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: Page404,
    meta: {
      hidden: true,
      title: '页面不存在',
    },
  },
]

/**
 * 动态路由：登录后按 meta.auth / meta.role 过滤，再注册到 router。
 * 新增业务模块时，在 modules 下建立独立 *.routes.ts 并追加到此数组。
 */
export const dynamicRoutes: AdminLayoutMenuItem[] = [...systemRoutes, ...exampleRoutes]
