<template>
  <el-menu
    :class="['admin-layout-menu', 'admin-layout-menu--vertical', `is-${themeConfig.columnsAsideStyle}`, { 'is-mobile-menu': isMobile }]"
    :default-active="activePath"
    :collapse="menuCollapse"
    :unique-opened="themeConfig.isUniqueOpened"
    @select="handleMenuSelect"
  >
    <SubItem v-for="item in menuItems" :key="item.path" :item="item" :parent-path="menuParentPath" />
  </el-menu>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMenu } from 'element-plus'
import { useAdminLayoutContext } from '../context'
import SubItem from './subItem.vue'

const { asideMenus, rootMenus, activePath, currentTopMenuPath, themeConfig, handleMenuSelect, isMobile } = useAdminLayoutContext()

const menuItems = computed(() => (isMobile.value ? rootMenus.value : asideMenus.value))
const menuParentPath = computed(() =>
  isMobile.value ? '' : ['classic', 'columns'].includes(themeConfig.value.layout) ? currentTopMenuPath.value : '',
)
const menuCollapse = computed(() => (isMobile.value ? false : themeConfig.value.isCollapse))
</script>

<style scoped lang="scss">
.admin-layout-menu--vertical {
  border-right: none;
  background: transparent;

  :deep(.el-menu) {
    border-right: none;
    background: transparent;
  }

  :deep(.el-sub-menu .el-menu) {
    background: transparent;
  }

  :deep(.el-menu-item),
  :deep(.el-sub-menu__title) {
    color: var(--admin-layout-bg-sideMenuTextColor, var(--admin-layout-bg-menuBarColor, rgb(255 255 255 / 80%)));
    transition: all 0.2s ease;
  }

  :deep(.el-menu-item:hover),
  :deep(.el-sub-menu__title:hover) {
    color: var(--admin-layout-bg-sideMenuActiveColor, var(--admin-layout-bg-columnsMenuActiveColor, #fff));
    background: var(--admin-layout-bg-sideMenuHoverBgColor, var(--admin-layout-bg-menu-hover-ba-color, rgb(255 255 255 / 12%)));
  }

  :deep(.el-menu-item.is-active) {
    color: var(--admin-layout-bg-sideMenuActiveColor, var(--admin-layout-bg-columnsMenuActiveColor, #fff));
    background: var(--admin-layout-bg-sideMenuActiveBgColor, var(--admin-layout-bg-menu-hover-ba-color, rgb(255 255 255 / 12%)));
    font-weight: 800;
    font-size: 15px;
  }

  :deep(.el-sub-menu.is-opened > .el-sub-menu__title),
  :deep(.el-sub-menu.is-active > .el-sub-menu__title) {
    color: var(--admin-layout-bg-sideMenuActiveColor, var(--admin-layout-bg-columnsMenuActiveColor, #fff));
    background: var(--admin-layout-bg-sideMenuHoverBgColor, var(--admin-layout-bg-menu-hover-ba-color, rgb(255 255 255 / 12%)));
  }

  :deep(.el-menu-item .el-icon),
  :deep(.el-sub-menu__title .el-icon),
  :deep(.el-sub-menu__icon-arrow) {
    color: inherit;
  }

  &.is-columns-round {
    :deep(.el-menu-item),
    :deep(.el-sub-menu__title) {
      width: calc(100% - 16px);
      margin: 6px 8px 0;
      border-radius: 12px;
    }
  }

  &.is-columns-card {
    :deep(.el-menu-item),
    :deep(.el-sub-menu__title) {
      width: 100%;
    }
  }

  &.el-menu--collapse {
    :deep(.el-menu-item.el-menu-tooltip__trigger),
    :deep(.el-menu-tooltip__trigger),
    :deep(.el-menu-item),
    :deep(.el-sub-menu__title) {
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 4px;
      height: 56px !important;
      line-height: 1.2;
      padding: 0 !important;
      box-sizing: border-box;
    }

    :deep(.el-menu-item .admin-layout-menu__icon),
    :deep(.el-sub-menu__title .admin-layout-menu__icon),
    :deep(.el-menu-item .el-icon),
    :deep(.el-sub-menu__title .el-icon) {
      margin-right: 4px !important;
      margin-top: 4px !important;
      font-size: 18px !important;
      line-height: 1;
      width: auto !important;
      height: auto !important;
      visibility: visible !important;
      display: inline-flex !important;
      right: 0 !important;
    }

    :deep(.admin-layout-menu__label),
    :deep(.el-menu-item span),
    :deep(.el-sub-menu__title span) {
      position: static;
      display: block !important;
      width: 100% !important;
      height: auto !important;
      overflow: hidden !important;
      visibility: visible !important;
      opacity: 1 !important;
      white-space: nowrap !important;
      text-overflow: ellipsis;
      text-align: center;
      font-size: 10px !important;
      line-height: 1.1;
    }
  }

  &.is-mobile-menu {
    :deep(.el-menu-item),
    :deep(.el-sub-menu__title) {
      width: calc(100% - 16px);
      min-height: 44px;
      height: 44px;
      margin: 4px 8px 0;
      padding-right: 14px !important;
      border-radius: 10px;
      line-height: 44px;
    }

    :deep(.el-menu-item),
    :deep(.el-sub-menu .el-menu-item) {
      padding-left: 14px !important;
    }

    :deep(.el-sub-menu__title) {
      padding-left: 14px !important;
    }

    :deep(.el-sub-menu .el-menu-item) {
      min-width: 0;
    }
  }
}
</style>
