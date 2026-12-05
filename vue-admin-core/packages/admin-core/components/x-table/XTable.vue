<template>
  <VxeGrid v-bind="tableOptions" ref="xGrid" class="xtable-scrollbar">
    <template v-for="item in Object.keys($slots)" #[item]="data" :key="item">
      <slot :name="item" v-bind="data || {}"></slot>
    </template>
  </VxeGrid>
</template>

<script setup lang="ts" generic="TQuery extends object = Record<string, unknown>, TRow = Record<string, unknown>">
import { useSlots, useAttrs, computed, ref } from 'vue'
import { VxeGrid, type VxeGridInstance } from 'vxe-table'
import type { XTableOptionsType } from './index.d'
import { createTableOptions } from './options'

defineOptions({ name: 'XTable', inheritAttrs: false })
const slots = useSlots()
const attrs = useAttrs()
const props = withDefaults(defineProps<{ options?: XTableOptionsType<TQuery, TRow>; optionsWidth?: string }>(), {
  options: () => ({}),
  optionsWidth: '',
})
const xGrid = ref<VxeGridInstance>()
const localParams = ref<Record<string, unknown>>({})

// 所有表格由同一配置助手适配后端协议，不修改传入列配置。
const tableOptions = computed(() =>
  createTableOptions({ ...props.options, ...attrs }, Object.keys(slots), localParams.value, props.optionsWidth),
)

// 搜索后重置到第一页；普通刷新保留当前页，并向调用方返回异步结果。
const reload = (resetCurrentPage = false) => xGrid.value?.commitProxy(resetCurrentPage ? 'reload' : 'query')

// 替换搜索条件，避免清除筛选后遗留旧参数；固定条件放 options.params。
const setParams = (params: Record<string, unknown>) => {
  localParams.value = { ...params }
}

// 与查询助手使用相同优先级，返回筛选条件快照。
const getSearchData = () => ({
  ...localParams.value,
  ...(xGrid.value?.getProxyInfo()?.form || {}),
  ...props.options.params,
})

defineExpose({ reload, Ref: xGrid, getSearchData, setParams })
</script>

<style lang="scss">
:root {
  --vxe-table-row-current-background-color: var(--el-color-primary-light-9);
  --vxe-table-row-hover-background-color: var(--el-color-primary-light-9);
  --vxe-table-row-hover-current-background-color: var(--el-color-primary-light-8);
  --vxe-ui-table-row-current-background-color: var(--el-color-primary-light-9);
  --vxe-ui-table-row-hover-background-color: var(--el-color-primary-light-9);
  --vxe-ui-table-row-hover-striped-background-color: var(--el-color-primary-light-9);
  --vxe-ui-table-row-hover-current-background-color: var(--el-color-primary-light-8);
}
.vxe-grid--top-wrapper {
  margin-bottom: 10px;
}
.vxe-grid--form-wrapper {
  display: flex;
  align-items: center;
}
</style>
