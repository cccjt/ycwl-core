import type { VxeGridInstance, VxeGridProps } from 'vxe-table'
import type { PageQuery, PageResult } from '../../utils/framework'

// 子路径导入保留真实 Vue 泛型签名，不声明不存在的组件方法。
export { default, default as XTable } from './XTable.vue'

export type Recordable<T = unknown> = Record<string, T>
export type TableColumn = NonNullable<VxeGridProps['columns']>[number]
export type VxeTableColumn = TableColumn
export type TableSlotDefault = { row: Recordable; column: TableColumn; $index: number }

/** 只保留实际实现的表格配置；API 返回已解包的标准分页数据。 */
export interface XTableOptionsType<TQuery extends object = Recordable, TRow = Recordable> extends Omit<VxeGridProps, 'proxyConfig'> {
  optionsWidth?: string | number
  params?: Partial<TQuery>
  getPageApi?: (query: PageQuery & TQuery) => Promise<PageResult<TRow> | null>
}

/** Vue 模板 ref 可调用的真实实例方法；底层高级操作通过 Ref 访问。 */
export interface XTableExpose {
  Ref: VxeGridInstance | undefined
  reload: (resetCurrentPage?: boolean) => Promise<unknown> | undefined
  setParams: (params: Recordable) => void
  getSearchData: () => Recordable
}
