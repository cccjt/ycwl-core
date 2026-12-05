// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { XButton } from '../src/components/x-button'
import { XForm } from '../src/components/x-form'
import { XTable } from '../src/components/x-table'
import { AdminLayout } from '../src/layout'
import type { AdminLayoutThemeType } from '../src/layout'

// React 19 要求显式声明测试环境，否则 act 会告警。
;(globalThis as unknown as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true

function render(ui: React.ReactNode) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  act(() => {
    root.render(ui)
  })
  return {
    container,
    unmount: () => {
      act(() => root.unmount())
      container.remove()
    },
  }
}

const flush = async () => {
  await act(async () => {
    await Promise.resolve()
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

const page = { list: [{ id: '1', name: '张三', status: '启用' }], total: 1, page: 1, pageSize: 10 }

describe('组件可在浏览器环境渲染', () => {
  it('XButton 渲染文字与前置图标', () => {
    const { container, unmount } = render(<XButton title="新增" type="primary" preIcon="ep:plus" />)
    expect(container.querySelector('.x-button')).toBeTruthy()
    expect(container.textContent).toContain('新增')
    unmount()
  })

  it('XTable 按标准分页协议加载并渲染单元格与操作列', async () => {
    const getPageApi = vi.fn().mockResolvedValue(page)
    const { container, unmount } = render(
      <XTable
        options={{
          columns: [
            { field: 'name', title: '姓名' },
            { field: 'status', title: '状态' },
          ],
          getPageApi,
          actionRender: () => <span>编辑</span>,
        }}
      />,
    )
    await flush()
    expect(getPageApi).toHaveBeenCalledWith({ page: 1, size: 10 })
    expect(container.querySelector('.x-table')).toBeTruthy()
    expect(container.textContent).toContain('张三')
    expect(container.textContent).toContain('编辑')
    unmount()
  })

  it('XForm 渲染 schema 字段并回填初始值', async () => {
    const { container, unmount } = render(
      <XForm
        schema={[
          { field: 'name', label: '姓名', component: 'Input', value: '李四' },
          { field: 'enabled', label: '启用', component: 'Switch' },
        ]}
        model={{}}
      />,
    )
    await flush()
    expect(container.querySelector('.x-form')).toBeTruthy()
    const input = container.querySelector('input') as HTMLInputElement
    expect(input.value).toBe('李四')
    unmount()
  })

  it('AdminLayout 渲染默认布局并生成菜单与标签', async () => {
    const themeConfig: Partial<AdminLayoutThemeType> = { layout: 'defaults', tagsStyle: 'tags-style-one' }
    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AdminLayout
          themeConfig={themeConfig}
          menus={[{ path: '/dashboard', meta: { title: '仪表盘' } }]}
          userInfo={{ realName: '测试员' }}
          router={{ pathname: '/dashboard', fullPath: '/dashboard', navigate: () => {}, matches: [] }}
        >
          <div>页面内容</div>
        </AdminLayout>
      </MemoryRouter>,
    )
    await flush()
    expect(container.querySelector('.admin-layout--defaults')).toBeTruthy()
    expect(container.textContent).toContain('仪表盘')
    expect(container.textContent).toContain('页面内容')
    unmount()
  })
})
