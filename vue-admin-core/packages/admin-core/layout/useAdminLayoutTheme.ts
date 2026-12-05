import {
  readonlyAdminLayoutThemeState,
  getAdminLayoutThemeConfig,
  initAdminLayoutTheme,
  resetAdminLayoutTheme,
  setAdminLayoutTheme,
} from './themeConfig'

// 供业务侧在任意组件中直接读取和修改 admin layout 主题。
export const useAdminLayoutTheme = () => {
  return {
    themeConfig: readonlyAdminLayoutThemeState,
    getThemeConfig: getAdminLayoutThemeConfig,
    initTheme: initAdminLayoutTheme,
    setTheme: setAdminLayoutTheme,
    resetTheme: resetAdminLayoutTheme,
  }
}
