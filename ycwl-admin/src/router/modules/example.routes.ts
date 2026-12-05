import type { AdminLayoutMenuItem } from '@ycwlsoft/admin-core/layout'

/** 示例模块统一使用后台布局容器 */
const LayoutComponent = () => import('@/router/layout.vue')

/**
 * 示例页面路由。
 * 这些页面不绑定权限点，登录后即可访问，用于演示框架能力。
 */
export const exampleRoutes: AdminLayoutMenuItem[] = [
  {
    path: '/example',
    component: LayoutComponent,
    redirect: '/example/chart',
    name: 'Example',
    meta: {
      title: '示例页面',
      icon: 'ep:collection',
    },
    children: [
      {
        path: 'chart',
        name: 'ExampleChart',
        component: () => import('@/views/example/chart/index.vue'),
        meta: {
          title: '图表页',
          icon: 'ep:trend-charts',
          keepAlive: true,
        },
      },
      {
        path: 'table',
        name: 'ExampleTable',
        component: () => import('@/views/example/table/index.vue'),
        meta: {
          title: '表格示例',
          icon: 'ep:grid',
          keepAlive: true,
        },
      },
      {
        path: 'edit',
        name: 'ExampleEdit',
        component: () => import('@/views/example/edit/index.vue'),
        meta: {
          title: '编辑示例',
          icon: 'ep:edit-pen',
          keepAlive: true,
        },
      },
      {
        path: 'ai-chat',
        name: 'ExampleAiChat',
        component: () => import('@/views/example/ai-chat/index.vue'),
        meta: {
          title: 'AI 对话',
          icon: 'ep:chat-dot-round',
          keepAlive: true,
        },
      },
    ],
  },
]
