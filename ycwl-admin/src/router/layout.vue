<template>
  <AdminLayout :menus="menus" :theme-config="themeConfig" :user-info="userInfo" :user-options="userOptions">
    <!-- 工具栏示例：放置全局快捷操作，注意不要放页面级业务按钮 -->
    <template #tools>
      <XIconButton name="ep:refresh" size="18" title="刷新页面" @click="handleRefresh" />
    </template>
  </AdminLayout>
</template>

<script setup lang="ts">
import type { AdminLayoutMenuItem, AdminLayoutUserInfo } from '@ycwlsoft/admin-core/layout'
import { useUserStore } from '@/store/modules/user'
import { useAppStore } from '@/store/modules/app'

defineOptions({ name: 'AdminLayoutContainer' })

const userStore = useUserStore()
const appStore = useAppStore()

/** 侧边菜单：由登录后生成的动态菜单提供，避免维护第二份菜单配置 */
const menus = computed(() => userStore.getMenus as AdminLayoutMenuItem[])

/** 布局主题：名称、配色、版本号均可由应用 store 统一调整 */
const themeConfig = computed(() => ({
  appName: appStore.theme.appName,
  appLogo: appStore.theme.appLogo,
  primaryColor: appStore.theme.primaryColor,
  menuBgColor: appStore.theme.menuBgColor,
  version: appStore.theme.version,
}))

/** 顶栏用户信息 */
const userInfo = computed<AdminLayoutUserInfo>(() => ({
  username: userStore.getUser.username,
  realName: userStore.getUser.realName,
  roleTitle: userStore.getUser.role?.title || '-',
}))

/** 用户下拉菜单 */
const userOptions = computed(() => [
  {
    label: '退出登录',
    onClick: handleLogout,
  },
])

/** 刷新整个页面，用于验证布局工具栏插槽 */
function handleRefresh() {
  window.location.reload()
}

/** 退出登录后回到登录页 */
function handleLogout() {
  void userStore.logout()
}
</script>
