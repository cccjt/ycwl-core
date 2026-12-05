<template>
  <div v-if="tagNavList.length" class="admin-layout-tags-view">
    <el-scrollbar class="admin-layout-tags-view__scrollbar">
      <div class="admin-layout-tags-view__list" :class="themeConfig.tagsStyle">
        <div
          v-for="item in tagNavList"
          :key="item.cacheKey || item.path"
          class="admin-layout-tags-view__item"
          :class="{ 'is-active': item.cacheKey === currentTagCacheKey }"
          @click="goPath(item)"
          @contextmenu.prevent="onContextmenu(item, $event)"
        >
          <span class="admin-layout-tags-view__label">{{ getTagTitle(item) }} </span>
          <XIconButton
            v-if="!isAffix(item)"
            :size="14"
            name="ep:close"
            class="admin-layout-tags-view__close"
            @click.stop="closeCurrentTag(item)"
          >
            <Close />
          </XIconButton>
        </div>
      </div>
    </el-scrollbar>
    <Contextmenu
      :x="contextMenu.x"
      :y="contextMenu.y"
      :visible="contextMenu.visible"
      :menus="contextMenuMenus"
      @close="closeContextMenu"
      @currentContextmenuClick="onCurrentContextmenuClick"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ElScrollbar, ElIcon } from 'element-plus'
import { Close, RefreshRight, CircleClose, FolderDelete } from '@element-plus/icons-vue'
import { useRoute, useRouter } from 'vue-router'
import type { AdminLayoutTagItem } from '../../types'
import { useAdminLayoutContext } from '../../context'
import Contextmenu from './contextmenu.vue'
import { getTagCacheKey, getTagRouteLocation } from '../../tagCache'
import XIconButton from '../../../components/x-button/XIconButton.vue'

const route = useRoute()
const router = useRouter()
const { tagNavList, closeTag, themeConfig, updateTagNavList, refreshCurrentView } = useAdminLayoutContext()

const currentTagCacheKey = computed(() =>
  getTagCacheKey({
    name: route.name,
    path: route.path,
    fullPath: route.fullPath,
    query: route.query ? { ...route.query } : undefined,
    params: route.params ? { ...route.params } : undefined,
  }),
)

const contextMenu = ref({
  x: 0,
  y: 0,
  visible: false,
  cacheKey: '',
})

const getTagTitle = (item: AdminLayoutTagItem) => {
  return String((item.meta as Record<string, unknown> | undefined)?.title || item.name || item.path)
}

const isAffix = (item?: AdminLayoutTagItem) => Boolean((item?.meta as Record<string, unknown> | undefined)?.isAffix)

const getTagKey = (item: AdminLayoutTagItem) => item.cacheKey || getTagCacheKey(item)

const getTagPath = (item: AdminLayoutTagItem) => getTagRouteLocation(item)

const navigateToTag = (item: AdminLayoutTagItem) => {
  const path = getTagPath(item)
  if (!path || route.fullPath === path) {
    return
  }
  router.push(path)
}

const contextMenuMenus = computed(() => {
  const current = tagNavList.value.find((item) => getTagKey(item) === contextMenu.value.cacheKey)
  return [
    { id: 0, label: '刷新', icon: RefreshRight, affix: false },
    { id: 1, label: '关闭', icon: Close, affix: isAffix(current) },
    { id: 2, label: '关闭其他', icon: CircleClose, affix: false },
    { id: 3, label: '关闭全部', icon: FolderDelete, affix: false },
  ]
})

const goPath = (item: AdminLayoutTagItem) => {
  navigateToTag(item)
}

const closeCurrentTag = (item: AdminLayoutTagItem) => {
  closeTag?.(getTagKey(item))
}

const onContextmenu = (item: AdminLayoutTagItem, event: MouseEvent) => {
  contextMenu.value = {
    x: event.clientX,
    y: event.clientY,
    visible: true,
    cacheKey: getTagKey(item),
  }
}

const closeContextMenu = () => {
  contextMenu.value.visible = false
}

const closeOtherTags = (cacheKey: string) => {
  const target = tagNavList.value.find((item) => getTagKey(item) === cacheKey)
  const nextList = tagNavList.value.filter((item) => isAffix(item) || getTagKey(item) === cacheKey)
  updateTagNavList?.(nextList)
  if (target) {
    navigateToTag(target)
  }
}

