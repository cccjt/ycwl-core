<template>
  <el-menu
    class="admin-layout-menu admin-layout-menu--horizontal"
    mode="horizontal"
    :default-active="activePath"
    @select="handleMenuSelect"
  >
    <SubItem v-for="item in rootMenus" :key="item.path" :item="item" />
  </el-menu>
</template>

<script setup lang="ts">
import { ElMenu } from 'element-plus'
import { useAdminLayoutContext } from '../context'
import SubItem from './subItem.vue'

const { rootMenus, activePath, handleMenuSelect } = useAdminLayoutContext()
</script>

<style scoped lang="scss">
.admin-layout-menu--horizontal {
  border-bottom: none;
  background: transparent;
  flex: 1;
  min-width: 0;

  :deep(.el-menu--horizontal) {
    border-bottom: none;
  }

  :deep(.el-menu-item),
  :deep(.el-sub-menu__title) {
    height: 50px;
    line-height: 50px;
    border-bottom: none;
    color: var(--admin-layout-bg-topBarColor, #515a6e);
    padding: 0 16px;
  }

  :deep(.el-menu-item.is-active) {
    font-weight: 800;
    font-size: 15px;
  }

  :deep(.el-menu-item.is-active),
  :deep(.el-sub-menu.is-active .el-sub-menu__title) {
    color: var(--admin-layout-MenuActiveColor, var(--el-color-primary));
    border-bottom: 2px solid var(--el-color-primary);
  }
}
</style>
