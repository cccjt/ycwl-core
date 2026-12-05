import { inject, provide, type InjectionKey } from 'vue'
import type { AdminLayoutContext, AdminLayoutThemeType } from './types'

const DEFAULT_THEME_CONFIG: Required<AdminLayoutThemeType> = {
  layout: 'defaults',
  isCollapse: false, // 是否折叠侧边栏
  isUniqueOpened: true, // 是否唯一打开
  isFixedHeader: true, // 是否固定头部
  isFooter: false, // 是否显示底部
  isShowLogo: true, // 是否显示logo
  showLogo: true, // 是否显示logo
  isBreadcrumb: true, // 是否显示面包屑
  isBreadcrumbIcon: false, // 是否显示面包屑图标
  isGrayscale: false, // 是否灰度模式
  isInvert: false, // 是否反向模式
  isDrawer: false, // 是否显示抽屉
  showSearch: false, // 是否显示搜索
  showUserNews: false, // 是否显示用户消息
  showSettings: true, // 是否显示设置
  themeStyle: 'light', // 主题风格
  tagsStyle: 'hidden', // 标签样式
  animation: 'opacitys', // 动画效果
  columnsAsideStyle: 'columns-card', // 列表侧边栏样式
  columnsAsideLayout: 'columns-horizontal', // 列表侧边栏布局
  isClassicSplitMenu: false, // 是否经典分割菜单
  appName: '后台管理系统', // 应用名称
  appLogo: '', // 应用logo
  primaryColor: '#409EFF', // 主题颜色
  menuBgColor: '#001529', // 菜单背景颜色
  version: '1.0.0', // 版本号
}

export { DEFAULT_THEME_CONFIG }

export const ADMIN_LAYOUT_CONTEXT_KEY: InjectionKey<AdminLayoutContext> = Symbol('ADMIN_LAYOUT_CONTEXT_KEY')

export const provideAdminLayoutContext = (payload: AdminLayoutContext) => {
  provide(ADMIN_LAYOUT_CONTEXT_KEY, payload)
  return payload
}

export const useAdminLayoutContext = (): AdminLayoutContext => {
  const context = inject(ADMIN_LAYOUT_CONTEXT_KEY, null)
  if (!context) {
    throw new Error('AdminLayout context is not provided')
  }
  return context
}
