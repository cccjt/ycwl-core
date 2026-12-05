import { defineStore } from 'pinia'
import { useAdminLayoutTheme } from '@ycwlsoft/admin-core/layout'
import type { AdminLayoutThemeType } from '@ycwlsoft/admin-core/layout'

/** 默认主题：新项目接入时替换为自身品牌色与名称 */
export const DEFAULT_THEME: AdminLayoutThemeType = {
  layout: 'defaults',
  themeStyle: 'light',
  isFixedHeader: true,
  isFooter: false,
  isShowLogo: true,
  isBreadcrumb: true,
  isBreadcrumbIcon: false,
  showSearch: true,
  showSettings: true,
  tagsStyle: 'tags-style-five',
  appName: 'YCWL Admin',
  primaryColor: '#247565',
  menuBgColor: '#183c37',
  version: '0.1.0',
}

interface AppState {
  theme: AdminLayoutThemeType
}

export const useAppStore = defineStore('app', {
  state: (): AppState => ({
    theme: { ...DEFAULT_THEME },
  }),
  actions: {
    /** 合并主题补丁，并同步到布局主题控制器 */
    setTheme(patch: Partial<AdminLayoutThemeType>) {
      this.theme = { ...this.theme, ...patch }
      useAdminLayoutTheme().setTheme(this.theme)
    },
    /** 恢复默认主题 */
    resetTheme() {
      this.theme = { ...DEFAULT_THEME }
      useAdminLayoutTheme().setTheme(this.theme)
    },
  },
})
