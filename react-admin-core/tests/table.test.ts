import { describe, expect, it, vi } from 'vitest'
import { buildTableQuery, createTableOptions } from '../src/components/x-table/options'
import { getMenuTargetPath, getVisibleMenus, buildBreadcrumbByPath } from '../src/layout/menu'

describe('统一表格契约', () => {
  it('渲染配置不修改调用方列，不累积操作列', () => {
    const columns = Object.freeze([Object.freeze({ field: 'name', title: '名称' })])
    const options = { columns: columns as unknown as { field: string; title: string }[] }
    const first = createTableOptions(options, ['name', 'action_options'])
    const second = createTableOptions(options, ['name', 'action_options'])
    expect(columns).toEqual([{ field: 'name', title: '名称' }])
    expect(first.columns).toEqual(second.columns)
    expect(first.columns).toHaveLength(2)
    expect(first.columns?.[0].slots).toEqual({ default: 'name' })
    expect(first.columns?.[1]).toMatchObject({ field: 'action_options', title: '操作' })
  })

  it('查询保留筛选条件，分页优先于筛选，结果只接受标准协议', async () => {
    const page = { list: [], total: 0, page: 2, pageSize: 20 }
    const getPageApi = vi.fn().mockResolvedValue(page)
    const options = createTableOptions({ columns: [], getPageApi, params: { tenant: 'a', page: 999 } }, [], { keyword: 'x' })
    const query = options.proxyConfig?.ajax?.query
    expect(typeof query).toBe('function')
    const result = await query!({ page: { currentPage: 2, pageSize: 20 }, form: { enabled: false } })
    expect(getPageApi).toHaveBeenCalledWith({ tenant: 'a', keyword: 'x', enabled: false, page: 2, size: 20 })
    expect(result).toBe(page)
    expect(options.proxyConfig?.response).toMatchObject({ result: 'list', total: 'total', message: 'msg' })
    getPageApi.mockResolvedValue({ records: [], total: 0 })
    await expect(query!({ page: { currentPage: 1, pageSize: 10 }, form: {} })).rejects.toThrow('分页响应')
  })

  it('buildTableQuery 的优先级：动态条件 → 固定条件 → 分页', () => {
    expect(buildTableQuery({ keyword: 'x', page: 99 }, { tenant: 'a', size: 99 }, 2, 20)).toEqual({
      keyword: 'x',
      tenant: 'a',
      page: 2,
      size: 20,
    })
  })
})

describe('布局菜单契约', () => {
  const menus = [
    {
      path: '/system',
      meta: { title: '系统管理', icon: 'ep:setting' },
      children: [
        { path: 'user', meta: { title: '用户管理' } },
        { path: 'role', meta: { title: '角色管理' } },
      ],
    },
    { path: '/dashboard', meta: { title: '仪表盘' } },
    { path: '/hidden', meta: { title: '隐藏', hidden: true } },
  ]

  it('隐藏项被过滤，单子项菜单直接指向子路径', () => {
    expect(getVisibleMenus(menus).map((item) => item.path)).toEqual(['/system', '/dashboard'])
    expect(getMenuTargetPath(menus[1])).toBe('/dashboard')
  })

  it('面包屑按路径匹配菜单层级', () => {
    expect(buildBreadcrumbByPath('/system/user', menus).map((item) => item.title)).toEqual(['系统管理', '用户管理'])
  })
})
