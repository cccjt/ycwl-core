<template>
  <div class="x-container" :style="containerStyle">
    <slot name="header">
      <div v-if="showBack" class="x-container__header" :style="headerStyle">
        <el-page-header :content="title" @back="onBack" />
        <slot name="right"></slot>
      </div>
    </slot>
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { ElPageHeader } from 'element-plus'
import XEUtils from 'xe-utils'

const props = defineProps({
  title: String,
  noPadding: Boolean,
  noMargin: Boolean,
  full: Boolean,
})
const attrs = useAttrs()

const showBack = computed(() => {
  const a = attrs as unknown as { onBack?: unknown }
  return typeof a.onBack === 'function'
})

const containerStyle = computed(() => {
  return {
    padding: !props.noPadding ? '20px' : '0',
    borderWidth: !props.noPadding ? '1px' : '0',
    height: props.full ? 'calc(100vh - 60px)' : 'auto',
    margin: props.noMargin ? '-20px' : '',
    paddingTop: showBack.value ? '8px' : '20px',
  }
})

const headerStyle = computed(() => ({
  paddingLeft: props.noPadding ? '20px' : '0',
}))

function onBack() {
  if (XEUtils.isFunction(attrs.onBack)) {
    attrs.onBack?.()
  }
}
</script>

<style scoped>
.x-container {
  border-radius: 4px;
  border: 1px solid var(--el-border-color-light);
  background-color: var(--el-fill-color-blank);
  overflow: hidden;
  color: var(--el-text-color-primary);
  transition: var(--el-transition-duration);
  box-shadow: var(--el-box-shadow-base);
}

.x-container__header {
  border-bottom: 1px solid rgba(224, 224, 224, 0.5);
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 20px;
  justify-content: space-between;
}

:deep(.el-page-header__content) {
  font-size: 15px;
  font-weight: 600;
}
</style>
