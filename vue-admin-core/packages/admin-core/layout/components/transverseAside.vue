<template>
  <div class="admin-layout-transverse-aside">
    <el-scrollbar class="admin-layout-transverse-aside__scrollbar">
      <div class="admin-layout-transverse-aside__list">
        <div
          v-for="item in rootMenus"
          :key="item.path"
          class="admin-layout-transverse-aside__item"
          :class="{ 'is-active': currentTopMenuPath === item.path }"
          @click="goPath(item)"
        >
          {{ getTitle(item) }}
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import type { RouteRecordRaw } from 'vue-router'
import { useAdminLayoutContext } from '../context'

const { rootMenus, currentTopMenuPath, handleRootMenuSelect } = useAdminLayoutContext()

const getTitle = (item: RouteRecordRaw) => String((item.meta as Record<string, unknown> | undefined)?.title || item.name || item.path)

const goPath = (item: RouteRecordRaw) => {
  handleRootMenuSelect(item.path)
}
</script>

<style scoped lang="scss">
.admin-layout-transverse-aside {
  flex: 1;
  min-width: 0;
  height: 100%;

  &__scrollbar {
    width: 100%;
    height: 100%;

    :deep(.el-scrollbar__bar.is-vertical) {
      display: none;
    }

    :deep(.el-scrollbar__wrap) {
      overflow-y: hidden;
    }
  }

  &__list {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: max-content;
    height: 50px;
    padding-right: 16px;
  }

  &__item {
    display: inline-flex;
    align-items: center;
    height: 32px;
    padding: 0 14px;
    border-radius: 4px;
    color: var(--admin-layout-bg-topBarColor, #515a6e);
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.2s ease;

    &:hover {
      color: var(--admin-layout-bg-columnsMenuActiveColor, var(--admin-layout-bg-sideMenuActiveColor, #fff));
      background: var(--admin-layout-bg-menu-hover-ba-color, rgb(2 86 255 / 8%));
    }

    &.is-active {
      font-weight: 800;
      // 选中态文字相对当前字号增加 1px
      font-size: calc(100% + 1px);
      color: var(--admin-layout-bg-columnsMenuActiveColor, var(--admin-layout-bg-sideMenuActiveColor, #fff));
      background: var(
        --admin-layout-bg-columnsMenuActiveBgColor,
        var(--admin-layout-bg-sideMenuActiveBgColor, var(--admin-layout-bg-menu-hover-ba-color, rgb(2 86 255 / 8%)))
      );
    }
  }
}
</style>
