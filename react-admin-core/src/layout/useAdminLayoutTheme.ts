import { useSyncExternalStore } from 'react'
import {
  getAdminLayoutThemeConfig,
  getAdminLayoutThemeSnapshot,
  initAdminLayoutTheme,
  resetAdminLayoutTheme,
  setAdminLayoutTheme,
  subscribeAdminLayoutTheme,
} from './themeConfig'
import type { AdminLayoutThemeType } from './types'

/** 订阅主题快照（React 版替代 Vue 的 readonly ref）。 */
export const useAdminLayoutThemeState = () => useSyncExternalStore(subscribeAdminLayoutTheme, getAdminLayoutThemeSnapshot, getAdminLayoutThemeSnapshot)

/**
 * 主题读写入口，与 Vue 版 useAdminLayoutTheme 的方法名一致：
 * themeConfig / getThemeConfig / initTheme / setTheme / resetTheme。
 */
export const useAdminLayoutTheme = () => {
  const themeConfig = useAdminLayoutThemeState()

  return {
    themeConfig,
    getThemeConfig: getAdminLayoutThemeConfig,
    initTheme: initAdminLayoutTheme,
    setTheme: (patch: Partial<AdminLayoutThemeType>) => setAdminLayoutTheme(patch),
    resetTheme: resetAdminLayoutTheme,
  }
}
