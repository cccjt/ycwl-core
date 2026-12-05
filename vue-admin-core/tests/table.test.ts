import { describe, expect, it, vi } from 'vitest'
import { createTableOptions } from '../packages/admin-core/components/x-table/options'
import { YcAdminCoreResolver } from '../packages/admin-core/resolver'

describe('统一表格与组件入口', () => {
  it('不会抢占业务 X 前缀组件，布局也使用同一个解析器', () => {
    const resolve = YcAdminCoreResolver()
    expect(resolve('XCustomerCard')).toBeUndefined()
    expect(resolve('XButton')).toMatchObject({ from: '@ycwlsoft/admin-core', sideEffects: '@ycwlsoft/admin-core/style.css' })
    expect(resolve('AdminLayout')).toMatchObject({ name: 'AdminLayout' })
  })

  it('渲染配置不修改调用方列，不累积操作列', () => {
    const columns = Object.freeze([Object.freeze({ field: 'name' })])
    const options = { columns: columns as unknown as { field: string }[] }
    const first = createTableOptions(options, ['name', 'action_options'])
    const second = createTableOptions(options, ['name', 'action_options'])
    expect(columns).toEqual([{ field: 'name' }])
    expect(first.columns).toEqual(second.columns)
    expect(first.columns).toHaveLength(2)
    expect(first.columns?.[0].slots).toEqual({ default: 'name' })
  })

  it('查询保留筛选条件，分页优先于筛选，结果只接受标准协议', async () => {
    const page = { list: [], total: 0, page: 2, pageSize: 20 }
    const getPageApi = vi.fn().mockResolvedValue(page)
    const options = createTableOptions({ columns: [], getPageApi, params: { tenant: 'a', page: 999 } }, [], { keyword: 'x' })
    const query = options.proxyConfig?.ajax?.query
    expect(typeof query).toBe('function')
    const result = await query!({ page: { currentPage: 2, pageSize: 20 }, form: { enabled: false } } as never)
    expect(getPageApi).toHaveBeenCalledWith({ tenant: 'a', keyword: 'x', enabled: false, page: 2, size: 20 })
    expect(result).toBe(page)
    expect(options.proxyConfig?.response).toMatchObject({ result: 'list', total: 'total', message: 'msg' })
    getPageApi.mockResolvedValue({ records: [], total: 0 })
    await expect(query!({ page: { currentPage: 1, pageSize: 10 }, form: {} } as never)).rejects.toThrow('分页响应')
  })
})
