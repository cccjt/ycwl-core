<template>
  <el-aside
    :width="asideWidth"
    class="admin-layout-columns-aside"
    :class="[`is-${themeConfig.columnsAsideStyle}`, `is-${themeConfig.columnsAsideLayout}`]"
  >
    <el-tooltip v-for="item in rootMenus" :key="item.path" :content="getTitle(item)" placement="right">
      <div class="admin-layout-columns-aside__item" :class="{ 'is-active': currentTopMenuPath === item.path }" @click="goPath(item)">
        <div class="admin-layout-columns-aside__inner">
          <XIcon v-if="getIcon(item)" :name="getIcon(item)" class="admin-layout-columns-aside__icon" />
          <span class="admin-layout-columns-aside__text">{{ getTitle(item) }}</span>
        </div>
      </div>
    </el-tooltip>
  </el-aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { ElAside, ElTooltip } from 'element-plus'
import XIcon from '../../components/x-icon'
import { useAdminLayoutContext } from '../context'

const { rootMenus, currentTopMenuPath, handleRootMenuSelect, themeConfig, isMobile } = useAdminLayoutContext()

const asideWidth = computed(() => (isMobile.value ? '0px' : '80px'))

const getTitle = (item: RouteRecordRaw) => String((item.meta as Record<string, unknown> | undefined)?.title || item.path)
const getIcon = (item: RouteRecordRaw) => String((item.meta as Record<string, unknown> | undefined)?.icon || '')

const goPath = (item: RouteRecordRaw) => {
  handleRootMenuSelect(item.path)
}
</script>

<style scoped lang="scss">
.admin-layout-columns-aside {
  background: var(--admin-layout-bg-columnsMenuBar, #001529);
  color: var(--admin-layout-bg-columnsMenuBarColor, #fff);
  padding-top: 12px;
  border-right: 1px solid var(--admin-layout-bg-sideMenuBorderColor, rgb(255 255 255 / 8%));
  overflow: hidden;
  transition: width 0.2s ease;

  &__item {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 58px;
    min-height: 64px;
    margin: 0 auto 12px;
    cursor: pointer;
    position: relative;
    transition: all 0.2s ease;

    &.is-active {
      font-weight: 800;

      .admin-layout-columns-aside__text {
        font-size: 13px;
      }
    }

    &.is-active,
    &:hover {
      background: var(--admin-layout-bg-columnsMenuActiveBgColor, var(--admin-layout-bg-sideMenuActiveBgColor, rgb(255 255 255 / 12%)));
      color: var(--admin-layout-bg-columnsMenuActiveColor, #fff);
    }
  }

  &__inner {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    width: 100%;
    min-height: 64px;
    padding: 8px 4px;
    border-radius: 12px;
    transition: all 0.2s ease;
  }

  &__icon {
    font-size: 16px;
    line-height: 1;
  }

  &__text {
    font-size: 12px;
    line-height: 1.2;
    text-align: center;
    white-space: normal;
    word-break: break-all;
    overflow: hidden;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  &.is-columns-vertical {
    .admin-layout-columns-aside__inner {
      flex-direction: column;
      gap: 4px;
    }
  }

  &.is-columns-horizontal {
    .admin-layout-columns-aside__inner {
      flex-direction: column;
    }
  }

  &.is-columns-round {
    .admin-layout-columns-aside__item {
      border-radius: 8px;
    }
  }

  &.is-columns-card {
    .admin-layout-columns-aside__item {
      margin: 0;
      width: 100%;
    }
  }
}
</style>
