<template>
  <el-link class="xtext-button" underline="never" v-bind="getBindValue" @click="buttonOnClick">
    <XIcon v-if="preIcon" :name="preIcon" :size="iconSize" class="xbutton-preicon mr-1px" />
    {{ title !== '' ? title : '' }}
    <slot></slot>
    <XIcon v-if="postIcon" :name="postIcon" :size="iconSize" class="xbutton-posticon mr-1px mt-2px" />
  </el-link>
</template>

<script setup lang="ts">
import { computed, useAttrs, type PropType } from 'vue'
import { ElLink } from 'element-plus'
import { propTypes } from '../../utils/propTypes'
import XIcon from '../x-icon/XIcon.vue'

const props = defineProps({
  modelValue: propTypes.bool.def(false),
  loading: propTypes.bool.def(false),
  preIcon: propTypes.string.def(''),
  postIcon: propTypes.string.def(''),
  iconSize: propTypes.number.def(0),
  title: propTypes.string.def(''),
  type: propTypes.oneOf(['default', 'primary', 'success', 'warning', 'danger', 'info'] as const).def('primary'),
  circle: propTypes.bool.def(false),
  round: propTypes.bool.def(false),
  plain: propTypes.bool.def(false),
  href: propTypes.string.def(''),
  onClick: { type: Function as PropType<(...args: unknown[]) => unknown>, default: null },
})

const iconSize = computed(() => {
  return props.iconSize === 0 ? '' : `${props.iconSize}px`
})

const buttonOnClick = () => {
  if (props.onClick === null && props.href !== '') {
    window.open(props.href, '_blank')
  } else {
    props.onClick()
  }
}

const getBindValue = computed(() => {
  const attrs = useAttrs()
  const { title: _t, preIcon: _p1, postIcon: _p2, onClick: _oc, ...rest } = props
  return { ...attrs, ...rest }
})
</script>

<style lang="scss" scoped>
.xtext-button {
  :deep(.xbutton-preicon) {
    block-size: 1em;
  }
}
.el-link + .el-link {
  margin-left: 10px;
}
</style>
