import { Drawer } from 'antd'
import { useAdminLayoutContext } from '../context'
import { AdminLogo } from './AdminLogo'
import { VerticalMenu } from '../navMenu/VerticalMenu'

/** 移动端菜单抽屉：左滑出，宽度 160～220px 自适应。 */
export function AdminMobileMenuDrawer() {
  const { isMobile, mobileMenuVisible, closeMobileMenu, themeConfig } = useAdminLayoutContext()

  if (!isMobile) return null

  return (
    <Drawer
      open={mobileMenuVisible}
      onClose={closeMobileMenu}
      placement="left"
      width="clamp(160px, 50vw, 220px)"
      closable={false}
      className="admin-layout-mobile-drawer"
      styles={{ body: { padding: 0, background: 'var(--admin-layout-bg-menuBar, #001529)', color: 'var(--admin-layout-bg-menuBarColor, #fff)' } }}
    >
      <div className="admin-layout-mobile-drawer__content">
        {themeConfig.isShowLogo && (
          <div className="admin-layout-mobile-drawer__logo">
            <AdminLogo />
          </div>
        )}
        <div className="admin-layout-mobile-drawer__menu-scrollbar">
          <VerticalMenu />
        </div>
      </div>
    </Drawer>
  )
}

export default AdminMobileMenuDrawer
