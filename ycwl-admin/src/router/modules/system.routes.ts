import type { AdminLayoutMenuItem } from '@ycwlsoft/admin-core/layout'
import { RoleEnum } from '@/config/enums'

/** 系统管理模块的布局容器 */
const LayoutComponent = () => import('@/router/layout.vue')

/**
 * 系统管理示例路由。
 * meta.auth 为菜单权限点，meta.role 为可访问角色；
 * 二者任一满足即可展示菜单（admin-core generateMenus 的实际语义）。
 */
export const systemRoutes: AdminLayoutMenuItem[] = [
  {
    path: '/system',
    component: LayoutComponent,
    redirect: '/system/user',
    name: 'System',
    meta: {
      title: '系统管理',
      icon: 'ep:setting',
    },
    children: [
      {
        path: 'user',
        name: 'SystemUserList',
        component: () => import('@/views/system/user/index.vue'),
        meta: {
          title: '用户管理',
          icon: 'ep:user',
          keepAlive: true,
          auth: '/admin/user/page',
        },
      },
      {
        path: 'role',
        name: 'SystemRoleList',
        component: () => import('@/views/system/role/index.vue'),
        meta: {
          title: '角色管理',
          icon: 'ep:key',
          keepAlive: true,
          auth: '/admin/role/page',
          role: [RoleEnum.SUPER_ADMIN, RoleEnum.SYSTEM_ADMIN],
        },
      },
    ],
  },
]
