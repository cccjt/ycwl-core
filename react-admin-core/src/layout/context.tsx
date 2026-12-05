import { createContext, useContext } from 'react'
import type { AdminLayoutContext, AdminLayoutThemeType } from './types'

export const DEFAULT_THEME_CONFIG: Required<AdminLayoutThemeType> = {
  layout: 'defaults',
  isCollapse: false,
  isUniqueOpened: true,
  isFixedHeader: true,
  isFooter: false,
  isShowLogo: true,
  showLogo: true,
  isBreadcrumb: true,
  isBreadcrumbIcon: false,
  isGrayscale: false,
  isInvert: false,
  isDrawer: false,
  showSearch: false,
  showUserNews: false,
  showSettings: true,
  themeStyle: 'light',
  tagsStyle: 'hidden',
  animation: 'opacitys',
  columnsAsideStyle: 'columns-card',
  columnsAsideLayout: 'columns-horizontal',
  isClassicSplitMenu: false,
  appName: '后台管理系统',
  appLogo: '',
  primaryColor: '#409EFF',
  menuBgColor: '#001529',
  version: '1.0.0',
}

const AdminLayoutContextValue = createContext<AdminLayoutContext | null>(null)

export const AdminLayoutProvider = AdminLayoutContextValue.Provider

/** 读取布局上下文；必须在 AdminLayout 子树中使用。 */
export const useAdminLayoutContext = (): AdminLayoutContext => {
  const context = useContext(AdminLayoutContextValue)
  if (!context) {
    throw new Error('AdminLayout context is not provided')
  }
  return context
}

/** 尝试读取上下文：供在 AdminLayout 内外都能工作的通用组件使用。 */
export const useOptionalAdminLayoutContext = (): AdminLayoutContext | null => useContext(AdminLayoutContextValue)
