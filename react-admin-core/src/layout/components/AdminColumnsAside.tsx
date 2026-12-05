import { Tooltip } from 'antd'
import { XIcon } from '../../components/x-icon'
import { useAdminLayoutContext } from '../context'
import { getMenuMeta } from '../menu'

/**
 * columns 布局最左侧的图标栏：一级菜单竖排，悬浮显示标题。
 * 与 Vue 版 columnsAside 的 80px 宽、64px 高度保持一致。
 */
export function AdminColumnsAside() {
  const { rootMenus, currentTopMenuPath, handleRootMenuSelect, themeConfig, isMobile } = useAdminLayoutContext()
  const asideWidth = isMobile ? 0 : 80

  return (
    <aside
      className={`admin-layout-columns-aside is-${themeConfig.columnsAsideStyle} is-${themeConfig.columnsAsideLayout}`}
      style={{ width: asideWidth }}
    >
      {rootMenus.map((item) => {
        const meta = getMenuMeta(item)
        const title = String(meta?.title || item.path)
        return (
          <Tooltip key={item.path} title={title} placement="right" color="#303030">
            <div
              className={`admin-layout-columns-aside__item${currentTopMenuPath === item.path ? ' is-active' : ''}`}
              onClick={() => handleRootMenuSelect(item.path)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter') handleRootMenuSelect(item.path)
              }}
            >
              <div className="admin-layout-columns-aside__inner">
                {meta?.icon && <XIcon name={String(meta.icon)} className="admin-layout-columns-aside__icon" size={16} />}
                <span className="admin-layout-columns-aside__text">{title}</span>
              </div>
            </div>
          </Tooltip>
        )
      })}
    </aside>
  )
}

export default AdminColumnsAside
