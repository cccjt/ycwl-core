import type { CSSProperties, ReactNode } from 'react'
import type { AdminRouteMeta } from '../utils/permission'

/** 布局菜单项；meta 与 Vue 版保持同一字段集。 */
export interface AdminLayoutMenuItem {
  path: string
  name?: string | number | symbol
  children?: AdminLayoutMenuItem[]
  meta?: AdminRouteMeta
  /** 支持直接把 react-router 的 handle 当作 meta 传入 */
  handle?: AdminRouteMeta
  [key: string]: unknown
}

/** 面包屑项 */
export interface AdminBreadcrumbItem {
  path: string
  title: string
  icon?: string
}

/** 标签导航项 */
export interface AdminLayoutTagItem {
  name?: string | number | symbol
  path: string
  fullPath?: string
  query?: Record<string, unknown>
  params?: Record<string, unknown>
  meta?: Record<string, unknown>
  cacheKey?: string
  keepAliveName?: string
}

/** 用户信息 */
export interface AdminLayoutUserInfo {
  username?: string
  realName?: string
  roleTitle?: string
  [key: string]: unknown
}

export interface UserDropdownItem {
  label: string
  divided?: boolean
  onClick: () => void
}

/** 布局主题配置，字段与 Vue 版逐一对应。 */
export interface AdminLayoutThemeType {
  layout: 'defaults' | 'classic' | 'transverse' | 'columns'
  isCollapse?: boolean
  isUniqueOpened?: boolean
  isFixedHeader?: boolean
  isFooter?: boolean
  isShowLogo?: boolean
  showLogo?: boolean
  isBreadcrumb?: boolean
  isBreadcrumbIcon?: boolean
  isGrayscale?: boolean
  isInvert?: boolean
  isDrawer?: boolean
  showSearch?: boolean
  showUserNews?: boolean
  showSettings?: boolean
  themeStyle?: 'light' | 'dark' | 'gray' | 'weak' | string
  tagsStyle?: 'hidden' | 'tags-style-one' | 'tags-style-four' | 'tags-style-five'
  animation?: 'slide-left' | 'opacitys' | 'slide-right' | 'slide-up'
  columnsAsideStyle?: 'columns-round' | 'columns-card'
  columnsAsideLayout?: 'columns-horizontal' | 'columns-vertical'
  isClassicSplitMenu?: boolean
  appName?: string
  appLogo?: string
  primaryColor?: string
  menuBgColor?: string
  version?: string
}

export type AdminLayoutType = AdminLayoutThemeType['layout']
export type AdminLayoutBrandThemeType = Pick<AdminLayoutThemeType, 'appName' | 'appLogo' | 'primaryColor' | 'menuBgColor'>

/** 布局上下文：React 版是快照值 + 稳定函数，不再使用 ComputedRef。 */
export interface AdminLayoutContext {
  themeConfig: Required<AdminLayoutThemeType>
  /** 头部工具区插槽内容 */
  headerSlot?: ReactNode
  /** 自定义品牌区；提供后替代内置 logo + 标题 */
  renderLogo?: () => ReactNode
  isMobile: boolean
  mobileMenuVisible: boolean
  menus: AdminLayoutMenuItem[]
  rootMenus: AdminLayoutMenuItem[]
  asideMenus: AdminLayoutMenuItem[]
  userInfo: AdminLayoutUserInfo
  keepAliveList: string[]
  refreshViewKey: number
  breadcrumbItems: AdminBreadcrumbItem[]
  activePath: string
  currentTopMenuPath: string
  currentTopMenuTitle: string
  headMenuNoShow: boolean
  /** 路由跳转；由 AdminLayout 注入，避免子组件重复依赖 react-router */
  navigate: (path: string) => void
  handleMenuSelect: (path: string) => void
  handleRootMenuSelect: (path: string) => void
  handleCollapseChange: (collapse: boolean) => void
  toggleMobileMenu: () => void
  closeMobileMenu: () => void
  updateThemeConfig: (patch: Partial<AdminLayoutThemeType>) => void
  resetThemeConfig: () => void
  isShowTagNav: boolean
  tagNavList: AdminLayoutTagItem[]
  updateTagNavList: (list: AdminLayoutTagItem[]) => void
  refreshCurrentView: (path: string) => void
  closeTag: (path: string) => void
  userOptions: UserDropdownItem[]
}

export interface AdminLayoutProps {
  /** 主题配置；appName/appLogo/primaryColor/menuBgColor 优先级高于本地缓存 */
  themeConfig?: Partial<AdminLayoutThemeType>
  /** 菜单数据；与 vue-router 路由或后端菜单同构 */
  menus?: AdminLayoutMenuItem[]
  userInfo?: AdminLayoutUserInfo
  /** 用户下拉菜单项 */
  userOptions?: UserDropdownItem[]
  /** 主题变化回调 */
  onThemeConfigChange?: (themeConfig: Required<AdminLayoutThemeType>, patch: Partial<AdminLayoutThemeType>) => void
  onLogout?: () => void
  onEditUser?: () => void
  /** 头部工具区，等价 Vue 的 tools 插槽 */
  headerSlot?: ReactNode
  /** 品牌区自定义渲染，等价 logo 插槽 */
  renderLogo?: () => ReactNode
  /** 内容区；不传时渲染 <Outlet /> */
  children?: ReactNode
  className?: string
  style?: CSSProperties
}
