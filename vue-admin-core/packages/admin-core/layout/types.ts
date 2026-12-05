import type { ComputedRef, Ref, Slot } from 'vue'
import type { RouteRecordNameGeneric, RouteRecordRaw, RouteComponent } from 'vue-router'

// 布局菜单项
export type AdminLayoutMenuItem = RouteRecordRaw & {
  path: string
  name?: RouteRecordNameGeneric
  component?: RouteComponent
  query?: Record<string, unknown>
  params?: Record<string, unknown>
  meta?: {
    isAffix?: boolean //是否固定在标签导航栏
    hidden?: boolean //当设置 true 的时候该路由不会再侧边栏出现 如404，login等页面(默认 false)
    title?: string //设置该路由在侧边栏和面包屑中展示的名字
    icon?: string
    keepAlive?: boolean
    activeMenu?: string //'/home'  显示高亮的路由路径
    followAuth?: string //跟随哪个路由进行权限过滤
    auth?: string | string[] //路径权限
    role?: string | string[] //角色权限
  }
  children?: AdminLayoutMenuItem[]
}

// 面包屑项
export interface AdminBreadcrumbItem {
  path: string
  title: string
  icon?: string
}

// 标签导航项
export interface AdminLayoutTagItem {
  name?: RouteRecordNameGeneric
  path: string
  fullPath?: string
  query?: Record<string, unknown>
  params?: Record<string, unknown>
  meta?: Record<string, unknown>
  cacheKey?: string
  keepAliveName?: string
}

// 用户信息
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

// 布局主题配置
export interface AdminLayoutThemeType {
  layout: 'defaults' | 'classic' | 'transverse' | 'columns'
  isCollapse?: boolean // 侧边栏是否收起
  isUniqueOpened?: boolean // 侧边栏是否唯一打开
  isFixedHeader?: boolean // 是否固定头部
  isFooter?: boolean // 是否显示底部
  isShowLogo?: boolean // 是否显示logo
  showLogo?: boolean // 是否显示logo
  isBreadcrumb?: boolean // 是否显示面包屑
  isBreadcrumbIcon?: boolean // 是否显示面包屑图标
  isGrayscale?: boolean // 是否灰度模式
  isInvert?: boolean // 是否反向模式
  isDrawer?: boolean // 是否抽屉模式
  showSearch?: boolean // 是否显示搜索
  showUserNews?: boolean // 是否显示用户消息
  showSettings?: boolean // 是否显示设置
  themeStyle?: 'light' | 'dark' | 'gray' | 'weak' | string
  tagsStyle?: 'hidden' | 'tags-style-one' | 'tags-style-four' | 'tags-style-five' // 标签样式
  animation?: 'slide-left' | 'opacitys' | 'slide-right' | 'slide-up' // 动画效果
  columnsAsideStyle?: 'columns-round' | 'columns-card' // 菜单高亮样式
  columnsAsideLayout?: 'columns-horizontal' | 'columns-vertical' // 列表侧边栏布局
  isClassicSplitMenu?: boolean // 是否经典模式分割菜单
  appName?: string // 应用名称
  appLogo?: string // 应用logo
  primaryColor?: string // 主题颜色
  menuBgColor?: string // 菜单背景颜色
  version?: string // 版本号
}

export type AdminLayoutType = AdminLayoutThemeType['layout']
export type AdminLayoutBrandThemeType = Pick<AdminLayoutThemeType, 'appName' | 'appLogo' | 'primaryColor' | 'menuBgColor'>

// 布局组件 Props
export interface AdminLayoutProps {
  themeConfig?: Partial<AdminLayoutThemeType>
  menus?: AdminLayoutMenuItem[]
  userInfo?: AdminLayoutUserInfo
  style?: string
  onThemeConfigChange?: (themeConfig: Required<AdminLayoutThemeType>, patch: Partial<AdminLayoutThemeType>) => void
  userOptions?: UserDropdownItem[]
  onLogout?: () => void
  onEditUser?: () => void
}

// 布局上下文 (inject 给子组件使用)
export interface AdminLayoutContext {
  themeConfig: ComputedRef<Required<AdminLayoutThemeType>>
  headerSlot?: Slot
  isMobile: ComputedRef<boolean>
  mobileMenuVisible: Ref<boolean>
  menus: ComputedRef<AdminLayoutMenuItem[]>
  rootMenus: ComputedRef<AdminLayoutMenuItem[]>
  asideMenus: ComputedRef<AdminLayoutMenuItem[]>
  userInfo: ComputedRef<AdminLayoutUserInfo>
  keepAliveList: ComputedRef<string[]>
  refreshViewKey: ComputedRef<number>
  breadcrumbItems: ComputedRef<AdminBreadcrumbItem[]>
  activePath: ComputedRef<string>
  currentTopMenuPath: ComputedRef<string>
  currentTopMenuTitle: ComputedRef<string>
  headMenuNoShow: Ref<boolean>
  handleMenuSelect: (path: string) => void
  handleRootMenuSelect: (path: string) => void
  handleCollapseChange: (collapse: boolean) => void
  toggleMobileMenu: () => void
  closeMobileMenu: () => void
  updateThemeConfig: (patch: Partial<AdminLayoutThemeType>) => void
  resetThemeConfig: () => void
  isShowTagNav: ComputedRef<boolean>
  tagNavList: ComputedRef<AdminLayoutTagItem[]>
  updateTagNavList: (list: AdminLayoutTagItem[]) => void
  refreshCurrentView: (path: string) => void
  closeTag: (path: string) => void
  userOptions: ComputedRef<UserDropdownItem[]>
}
