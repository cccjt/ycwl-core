import { useAdminLayoutContext } from '../context'

export interface AdminLogoProps {
  /** 所在位置：header 顶部栏 / aside 侧边栏 */
  variant?: 'aside' | 'header'
}

/**
 * 品牌区：logo + 应用名 + 版本号。
 * 点击回首页；折叠侧边栏时纵向排列（与 Vue 版一致的三种形态）。
 */
export function AdminLogo({ variant = 'aside' }: AdminLogoProps) {
  const { themeConfig, isMobile, navigate, renderLogo } = useAdminLayoutContext()
  const isHeaderLogo = variant === 'header'
  const isCollapseAsideLogo = variant === 'aside' && themeConfig.isCollapse
  const showTitle = Boolean(themeConfig.appName)
  const showVersion = !isMobile && Boolean(themeConfig.version)

  // 业务侧自定义品牌区时整体替换，但点击回首页的行为保持一致。
  if (renderLogo) {
    return (
      <div
        className={`admin-layout-logo${isHeaderLogo ? ' is-header' : ''}${isCollapseAsideLogo ? ' is-collapse' : ''}${isMobile ? ' is-mobile' : ''}`}
        onClick={() => navigate('/')}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter') navigate('/')
        }}
      >
        {renderLogo()}
      </div>
    )
  }

  return (
    <div
      className={`admin-layout-logo${isHeaderLogo ? ' is-header' : ''}${isCollapseAsideLogo ? ' is-collapse' : ''}${isMobile ? ' is-mobile' : ''}`}
      onClick={() => navigate('/')}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter') navigate('/')
      }}
    >
      {themeConfig.appLogo && <img src={themeConfig.appLogo} alt="logo" className="admin-layout-logo__image" />}
      {showTitle && <span className="admin-layout-logo__title">{themeConfig.appName}</span>}
      {showVersion && <span className="admin-layout-logo__version">{themeConfig.version}</span>}
    </div>
  )
}

export default AdminLogo
