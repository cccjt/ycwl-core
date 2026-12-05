# AdminLayout

真实组件名称为 AdminLayout，不存在 XLayout 导出。业务提供 menus、userInfo、themeConfig、userOptions 以及 onLogout/onEditUser 回调，布局不负责获取用户或调用认证接口。

```vue
<script setup lang="ts">
import { AdminLayout } from '@ycwlsoft/admin-core'
import type { AdminLayoutMenuItem } from '@ycwlsoft/admin-core'

// 菜单来自应用唯一的路由配置源，此处空数组仅示意组件类型。
const menus: AdminLayoutMenuItem[] = []
</script>

<template>
  <AdminLayout :menus="menus" :user-info="{ username: '示例' }" />
</template>
```

主题使用实际 AdminLayoutThemeType/useAdminLayoutTheme 入口。路由 name 与页面 defineOptions name 对齐；菜单 meta 支持 title/icon/hidden/keepAlive 等既有布局字段，权限使用 auth/role。详细目录和路由规则由 core/standards/frontend.md 唯一维护。
