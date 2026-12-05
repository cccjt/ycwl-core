<template>
  <el-drawer
    v-if="isMobile"
    v-model="drawerVisible"
    class="admin-layout-mobile-drawer"
    modal-class="admin-layout-mobile-drawer__mask"
    :with-header="false"
    direction="ltr"
    size="clamp(160px, 50vw, 220px)"
    :teleported="false"
  >
    <div class="admin-layout-mobile-drawer__content">
      <div v-if="themeConfig.isShowLogo" class="admin-layout-mobile-drawer__logo">
        <Logo />
      </div>

      <el-scrollbar class="admin-layout-mobile-drawer__menu-scrollbar">
        <VerticalMenu />
      </el-scrollbar>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElDrawer, ElScrollbar } from 'element-plus'
import { useAdminLayoutContext } from '../context'
import Logo from './logo.vue'
import VerticalMenu from '../navMenu/vertical.vue'

const { themeConfig, isMobile, mobileMenuVisible } = useAdminLayoutContext()

const drawerVisible = computed({
  get: () => mobileMenuVisible.value,
  set: (value: boolean) => {
    mobileMenuVisible.value = value
  },
})
</script>

<style scoped lang="scss"></style>
