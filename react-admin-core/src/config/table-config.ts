/**
 * 表格默认配置。
 * Vue 版这里是 vxe-table 的全局配置；React 版改为 XTable 自身读取的默认值，
 * 语义一一对应：斑马纹、边框、空文案、分页尺寸与行主键。
 */
export interface XTableConfigType {
  /** 是否斑马纹 */
  stripe: boolean
  /** 是否显示边框 */
  border: boolean
  /** 空数据文案 */
  emptyText: string
  /** 行主键字段 */
  rowKey: string
  /** 默认每页条数 */
  pageSize: number
  /** 可选每页条数 */
  pageSizes: number[]
  /** 表格是否可横向滚动 */
  scrollX: boolean
  /** 是否显示分页器 */
  showPager: boolean
  /** 尺寸 */
  size: 'large' | 'middle' | 'small'
}

export const XTableConfig: XTableConfigType = {
  stripe: true,
  border: false,
  emptyText: '暂无数据',
  rowKey: 'id',
  pageSize: 10,
  pageSizes: [5, 10, 15, 20, 50],
  scrollX: true,
  showPager: true,
  size: 'middle',
}

/** 合并调用方传入的表格配置，不做深层合并（分页数组整体替换）。 */
export const resolveXTableConfig = (options?: Partial<XTableConfigType>): XTableConfigType => ({
  ...XTableConfig,
  ...(options || {}),
})
