<script setup lang="ts">
import { Icon } from '@iconify/vue'
import type { CSSProperties } from 'vue'
import { computed } from 'vue'
import XEUtils from 'xe-utils'
import { propTypes } from '../../utils/propTypes'

defineOptions({ name: 'XIcon' })

const emit = defineEmits(['click'])

const props = defineProps({
  name: propTypes.string.def(''), // 图标名称 本地svg:xxx 或 iconify:ep:xxx 或 iconfont: iconfont:xxx
  color: propTypes.string.def(''), // 图标颜色
  size: propTypes.oneOfType([Number, String]).def(16),
  button: propTypes.bool.def(false),
})

const iconType = computed(() => {
  const n = props.name || ''
  if (n.startsWith('svg:') || n.startsWith('i-svg:')) {
    return 'svg'
  } else if (n.startsWith('iconfont:')) {
    return 'iconfont'
  } else {
    return 'iconify'
  }
})

const name = computed(() => {
  const n = props.name || ''
  switch (iconType.value) {
    case 'iconfont':
      return n.replace('iconfont:', '#icon-')
    case 'svg':
      return n.replace('svg:', '').replace('i-svg:', '')
    case 'iconify':
    default:
      return n
  }
})

const iconSize = computed((): number => {
  const s = props.size
  if (XEUtils.isString(s)) {
    const num = Number(s.replace('px', ''))
    return Number.isFinite(num) ? num : 16
  }
  const num = Number(s)
  return Number.isFinite(num) ? num : 16
})

const getWrapStyle = computed((): CSSProperties => {
  const style: CSSProperties = {
    fontSize: `${iconSize.value}px`,
    color: props.color,
    display: 'inline-flex',
  }
  if (props.button) {
    style.cursor = 'pointer'
    style.userSelect = 'none'
  }
  return style
})
</script>

<template>
  <span class="x-icon" :class="[$attrs.class, { 'is-button': button }]" :style="getWrapStyle" @click="$emit('click', $event)">
    <svg class="iconfont" v-if="iconType === 'iconfont'" aria-hidden="true">
      <use :xlink:href="name"></use>
    </svg>
    <span v-if="iconType === 'svg'" :class="name"></span>
    <Icon v-if="iconType === 'iconify'" :icon="name as string" :color="color" />
  </span>
</template>

<style lang="scss" scoped>
.x-icon {
  .iconfont {
    width: 1em;
    height: 1em;
    vertical-align: -0.15em;
    fill: currentColor;
    overflow: hidden;
  }
  &.is-button:hover {
    opacity: 0.8;
  }
}
</style>
