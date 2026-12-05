<template>
  <XIcon
    class="icon-button"
    :name="props.name"
    :size="size"
    :style="[classObj, { '--icon-button-height': `${props.size}px` }]"
    @click="iconClick"
  />
</template>

<script setup lang="ts">
import { computed, type PropType } from 'vue'
import { useThrottleFn } from '@vueuse/core'
import { propTypes } from '../../utils/propTypes'
import XIcon from '../x-icon/XIcon.vue'
const props = defineProps({
  loading: propTypes.bool.def(false),
  name: propTypes.string.def(''),
  type: propTypes.oneOf(['', 'primary', 'success', 'warning', 'danger', 'info', 'default']).def(''),
  circle: propTypes.bool.def(false),
  onClick: { type: Function as PropType<(...args: unknown[]) => unknown>, default: null },
  size: propTypes.oneOfType([Number, String]).def(18),
})
const classObj = computed(() => {
  return {
    color: props.type ? `var(--el-color-${props.type})` : '',
  }
})

const iconClick = useThrottleFn(() => {
  if (props.onClick) props.onClick()
}, 500)
</script>

<style lang="scss" scoped>
.icon-button {
  height: var(--icon-button-height);
  cursor: pointer;
  &:hover {
    opacity: 0.7;
  }
}
</style>
