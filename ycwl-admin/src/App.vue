<template>
  <el-config-provider :locale="zhCn">
    <RouterView />
  </el-config-provider>
</template>

<script setup lang="ts">
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { useAdminLayoutTheme } from '@ycwlsoft/admin-core/layout'

defineOptions({ name: 'YcwlAdminApp' })

// 读取本地保存的布局主题，保证刷新后主题保持一致
useAdminLayoutTheme().initTheme()
</script>
