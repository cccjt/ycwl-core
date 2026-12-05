<template>
  <footer class="admin-layout-footer">
    <span>{{ title }}</span>
    <span>© {{ year }}</span>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAdminLayoutContext } from '../context'

const { themeConfig } = useAdminLayoutContext()
const year = new Date().getFullYear()
const title = computed(() => themeConfig.value.appName || '后台管理系统')
</script>

<style scoped lang="scss">
.admin-layout-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
  font-size: 12px;
  padding-bottom: 10px;
}
</style>
