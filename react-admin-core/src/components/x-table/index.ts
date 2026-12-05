export { XTable, default } from './XTable'
export type { XTableComponent } from './XTable'
// 类型逐个列出：Recordable 与 XForm 中的同名类型重复，避免聚合导出时产生歧义。
export type {
  XTableColumn,
  XTableOptionsType,
  XTableProps,
  XTableRef,
  XTableRenderParams,
  XTableRendererName,
  XPagerConfig,
  XTableRowSelection,
} from './types'
export { createTableOptions, buildTableQuery, resolveColumns, tableResponse } from './options'
export type { CompatTableOptions, TableProxyConfig, TableProxyQueryParams } from './options'
export {
  registerTableRenderer,
  getTableRenderer,
  rendererRegistry,
} from './renderers'
