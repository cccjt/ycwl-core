<template>
  <TagsView v-if="isShowTagNav && !headMenuNoShow" />
</template>

<script setup lang="ts">
import TagsView from './tagsView/tagsView.vue'
import { useAdminLayoutContext } from '../context'

const { isShowTagNav, headMenuNoShow } = useAdminLayoutContext()
</script>

<style scoped lang="scss">
.layout-navbars-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
</style>
