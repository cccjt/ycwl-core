import type { ReactNode } from 'react'
import type { PageQuery, PageResult } from '../../utils/framework'
import type { XTableConfigType } from '../../config/table-config'

export type Recordable<T = unknown> = Record<string, T>

/** 内置渲染器名称，与 Vue 版 XText / XHtml / XImg / XPreview / XDataPicker / XDataTimePicker 对应。 */
export type XTableRendererName = 'text' | 'html' | 'img' | 'preview' | 'dataPicker' | 'dataTimePicker' | (string & {})

export interface XTableRenderParams<TRow = Recordable> {
  row: TRow
  column: XTableColumn<TRow>
  index: number
  /** 单元格原始值 */
  value: unknown
  /** 行内编辑回调：渲染器修改值后调用 */
  onCellChange?: (row: TRow, field: string, value: unknown) => void
}

export interface XTableColumn<TRow = Recordable> {
  /** 字段名；操作列固定为 action_options */
  field: string
  title: string
  width?: number | string
  minWidth?: number | string
  fixed?: 'left' | 'right'
  align?: 'left' | 'center' | 'right'
  /** 是否可排序（客户端排序，与 Vue 版一样不向后端传排序参数） */
  sortable?: boolean
  /** 自定义渲染，优先级最高 */
  render?: (params: XTableRenderParams<TRow>) => ReactNode
  /** 内置渲染器名称 */
  renderer?: XTableRendererName
  /** 渲染器参数，如 dataPicker 的日期类型 */
  rendererContent?: string
  /** 多级表头 */
  children?: XTableColumn<TRow>[]
  /** 兼容 Vue 版的 slots 配置，仅识别 default 名称 */
  slots?: Record<string, string>
  [key: string]: unknown
}

export interface XPagerConfig {
  pageSize?: number
  pageSizes?: number[]
  /** 是否显示总数 */
  showTotal?: boolean
}

export interface XTableRowSelection<TRow> {
  selectedRowKeys?: (string | number)[]
  onChange?: (keys: (string | number)[], rows: TRow[]) => void
  type?: 'checkbox' | 'radio'
}

export interface XTableOptionsType<TRow = Recordable, TQuery extends object = Recordable> {
  columns: XTableColumn<TRow>[]
  /** 返回已解包的标准分页结果；不传则退化为纯展示表格 */
  getPageApi?: (query: PageQuery & TQuery) => Promise<PageResult<TRow> | null>
  /** 固定查询条件 */
  params?: Partial<TQuery>
  /** 操作列宽度 */
  optionsWidth?: string | number
  /** 操作列渲染；提供后自动追加操作列（若列里还没有 action_options） */
  actionRender?: (row: TRow, index: number) => ReactNode
  actionTitle?: string
  /** 行主键 */
  rowKey?: string
  /** 表格高度，设置后固定表头并内部滚动 */
  height?: number | string
  stripe?: boolean
  border?: boolean
  emptyText?: string
  /** 是否显示分页器 */
  showPager?: boolean
  /** 横向滚动；默认开启 */
  scrollX?: boolean
  pagerConfig?: XPagerConfig
  rowSelection?: XTableRowSelection<TRow>
  /** 覆盖表格默认配置 */
  config?: Partial<XTableConfigType>
  className?: string
  onRowClick?: (row: TRow, index: number) => void
  /** 行内编辑结果回写 */
  onCellChange?: (row: TRow, field: string, value: unknown) => void
}

/**
 * 表格实例方法，与 Vue 版 XTableExpose 同名同参：
 * reload(resetCurrentPage) / setParams(params) / getSearchData()。
 */
export interface XTableRef {
  /** 重新查询；resetCurrentPage 为 true 时回到第一页 */
  reload: (resetCurrentPage?: boolean) => Promise<void>
  /** 整体替换动态查询条件（不自动查询） */
  setParams: (params: Recordable) => void
  /** 当前筛选条件快照，优先级与查询一致 */
  getSearchData: () => Recordable
  /** 直接取当前行数据 */
  getData: () => Recordable[]
}

export interface XTableProps<TRow = Recordable, TQuery extends object = Recordable> {
  options?: XTableOptionsType<TRow, TQuery>
  /** 兼容 Vue 版的独立操作列宽度 */
  optionsWidth?: string
  className?: string
  style?: React.CSSProperties
}