const closeAllTags = () => {
  const nextList = tagNavList.value.filter((item) => isAffix(item))
  updateTagNavList?.(nextList)
  const fallbackPath = getTagPath(
    nextList.find((item) => getTagKey(item) === currentTagCacheKey.value) || nextList[0] || { path: '', fullPath: '' },
  )
  if (fallbackPath && fallbackPath !== route.fullPath) {
    router.push(fallbackPath)
  }
}

const onCurrentContextmenuClick = (item: { id: number | string }) => {
  const cacheKey = contextMenu.value.cacheKey
  const current = tagNavList.value.find((tag) => getTagKey(tag) === cacheKey)
  const path = current ? getTagPath(current) : ''
  closeContextMenu()
  switch (item.id) {
    case 0:
      if (path) {
        refreshCurrentView?.(path)
      }
      break
    case 1:
      if (current && !isAffix(current)) {
        closeCurrentTag(current)
      }
      break
    case 2:
      closeOtherTags(cacheKey)
      break
    case 3:
      closeAllTags()
      break
  }
}
</script>

<style scoped lang="scss">
.admin-layout-tags-view {
  flex: 0 0 auto;
  width: 100%;
  background-color: var(--admin-layout-bg-white, #fff);
  box-shadow: 0 1px 4px rgb(113 128 165 / 10%);
  display: flex;
  align-items: center;
  z-index: 10;

  &__scrollbar {
    flex: 1;
    width: 100%;

    :deep(.el-scrollbar__bar.is-horizontal) {
      height: 0;
    }

    :deep(.el-scrollbar__bar.is-vertical) {
      display: none !important;
    }

    :deep(.el-scrollbar__wrap) {
      margin-bottom: 0 !important;
    }
  }

  &__list {
    list-style: none;
    margin: 0;
    padding: 0 15px;
    min-height: 34px;
    display: flex;
    align-items: center;
    white-space: nowrap;
    color: var(--el-text-color-regular, #606266);
    font-size: 12px;
  }

  &__item {
    height: 26px;
    line-height: 26px;
    display: flex;
    align-items: center;
    border: 1px solid #ebeef5;
    padding: 0 12px 0 15px;
    margin-right: 5px;
    border-radius: 2px;
    position: relative;
    z-index: 0;
    cursor: pointer;
    justify-content: space-between;
    transition: all 0.3s cubic-bezier(0.2, 1, 0.3, 1);

    &::before {
      content: '';
      position: absolute;
      inset: 0;
      background: var(--admin-layout-tag-active-color, var(--el-color-primary));
      z-index: -1;
      opacity: 0;
    }

    &:hover {
      color: var(--admin-layout-tag-hover-color, var(--el-color-primary-light-9, #e5eeff));
      border-color: transparent;

      &::before {
        background: var(--admin-layout-tag-hover-bg-color, var(--admin-layout-tag-active-color, var(--el-color-primary)));
        opacity: 1;
        border-radius: 2px;
      }
    }

    &.is-active {
      color: var(--admin-layout-tag-active-text-color, var(--el-color-primary-light-3, #fff));
      border-color: transparent;

      &::before {
        background: var(--admin-layout-tag-active-color, var(--el-color-primary));
        opacity: 1;
        border-radius: 2px;
      }
    }
  }

  &__close {
    margin-left: 6px;
  }

  .tags-style-one {
    .admin-layout-tags-view__item.is-active {
      background: none !important;
      color: #fff !important;
    }
  }

  .tags-style-four {
    .admin-layout-tags-view__item {
      margin-right: 0 !important;
      border: none !important;
      border-radius: 3px !important;

      &:hover,
      &.is-active {
        background: none !important;
      }
    }
  }

  .tags-style-five {
    .admin-layout-tags-view__item {
      border-radius: 12px 12px 0 0;
      &::before {
        border-radius: 12px 12px 0 0;
      }
    }
  }

  &::-webkit-scrollbar {
    display: none !important;
  }

  .admin-layout-tags-view__close {
    z-index: 1;
    margin-left: 4px;
  }
}
</style>
