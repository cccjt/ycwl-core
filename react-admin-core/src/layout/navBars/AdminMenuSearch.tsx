import { Button, Input, Modal } from 'antd'
import { useMemo, useState } from 'react'
import { XIcon } from '../../components/x-icon'
import { useAdminLayoutContext } from '../context'
import { flattenMenus } from '../menu'

/** 全局菜单搜索：按标题模糊过滤，点击直达。 */
export function AdminMenuSearch() {
  const { menus, navigate } = useAdminLayoutContext()
  const [open, setOpen] = useState(false)
  const [keyword, setKeyword] = useState('')

  const allMenus = useMemo(() => flattenMenus(menus), [menus])
  const filtered = useMemo(() => (keyword ? allMenus.filter((item) => item.title.includes(keyword)) : allMenus), [allMenus, keyword])

  return (
    <div className="admin-layout-search">
      <Button type="text" shape="circle" onClick={() => setOpen(true)} aria-label="菜单搜索">
        <XIcon name="ep:search" size={18} />
      </Button>
      <Modal open={open} title="菜单搜索" width={480} footer={null} onCancel={() => setOpen(false)} destroyOnClose>
        <Input value={keyword} placeholder="请输入菜单名称" allowClear onChange={(event) => setKeyword(event.target.value)} autoFocus />
        <div className="admin-layout-search__list">
          {filtered.map((item) => (
            <div
              key={item.path}
              className="admin-layout-search__item"
              role="button"
              tabIndex={0}
              onClick={() => {
                setOpen(false)
                navigate(item.path)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  setOpen(false)
                  navigate(item.path)
                }
              }}
            >
              {item.title}
            </div>
          ))}
          {filtered.length === 0 && <div className="admin-layout-search__empty">没有匹配的菜单</div>}
        </div>
      </Modal>
    </div>
  )
}

export default AdminMenuSearch
