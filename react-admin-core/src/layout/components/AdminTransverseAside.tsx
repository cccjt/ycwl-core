import { useAdminLayoutContext } from '../context'
import { getMenuMeta } from '../menu'

/**
 * classic 布局顶部的分类条（一级菜单横排）。
 * 仅在 isClassicSplitMenu 为 false 时使用，对应 Vue 版 transverseAside。
 */
export function AdminTransverseAside() {
  const { rootMenus, currentTopMenuPath, handleRootMenuSelect } = useAdminLayoutContext()

  return (
    <div className="admin-layout-transverse-aside">
      <div className="admin-layout-transverse-aside__scrollbar">
        <div className="admin-layout-transverse-aside__list">
          {rootMenus.map((item) => {
            const title = String(getMenuMeta(item)?.title || item.name || item.path)
            return (
              <div
                key={item.path}
                className={`admin-layout-transverse-aside__item${currentTopMenuPath === item.path ? ' is-active' : ''}`}
                onClick={() => handleRootMenuSelect(item.path)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') handleRootMenuSelect(item.path)
                }}
              >
                {title}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default AdminTransverseAside
