import { useEffect, useState } from 'react'
import { XIconButton } from '../../components/x-button'
import { useAdminLayoutContext } from '../context'
import { AdminBreadcrumb } from '../navBars/AdminBreadcrumb'
import { AdminMenuSearch } from '../navBars/AdminMenuSearch'
import { AdminThemeSetting } from '../navBars/AdminThemeSetting'
import { AdminUserDropdown } from '../navBars/AdminUserDropdown'
import { AdminUserNews } from '../navBars/AdminUserNews'
import { HorizontalMenu } from '../navMenu/HorizontalMenu'
import { AdminLogo } from './AdminLogo'
import { AdminTransverseAside } from './AdminTransverseAside'

/**
 * 顶部导航栏。
 * 左侧按布局模式在「横向菜单 / 一级分类条 / 面包屑」之间切换；
 * 右侧是工具区与用户下拉。
 */
export function AdminHeader() {
  const { themeConfig, headerSlot, isMobile, toggleMobileMenu, updateThemeConfig, refreshCurrentView, activePath } = useAdminLayoutContext()
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', sync)
    sync()
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      return
    }
    void document.documentElement.requestFullscreen()
  }

  const isDark = themeConfig.themeStyle === 'dark'
  const toggleThemeMode = () => updateThemeConfig({ themeStyle: isDark ? 'light' : 'dark' })

  const showHeaderLogo = isMobile
    ? themeConfig.isShowLogo
    : themeConfig.isShowLogo && ['classic', 'transverse'].includes(themeConfig.layout)

  const showHorizontalMenu = !isMobile && (themeConfig.layout === 'transverse' || (themeConfig.layout === 'classic' && Boolean(themeConfig.isClassicSplitMenu)))
  const showClassicTopMenu = !isMobile && themeConfig.layout === 'classic' && !themeConfig.isClassicSplitMenu

  return (
    <header className="admin-layout-header">
      <div className="admin-layout-header__left">
        {isMobile && <XIconButton name="ep:operation" title="菜单" onClick={toggleMobileMenu} />}
        {showHeaderLogo && <AdminLogo variant="header" />}
        {showHorizontalMenu ? (
          <HorizontalMenu />
        ) : showClassicTopMenu ? (
          <AdminTransverseAside />
        ) : themeConfig.isBreadcrumb ? (
          <AdminBreadcrumb />
        ) : (
          <div className="admin-layout-header__menu" />
        )}
      </div>
      <div className="admin-layout-header__right">
        <div className="tools">
          {headerSlot}
          {!isMobile && <XIconButton name="ep:refresh" title="刷新" onClick={() => refreshCurrentView(activePath)} />}
          {!isMobile && (
            <XIconButton
              name={isFullscreen ? 'ep:crop' : 'ep:full-screen'}
              title={isFullscreen ? '退出全屏' : '全屏'}
              onClick={toggleFullscreen}
            />
          )}
          <XIconButton name={isDark ? 'ep:sunny' : 'ep:moon-night'} title={isDark ? '切换浅色主题' : '切换深色主题'} onClick={toggleThemeMode} />
          {!isMobile && themeConfig.showSearch && <AdminMenuSearch />}
          {!isMobile && themeConfig.showUserNews && <AdminUserNews />}
          {!isMobile && themeConfig.showSettings && <AdminThemeSetting />}
        </div>
        <AdminUserDropdown />
      </div>
    </header>
  )
}

export default AdminHeader
