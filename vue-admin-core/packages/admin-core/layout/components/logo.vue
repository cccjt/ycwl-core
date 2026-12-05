<template>
  <div
    class="admin-layout-logo"
    :class="{ 'is-header': isHeaderLogo, 'is-collapse': isCollapseAsideLogo, 'is-mobile': isMobile }"
    @click="goHome"
  >
    <img v-if="themeConfig.appLogo" :src="themeConfig.appLogo" alt="logo" class="admin-layout-logo__image" />
    <span v-if="showTitle" class="admin-layout-logo__title">{{ themeConfig.appName }}</span>
    <span v-if="showVersion">{{ themeConfig.version }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminLayoutContext } from '../context'

const router = useRouter()
const { themeConfig, isMobile } = useAdminLayoutContext()

const isHeaderLogo = computed(() => ['classic', 'transverse'].includes(themeConfig.value.layout))
const isCollapseAsideLogo = computed(() => themeConfig.value.isCollapse && !isHeaderLogo.value)
const showTitle = computed(() => Boolean(themeConfig.value.appName))
const showVersion = computed(() => !isMobile.value && Boolean(themeConfig.value.version))

const goHome = () => {
  router.push('/')
}
</script>

<style scoped lang="scss">
.admin-layout-logo {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding-left: 20px;
  gap: 4px;
  min-width: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;

  &.is-header {
    width: auto;
    min-width: 160px;
    justify-content: flex-start;
    padding-right: 16px;
  }

  &.is-collapse {
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 6px 4px;
    gap: 2px;
  }

  &__image {
    max-width: 100%;
    width: auto;
    height: 36px;
    object-fit: contain;
  }

  &.is-collapse &__image {
    height: 24px;
  }

  &__title {
    font-size: 16px;
    font-weight: 600;
    white-space: nowrap;
    color: #fff;
  }

  &.is-collapse &__title {
    font-size: 11px;
    font-weight: 500;
    line-height: 1.15;
    white-space: normal;
    text-align: center;
    word-break: break-all;
  }

  &.is-header &__title {
    color: #515a6e;
  }

  &.is-mobile {
    gap: 8px;
    padding-left: 0;
  }

  &.is-header.is-mobile {
    min-width: 0;
    max-width: 100%;
    padding-right: 8px;
  }

  &.is-header.is-mobile &__image {
    height: 28px;
  }

  &.is-header.is-mobile &__title {
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 15px;
  }

  &.is-mobile:not(.is-header) {
    color: var(--admin-layout-bg-menuBarColor, #fff);
  }

  &.is-mobile:not(.is-header) &__title {
    color: var(--admin-layout-bg-menuBarColor, #fff);
  }
}
</style>
