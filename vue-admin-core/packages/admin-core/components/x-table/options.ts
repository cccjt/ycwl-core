import type { VxeGridPropTypes, VxeGridProps } from 'vxe-table'
import type { XTableOptionsType } from './index.d'
import { assertPageResult, createPageQuery } from '../../utils/framework'

/** VXE 的内部 message 配置键映射到标准响应 msg 字段。 */
export const tableResponse = { result: 'list', list: 'list', total: 'total', message: 'msg' }

/** 克隆列后补充插槽，避免多个页面共享配置时相互污染。 */
function resolveColumns(columns: VxeGridPropTypes.Columns = [], slotNames: string[]): VxeGridPropTypes.Columns {
  return columns.map((column) => ({
    ...column,
    ...(column.children ? { children: resolveColumns(column.children, slotNames) } : {}),
    ...(!column.slots && column.field && slotNames.includes(column.field) ? { slots: { default: column.field } } : {}),
  }))
}

/** 表格仅负责查询与展示；增删改由业务 API 完成后调用 reload。 */
export function createTableOptions<TQuery extends object, TRow>(
  options: XTableOptionsType<TQuery, TRow>,
  slotNames: string[],
  localParams: Record<string, unknown> = {},
  optionsWidth?: string,
): VxeGridProps {
  const { getPageApi, params, optionsWidth: configuredWidth, ...gridOptions } = options
  const columns = resolveColumns(options.columns, slotNames)
  if (slotNames.includes('action_options') && !columns.some((column) => column.field === 'action_options')) {
    columns.push({
      title: '操作',
      field: 'action_options',
      fixed: 'right',
      width: optionsWidth || configuredWidth || 120,
      slots: { default: 'action_options' },
    })
  }
  const result: VxeGridProps = { ...gridOptions, columns }
  if (getPageApi) {
    result.proxyConfig = {
      enabled: true,
      seq: true,
      form: true,
      showResponseMsg: false,
      response: { ...tableResponse },
      ajax: {
        // 分页参数最后写入，搜索表单和额外参数不能覆盖表格当前页。
        // 筛选来源为动态表单，字段校验由业务 schema 负责；此处只保证公共分页。
        query: async ({ page, form }) =>
          assertPageResult(
            await getPageApi({
              ...localParams,
              ...form,
              ...params,
              ...createPageQuery(page.currentPage, page.pageSize),
            } as TQuery & ReturnType<typeof createPageQuery>),
          ),
      },
    }
    result.pagerConfig = { enabled: true, currentPage: 1, pageSize: 10, ...options.pagerConfig }
  }
  return result
}
