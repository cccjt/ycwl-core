<template>
  <el-main ref="mainRef" class="admin-layout-main">
    <el-scrollbar ref="mainScrollbarRef" class="admin-layout-main__scrollbar">
      <slot name="header" />
      <div class="admin-layout-main__content">
        <ParentView />
      </div>
      <Footer v-if="themeConfig.isFooter" />
    </el-scrollbar>
  </el-main>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch, type ComponentPublicInstance } from 'vue'
import { useRoute } from 'vue-router'
import { ElMain, ElScrollbar } from 'element-plus'
import ParentView from '../routerView/parent.vue'
import Footer from '../footer/index.vue'
import { useAdminLayoutContext } from '../context'

const route = useRoute()
const { themeConfig } = useAdminLayoutContext()

const mainRef = ref<HTMLElement | ComponentPublicInstance | null>(null)
const mainScrollbarRef = ref<{ wrapRef?: HTMLElement } | null>(null)
let mainResizeObserver: ResizeObserver | null = null

const getMainElement = () => {
  if (mainRef.value instanceof HTMLElement) {
    return mainRef.value
  }
  const element = mainRef.value && '$el' in mainRef.value ? mainRef.value.$el : null
  return element instanceof HTMLElement ? element : null
}

const syncMainHeightCssVar = () => {
  if (typeof document === 'undefined') {
    return
  }
  const element = getMainElement()
  if (!element) {
    return
  }
  const height = Math.max(Math.round(element.getBoundingClientRect().height), 0)
  document.documentElement.style.setProperty('--admin-layout-main-height', `${height}px`)
}

watch(
  () => route.fullPath,
  async () => {
    await nextTick()
    if (mainScrollbarRef.value?.wrapRef) {
      mainScrollbarRef.value.wrapRef.scrollTop = 0
    }
    syncMainHeightCssVar()
  },
)

onMounted(async () => {
  await nextTick()
  syncMainHeightCssVar()
  const mainElement = getMainElement()
  if (!mainElement || typeof ResizeObserver === 'undefined') {
    return
  }
  mainResizeObserver = new ResizeObserver(() => {
    syncMainHeightCssVar()
  })
  mainResizeObserver.observe(mainElement)
})

onBeforeUnmount(() => {
  mainResizeObserver?.disconnect()
  mainResizeObserver = null
  if (typeof document !== 'undefined') {
    document.documentElement.style.removeProperty('--admin-layout-main-height')
  }
})
</script>

<style scoped lang="scss">
.admin-layout-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 0;
  background: var(--el-fill-color-light);
  overflow: hidden;
  width: 100%;

  &__scrollbar {
    flex: 1;
    min-height: 0;
    width: 100%;
    height: 100%;
  }

  &__content {
    padding: 16px;
  }
}
</style>
