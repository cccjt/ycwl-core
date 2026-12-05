import { useAdminLayoutContext } from '../context'
import { AdminLogo } from './AdminLogo'
import { VerticalMenu } from '../navMenu/VerticalMenu'

/** 侧边栏：logo + 纵向菜单；移动端宽度归零，由抽屉承载菜单。 */
export function AdminAside() {
  const { themeConfig, asideMenus, isMobile } = useAdminLayoutContext()
  const showColumnsAside = themeConfig.layout !== 'columns' || asideMenus.length > 0

  const asideWidth = isMobile
    ? 0
    : themeConfig.layout === 'columns' && (!showColumnsAside || themeConfig.isCollapse)
      ? 0
      : themeConfig.isCollapse
        ? 64
        : 206

  const showLogoInAside = themeConfig.isShowLogo && themeConfig.layout !== 'classic' && themeConfig.layout !== 'transverse'

  return (
    <aside className="admin-layout-aside" style={{ width: asideWidth }}>
      {showLogoInAside && (
        <div className="admin-layout-aside__logo">
          <AdminLogo />
        </div>
      )}
      <div className="admin-layout-aside__scrollbar">
        <VerticalMenu />
      </div>
    </aside>
  )
}

export default AdminAside
