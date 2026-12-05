import { Table } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { ReactElement, Ref } from 'react'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { resolveXTableConfig } from '../../config/table-config'
import { assertPageResult } from '../../utils/framework'
import { buildTableQuery } from './options'
import { getTableRenderer } from './renderers'
import type { Recordable, XTableColumn, XTableOptionsType, XTableProps, XTableRef } from './types'

/** 单元格取值：对象与数组做安全转换，避免 React 直接渲染对象报错。 */
const cellValueToText = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  if (Array.isArray(value)) return value.map((item) => cellValueToText(item)).join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

function XTableInner<TRow extends Recordable = Recordable, TQuery extends object = Recordable>(
  props: XTableProps<TRow, TQuery>,
  ref: Ref<XTableRef>,
) {
  const { options, optionsWidth, className = '', style } = props
  const config = resolveXTableConfig(options?.config)
  const rowKey = options?.rowKey || config.rowKey
  const resolvedPageSize = options?.pagerConfig?.pageSize ?? config.pageSize

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(resolvedPageSize)
  const [localParams, setLocalParams] = useState<Recordable>({})
  const [data, setData] = useState<TRow[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  // 最新状态快照：reload/setParams 在事件回调里执行，不能依赖闭包里的旧值。
  const stateRef = useRef({ page, pageSize, localParams, options })
  useEffect(() => {
    stateRef.current = { page, pageSize, localParams, options }
  })

  const fetchData = useCallback(async (targetPage?: number, targetSize?: number) => {
    const { page: currentPage, pageSize: currentSize, localParams: currentLocal, options: currentOptions } = stateRef.current
    const getPageApi = currentOptions?.getPageApi
    if (!getPageApi) return
    const nextPage = targetPage ?? currentPage
    const nextSize = targetSize ?? currentSize
    setLoading(true)
    try {
      const result = assertPageResult(await getPageApi(buildTableQuery(currentLocal, currentOptions?.params, nextPage, nextSize)))
      setData(result.list as TRow[])
      setTotal(result.total)
      setPage(result.page)
      setPageSize(result.pageSize)
      // 同步快照，保证连续调用 reload 时页码正确。
      stateRef.current.page = result.page
      stateRef.current.pageSize = result.pageSize
    } finally {
      setLoading(false)
    }
  }, [stateRef])

  // 首次挂载自动加载第一页，等价 Vue 版 proxyConfig.autoLoad。
  useEffect(() => {
    void fetchData(1, resolvedPageSize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const reload = async (resetCurrentPage = false) => {
    await fetchData(resetCurrentPage ? 1 : undefined, undefined)
  }

  const setParams = (params: Recordable) => {
    // 替换而不是合并：清除筛选后不能残留旧条件。
    stateRef.current.localParams = { ...params }
    setLocalParams({ ...params })
  }

  const getSearchData = (): Recordable => ({
    ...stateRef.current.localParams,
    ...(stateRef.current.options?.params || {}),
  })

  useImperativeHandle(ref, () => ({
    reload,
    setParams,
    getSearchData,
    getData: () => data as Recordable[],
  }))

  /** 列配置 → antd columns；保留多级表头与固定列。 */
  const antdColumns = useMemo<ColumnsType<TRow>>(() => {
    const onCellChange = options?.onCellChange
    const actionRender = options?.actionRender
    const source = [...(options?.columns || [])]

    // 有 actionRender 且列里没有 action_options 时补一列，避免重复追加。
    if (actionRender && !source.some((column) => column.field === 'action_options')) {
      source.push({
        field: 'action_options',
        title: options?.actionTitle || '操作',
        fixed: 'right',
        width: optionsWidth || options?.optionsWidth || 120,
      })
    }

    const toColumns = (columns: XTableColumn<TRow>[]): ColumnsType<TRow> =>
      columns.map((column) => {
        const base = {
          key: column.field,
          dataIndex: column.field,
          title: column.title,
          width: column.width,
          align: column.align,
          fixed: column.fixed,
        } as Record<string, unknown>

        if (column.children?.length) {
          delete base.dataIndex
          base.children = toColumns(column.children)
          return base as ColumnsType<TRow>[number]
        }

        base.render = (value: unknown, row: TRow, index: number) => {
          if (column.field === 'action_options') {
            return actionRender?.(row, index) ?? null
          }
          if (column.render) {
            return column.render({ row, column, index, value, onCellChange })
          }
          const renderer = getTableRenderer(column.renderer)
          if (renderer) {
            return renderer({ row, column, index, value, onCellChange })
          }
          return cellValueToText(value)
        }

        if (column.sortable) {
          base.sorter = (a: TRow, b: TRow) => {
            const left = cellValueToText((a as Recordable)[column.field])
            const right = cellValueToText((b as Recordable)[column.field])
            return left.localeCompare(right, 'zh-CN', { numeric: true })
          }
        }

        return base as ColumnsType<TRow>[number]
      })

    return toColumns(source)
  }, [options, optionsWidth])

  const pagination = useMemo(() => {
    if (options?.showPager === false || !options?.getPageApi) return false as const
    return {
      current: page,
      pageSize,
      total,
      showSizeChanger: true,
      pageSizeOptions: (options?.pagerConfig?.pageSizes || config.pageSizes).map(String),
      showTotal: options?.pagerConfig?.showTotal === false ? undefined : (value: number) => `共 ${value} 条`,
      onChange: (nextPage: number, nextSize: number) => {
        void fetchData(nextPage, nextSize)
      },
    }
  }, [page, pageSize, total, options, config.pageSizes, fetchData])

  const scroll = useMemo(
    () => ({
      x: config.scrollX ? ('max-content' as const) : undefined,
      y: typeof options?.height === 'number' ? options.height : undefined,
    }),
    [config.scrollX, options],
  )

  return (
    <div className={`x-table${className ? ` ${className}` : ''}`} style={style}>
      <Table<TRow>
        columns={antdColumns}
        dataSource={data}
        rowKey={(row) => String((row as Recordable)[rowKey] ?? '')}
        loading={loading}
        size={config.size}
        bordered={options?.border ?? config.border}
        pagination={pagination}
        scroll={scroll}
        locale={{ emptyText: options?.emptyText ?? config.emptyText }}
        rowClassName={(_row, index) => (options?.stripe ?? config.stripe ? (index % 2 === 1 ? 'x-table__row--stripe' : '') : '')}
        rowSelection={
          options?.rowSelection
            ? {
                type: options.rowSelection.type || 'checkbox',
                selectedRowKeys: options.rowSelection.selectedRowKeys,
                onChange: (keys, rows) => options.rowSelection?.onChange?.(keys as (string | number)[], rows as TRow[]),
              }
            : undefined
        }
        onRow={(row, index) => ({
          onClick: () => options?.onRowClick?.(row, index ?? 0),
        })}
      />
    </div>
  )
}

/** 保留泛型签名的 forwardRef 包装：ref 与组件 props 一起透传。 */
export type XTableComponent = <TRow extends Recordable = Recordable, TQuery extends object = Recordable>(
  props: XTableProps<TRow, TQuery> & { ref?: Ref<XTableRef> },
) => ReactElement

/**
 * 标准表格：分页查询 + 列渲染器 + 操作列。
 * 通过 ref 暴露 reload / setParams / getSearchData，与 Vue 版调用方式保持一致。
 */
export const XTable = forwardRef(XTableInner) as unknown as XTableComponent

export type { XTableProps, XTableOptionsType, XTableColumn, XTableRef }
export default XTable
