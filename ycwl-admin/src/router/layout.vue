<template>
  <AdminLayout :menus="menus" :theme-config="themeConfig" :user-info="userInfo" :user-options="userOptions" />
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

/** 退出登录后回到登录页 */
function handleLogout() {
  void userStore.logout()
}
</script>
