import type { Component } from 'vue'

export type SelectOption = { label: string; value: string | number | boolean | null | undefined }

export type TopSearchSchema = {
  field: string
  label?: string
  component: string | Component
  props?: Record<string, unknown>
  options?: SelectOption[]
  width?: string
  order?: number | string
  defaultValue?: string | number | boolean | null | undefined
}

/** 搜索表单唯一配置入口，与 top-search.vue 的 schemas 一致。 */
export interface XTopSearchProps {
  schemas?: TopSearchSchema[]
}

/** reset 为 true 表示清除条件后的搜索。 */
export interface XTopSearchEmits {
  (e: 'search', value: Record<string, unknown>, reset?: boolean): void
}

declare const XTopSearch: Component<XTopSearchProps>
export default XTopSearch
