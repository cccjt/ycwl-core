<template>
  <el-config-provider :locale="zhCn">
    <AdminLayout
      :menus="adminRoutes"
      :theme-config="themeConfig"
      :user-info="userInfo"
      :on-logout="handleLogout"
    />
  </el-config-provider>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { AdminLayout, useAdminLayoutTheme } from '@ycwlsoft/admin-core/layout'
import type { AdminLayoutThemeType, AdminLayoutUserInfo } from '@ycwlsoft/admin-core/layout'
import { adminRoutes } from '@/router/modules/admin.routes'

defineOptions({ name: 'AdminApp' })

const themeConfig: Partial<AdminLayoutThemeType> = {
  layout: 'defaults',
  themeStyle: 'light',
  tagsStyle: 'tags-style-five',
  isFixedHeader: true,
  isFooter: false,
  isShowLogo: true,
  isBreadcrumb: true,
  isBreadcrumbIcon: false,
  showSearch: true,
  showUserNews: true,
  showSettings: true,
  appName: 'YCWL Admin',
  primaryColor: '#247565',
  menuBgColor: '#183c37',
  version: '3.0.1',
}

const userInfo: AdminLayoutUserInfo = {
  username: 'admin',
  realName: 'YCWL 示例管理员',
  roleTitle: '系统管理员',
}

useAdminLayoutTheme().initTheme()

/** 示例不连接认证服务，退出操作仅提示当前项目为本地演示。 */
function handleLogout() {
  ElMessage.info('这是本地示例，尚未接入身份认证。')
}
</script>
