<script setup lang="ts">
import { computed, useAttrs, type PropType } from 'vue'
import { ElButton } from 'element-plus'
import { propTypes } from '../../utils/propTypes'
import XIcon from '../x-icon/index'

const props = defineProps({
  modelValue: propTypes.bool.def(false),
  loading: propTypes.bool.def(false),
  preIcon: propTypes.string.def(''),
  postIcon: propTypes.string.def(''),
  title: propTypes.string.def(''),
  type: propTypes.oneOf(['', 'primary', 'success', 'warning', 'danger', 'info', 'default'] as const).def(''),
  link: propTypes.bool.def(false),
  circle: propTypes.bool.def(false),
  round: propTypes.bool.def(false),
  plain: propTypes.bool.def(false),
  onClick: { type: Function as PropType<(...args: unknown[]) => unknown>, default: null },
  iconSize: propTypes.number.def(18),
  size: propTypes.oneOf(['small', 'default', 'large'] as const).def('default'),
})

const getBindValue = computed(() => {
  const attrs = useAttrs()
  // 使用解构排除，避免动态 delete 触发索引签名隐式 any
  const { title: _t, preIcon: _p1, postIcon: _p2, onClick: _oc, ...rest } = props
  return { ...attrs, ...rest }
})
</script>

<template>
  <el-button class="x-button" v-bind="getBindValue" @click="onClick">
    <XIcon v-if="preIcon && getBindValue.loading !== true" :name="preIcon" class="btn-icon-pre mr-4px" :size="iconSize" />
    {{ title ? title : '' }}
    <slot name="default"></slot>
    <!--    <slot name="dropdowns"></slot>-->
    <XIcon v-if="postIcon" :name="postIcon" class="btn-icon-post ml-2px" :size="iconSize" />
  </el-button>
</template>

<style scoped lang="scss">
.x-button.is-text {
  margin-left: 0;
  padding: 8px 4px;
}
.x-button.is-link {
  margin-left: 0;
  padding: 8px 4px;
}
</style>
