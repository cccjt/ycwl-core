<template>
  <el-header class="admin-layout-header">
    <div class="admin-layout-header__left">
      <XIconButton v-if="isMobile" class="admin-layout-header__menu-trigger" name="ep:operation" title="菜单" @click="toggleMobileMenu" />
      <Logo v-if="showHeaderLogo" />
      <HorizontalMenu v-if="showHorizontalMenu" class="admin-layout-header__menu" />
      <TransverseAside v-else-if="showClassicTopMenu" class="admin-layout-header__menu" />
      <BreadcrumbIndex v-else-if="themeConfig.isBreadcrumb" class="admin-layout-header__menu" />
      <div v-else class="admin-layout-header__menu" />
    </div>
    <div class="admin-layout-header__right">
      <div class="tools">
        <HeaderSlotContent v-if="headerSlot" />
        <XIconButton v-if="!isMobile" name="ep:refresh" title="刷新" @click="refresh" />
        <XIconButton v-if="!isMobile" :name="isFullscreen ? 'ep:crop' : 'ep:full-screen'" title="全屏" @click="toggleFullscreen" />
        <XIconButton :name="themeToggleIcon" :title="themeToggleTitle" @click="toggleThemeMode" />
        <Search v-if="!isMobile && themeConfig.showSearch" />
        <UserNews v-if="!isMobile && themeConfig.showUserNews" />
        <Setings v-if="!isMobile && themeConfig.showSettings" />
      </div>
      <User />
    </div>
  </el-header>
</template>

<script setup lang="ts">
import { Fragment, computed, defineComponent, h, onBeforeUnmount, onMounted, ref } from 'vue'
import { ElHeader } from 'element-plus'
import { XIconButton } from '../../components/x-button'
import { useAdminLayoutContext } from '../context'
import Logo from '../components/logo.vue'
import TransverseAside from './transverseAside.vue'
import HorizontalMenu from '../navMenu/horizontal.vue'
import BreadcrumbIndex from '../navBars/breadcrumb/index.vue'
import Search from '../navBars/breadcrumb/search.vue'
import UserNews from '../navBars/breadcrumb/userNews.vue'
import Setings from '../navBars/breadcrumb/setings.vue'
import User from '../navBars/breadcrumb/user.vue'
import screenfull from 'screenfull'
const { themeConfig, headerSlot, isMobile, toggleMobileMenu, updateThemeConfig } = useAdminLayoutContext()
const isFullscreen = ref(false)

const HeaderSlotContent = defineComponent({
  name: 'AdminLayoutHeaderSlotContent',
  setup() {
    return () => {
      if (!headerSlot) {
        return null
      }
      return h(Fragment, headerSlot())
    }
  },
})

const showHeaderLogo = computed(() => {
  if (isMobile.value) {
    return themeConfig.value.isShowLogo
  }
  return themeConfig.value.isShowLogo && ['classic', 'transverse'].includes(themeConfig.value.layout)
})

const showHorizontalMenu = computed(() => {
  if (isMobile.value) {
    return false
  }
  return (
    themeConfig.value.layout === 'transverse' || (themeConfig.value.layout === 'classic' && Boolean(themeConfig.value.isClassicSplitMenu))
  )
})

const showClassicTopMenu = computed(() => {
  return !isMobile.value && themeConfig.value.layout === 'classic' && !Boolean(themeConfig.value.isClassicSplitMenu)
})

const isDarkTheme = computed(() => themeConfig.value.themeStyle === 'dark')

const themeToggleIcon = computed(() => (isDarkTheme.value ? 'ep:sunny' : 'ep:moon-night'))

const themeToggleTitle = computed(() => (isDarkTheme.value ? '切换浅色主题' : '切换深色主题'))

const syncFullscreen = () => {
  isFullscreen.value = screenfull.isEnabled ? screenfull.isFullscreen : false
}

const toggleFullscreen = () => {
  if (!screenfull.isEnabled) {
    return
  }
  void screenfull.toggle()
}

const toggleThemeMode = () => {
  updateThemeConfig({
    themeStyle: isDarkTheme.value ? 'light' : 'dark',
  })
}

onMounted(() => {
  syncFullscreen()
  if (screenfull.isEnabled) {
    screenfull.on('change', syncFullscreen)
  }
})

onBeforeUnmount(() => {
  if (screenfull.isEnabled) {
    screenfull.off('change', syncFullscreen)
  }
})

// 刷新页面
const refresh = () => {
  window.location.reload()
}
</script>

<style scoped lang="scss">
.admin-layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 50px;
  padding: 0 16px 0 12px;
  background: var(--admin-layout-bg-topBar, #fff);
  border-bottom: 1px solid var(--el-border-color-lighter);
  color: var(--admin-layout-bg-topBarColor, #515a6e);

  &__left,
  &__right {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;

    .tools {
      display: flex;
      align-items: center;
      padding: 0 8px;
      gap: 14px;
      margin-right: 20px;
    }
  }

  &__left {
    flex: 1;
    overflow: hidden;
  }

  &__right {
    flex-shrink: 0;
  }

  &__menu {
    flex: 1;
    min-width: 0;
  }

  &__menu-trigger {
    flex: 0 0 auto;
  }
}

@media (max-width: 768px) {
  .admin-layout-header {
    gap: 8px;
    padding: 0 12px;

    &__left,
    &__right {
      gap: 8px;

      .tools {
        padding: 0;
        gap: 8px;
        margin-right: 4px;
      }
    }
  }
}
</style>
