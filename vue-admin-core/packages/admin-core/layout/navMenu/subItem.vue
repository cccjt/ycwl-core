<template>
  <template v-if="!isHiddenMenu(item) && hasVisibleDescendant(item)">
    <el-sub-menu v-if="showSubMenu" :index="itemPath" popper-class="admin-layout-menu-popper">
      <template #title>
        <XIcon v-if="iconName" :name="iconName" class="admin-layout-menu__icon" />
        <span class="admin-layout-menu__label">{{ title }}</span>
      </template>
      <SubItem v-for="child in visibleChildren" :key="getMenuItemPath(child, itemPath)" :item="child" :parent-path="itemPath" />
    </el-sub-menu>
    <el-menu-item v-else :index="targetPath">
      <XIcon v-if="iconName" :name="iconName" class="admin-layout-menu__icon" />
      <span class="admin-layout-menu__label">{{ title }}</span>
    </el-menu-item>
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { ElSubMenu, ElMenuItem } from 'element-plus'
import XIcon from '../../components/x-icon'
import { getMenuItemPath, getMenuTargetPath, getVisibleChildren, hasVisibleDescendant, isHiddenMenu, shouldShowSubMenu } from '../menu'

defineOptions({
  name: 'SubItem',
})

const props = defineProps<{
  item: RouteRecordRaw
  parentPath?: string
}>()

const visibleChildren = computed(() => getVisibleChildren(props.item))
const itemPath = computed(() => getMenuItemPath(props.item, props.parentPath || ''))
const targetPath = computed(() => getMenuTargetPath(props.item, props.parentPath || ''))
const showSubMenu = computed(() => shouldShowSubMenu(props.item))
const title = computed(() => String((props.item.meta as Record<string, unknown> | undefined)?.title || props.item.name || props.item.path))
const iconName = computed(() => {
  const icon =
    (props.item.meta as Record<string, unknown> | undefined)?.icon ||
    (visibleChildren.value[0]?.meta as Record<string, unknown> | undefined)?.icon
  return String(icon || '')
})
const item = computed(() => props.item)
</script>
