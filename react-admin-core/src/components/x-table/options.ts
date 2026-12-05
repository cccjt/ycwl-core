import { assertPageResult, createPageQuery, type PageQuery, type PageResult } from '../../utils/framework'
import type { Recordable, XTableColumn, XTableOptionsType } from './types'

/** VXE 的内部 message 配置键映射到标准响应字段；React 版保留该映射以兼容存量配置。 */
export const tableResponse = { result: 'list', list: 'list', total: 'total', message: 'msg' }

/** 查询表单与分页的结构，等价 vxe proxy 的 ajax.query 入参。 */
export interface TableProxyQueryParams {
  page: { currentPage: number; pageSize: number }
  form?: Recordable
}

export interface TableProxyConfig {
  enabled: boolean
  seq?: boolean
  showResponseMsg?: boolean
  response: typeof tableResponse
  ajax: {
    query: (params: TableProxyQueryParams) => Promise<PageResult<unknown>>
  }
}

export interface CompatTableOptions extends Record<string, unknown> {
  columns: XTableColumn[]
  proxyConfig?: TableProxyConfig
  pagerConfig?: Record<string, unknown>
}

/**
 * 克隆列并补齐插槽。
 * 必须返回新对象：多个页面共享同一份列配置时不能相互污染（Vue 版同样处理）。
 */
export function resolveColumns<TRow = Recordable>(columns: XTableColumn<TRow>[] = [], slotNames: string[] = []): XTableColumn<TRow>[] {
  return columns.map((column) => {
    const next: XTableColumn<TRow> = {
      ...column,
      ...(column.children ? { children: resolveColumns(column.children, slotNames) } : {}),
      ...(!column.slots && column.field && slotNames.includes(column.field) ? { slots: { default: column.field } } : {}),
    }
    return next
  })
}

/**
 * 兼容 Vue 版的表格配置工厂。
 * React 的 XTable 内部使用自己的查询状态机；此函数保留给迁移期的存量调用方，
 * 以及作为「列不被污染、操作列不累积、分页优先级固定」这三条契约的唯一实现。
 */
export function createTableOptions<TQuery extends object = Recordable, TRow = Recordable>(
  options: XTableOptionsType<TRow, TQuery>,
  slotNames: string[] = [],
  localParams: Recordable = {},
  optionsWidth?: string | number,
): CompatTableOptions {
  const { getPageApi, params, optionsWidth: configuredWidth, ...rest } = options
  const columns = resolveColumns(options.columns as XTableColumn[], slotNames)

  // 只有调用方声明了 action_options 插槽时才补操作列，且不会重复追加。
  if (slotNames.includes('action_options') && !columns.some((column) => column.field === 'action_options')) {
    columns.push({
      field: 'action_options',
      title: '操作',
      fixed: 'right',
      width: optionsWidth || configuredWidth || 120,
      slots: { default: 'action_options' },
    })
  }

  const result: CompatTableOptions = { ...(rest as Record<string, unknown>), columns }

  if (getPageApi) {
    result.proxyConfig = {
      enabled: true,
      seq: true,
      showResponseMsg: false,
      response: tableResponse,
      ajax: {
        // 分页参数最后写入，搜索表单和固定条件都不能覆盖当前页。
        query: async ({ page, form }) =>
          assertPageResult(
            await getPageApi({
              ...localParams,
              ...form,
              ...params,
              ...createPageQuery(page.currentPage, page.pageSize),
            } as PageQuery & TQuery),
          ),
      },
    }
    result.pagerConfig = { enabled: true, currentPage: 1, pageSize: 10, ...(options.pagerConfig || {}) }
  }

  return result
}

/**
 * 组装表格查询入参。
 * 优先级（后者覆盖前者）：动态条件 → 固定条件 → 分页，与 Vue 版完全一致。
 */
export function buildTableQuery<TQuery extends object = Recordable>(
  localParams: Recordable,
  params: Partial<TQuery> | undefined,
  page: number,
  pageSize: number,
): PageQuery & TQuery {
  return {
    ...localParams,
    ...(params || {}),
    ...createPageQuery(page, pageSize),
  } as PageQuery & TQuery
}
