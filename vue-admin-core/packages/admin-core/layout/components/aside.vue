<template>
  <el-aside class="admin-layout-aside" :width="asideWidth">
    <div class="admin-layout-aside__logo" v-if="showLogoInAside">
      <Logo />
    </div>
    <el-scrollbar class="admin-layout-aside__scrollbar">
      <VerticalMenu />
    </el-scrollbar>
  </el-aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElAside, ElScrollbar } from 'element-plus'
import { useAdminLayoutContext } from '../context'
import Logo from '../components/logo.vue'
import VerticalMenu from '../navMenu/vertical.vue'

const { themeConfig, asideMenus, isMobile } = useAdminLayoutContext()

const showColumnsAside = computed(() => themeConfig.value.layout !== 'columns' || asideMenus.value.length > 0)

const asideWidth = computed(() => {
  if (isMobile.value) {
    return '0px'
  }
  if (themeConfig.value.layout === 'columns' && (!showColumnsAside.value || themeConfig.value.isCollapse)) {
    return '0px'
  }
  return themeConfig.value.isCollapse ? '64px' : '206px'
})

const showLogoInAside = computed(() => {
  return themeConfig.value.isShowLogo && themeConfig.value.layout !== 'classic' && themeConfig.value.layout !== 'transverse'
})
</script>

<style scoped lang="scss">
.admin-layout-aside {
  background: var(--admin-layout-bg-menuBar, #001529);
  color: var(--admin-layout-bg-menuBarColor, #fff);
  height: 100%;
  min-height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: width 0.2s ease;

  &__logo {
    height: 50px;
    padding: 0;
    color: inherit;
    display: flex;
    align-items: center;
  }

  &__category {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 50px;
    padding: 0 12px;
    color: var(--admin-layout-bg-menuBarColor, #fff);
    border-bottom: 1px solid var(--admin-layout-bg-sideMenuBorderColor, rgb(255 255 255 / 8%));
    font-size: 14px;
    font-weight: 500;
  }

  &__scrollbar {
    flex: 1;
  }
}
</style>
