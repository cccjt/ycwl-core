import { readonly, shallowRef } from 'vue'
import {
  applyThemeMode,
  changePrimaryColor,
  getMenuColorCssVars,
  resolveMenuBgColorByMode,
  resolveThemeMode,
  setCssVar,
} from '../utils/themeUtil'
import type { AdminLayoutThemeType } from './types'

export const ADMIN_LAYOUT_THEME_STORAGE_KEY = 'admin-layout-config'

const ADMIN_LAYOUT_THEME_LEGACY_STORAGE_KEY = 'admin-layout-preferences'

const THEME_RUNTIME_DEFAULTS = {
  themeStyle: 'light',
  isGrayscale: false,
  isInvert: false,
  primaryColor: '#409EFF',
  menuBgColor: '#001529',
} satisfies Pick<AdminLayoutThemeType, 'themeStyle' | 'isGrayscale' | 'isInvert' | 'primaryColor' | 'menuBgColor'>

type AdminLayoutThemeController = {
  getThemeConfig: () => Required<AdminLayoutThemeType>
  updateThemeConfig: (patch: Partial<AdminLayoutThemeType>) => void
  resetThemeConfig: () => void
}

// 当前激活的 layout 实例控制器，供 layout 外部调用时桥接到真实实例。
let activeAdminLayoutThemeController: AdminLayoutThemeController | null = null

const isBrowser = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'

const getStoredThemeConfigRaw = () => {
  const current = window.localStorage.getItem(ADMIN_LAYOUT_THEME_STORAGE_KEY)
  if (current) {
    return current
  }
  const legacy = window.localStorage.getItem(ADMIN_LAYOUT_THEME_LEGACY_STORAGE_KEY)
  if (legacy) {
    window.localStorage.setItem(ADMIN_LAYOUT_THEME_STORAGE_KEY, legacy)
    window.localStorage.removeItem(ADMIN_LAYOUT_THEME_LEGACY_STORAGE_KEY)
  }
  return legacy
}

const omitUndefined = <T extends Record<string, unknown>>(value: T) => {
  const result: Record<string, unknown> = {}
  Object.entries(value).forEach(([key, item]) => {
    if (item !== undefined) {
      result[key] = item
    }
  })
  return result as Partial<T>
}

const resolveThemeConfig = (themeConfig?: Partial<AdminLayoutThemeType> | null) => ({
  ...THEME_RUNTIME_DEFAULTS,
  ...(themeConfig || {}),
})

const adminLayoutThemeState = shallowRef<Partial<AdminLayoutThemeType>>(resolveThemeConfig())

const syncAdminLayoutThemeState = (themeConfig?: Partial<AdminLayoutThemeType> | null) => {
  adminLayoutThemeState.value = resolveThemeConfig(themeConfig)
}

const clearStoredThemeConfig = () => {
  window.localStorage.removeItem(ADMIN_LAYOUT_THEME_STORAGE_KEY)
  window.localStorage.removeItem(ADMIN_LAYOUT_THEME_LEGACY_STORAGE_KEY)
}

const normalizeThemePatch = (
  patch: Partial<AdminLayoutThemeType>,
  currentThemeConfig?: Partial<AdminLayoutThemeType> | null,
): Partial<AdminLayoutThemeType> => {
  if (!('themeStyle' in patch) && !('isGrayscale' in patch) && !('isInvert' in patch)) {
    return patch
  }
  const resolvedThemeConfig = resolveThemeConfig(currentThemeConfig)
  const mode = resolveThemeMode(patch.themeStyle ?? resolvedThemeConfig.themeStyle, {
    isGrayscale: patch.isGrayscale ?? resolvedThemeConfig.isGrayscale,
    isInvert: patch.isInvert ?? resolvedThemeConfig.isInvert,
  })
  return {
    ...patch,
    themeStyle: mode,
    isGrayscale: mode === 'gray',
    isInvert: mode === 'weak',
  }
}

const applyThemeConfigToDocument = (themeConfig?: Partial<AdminLayoutThemeType> | null) => {
  if (typeof document === 'undefined') {
    return
  }

  const resolvedThemeConfig = resolveThemeConfig(themeConfig)
  const mode = resolveThemeMode(resolvedThemeConfig.themeStyle, {
    isGrayscale: resolvedThemeConfig.isGrayscale,
    isInvert: resolvedThemeConfig.isInvert,
  })

  changePrimaryColor(resolvedThemeConfig.primaryColor)

  const resolvedMenuBgColor = resolveMenuBgColorByMode(resolvedThemeConfig.menuBgColor, mode, THEME_RUNTIME_DEFAULTS.menuBgColor)
  const menuCssVars = getMenuColorCssVars(resolvedMenuBgColor, THEME_RUNTIME_DEFAULTS.menuBgColor)
  Object.entries(menuCssVars).forEach(([prop, value]) => {
    setCssVar(prop, value)
  })

  applyThemeMode(mode)
}

export const readUserThemeConfig = (): Partial<AdminLayoutThemeType> => {
  if (!isBrowser()) {
    return {}
  }
  try {
    const raw = getStoredThemeConfigRaw()
    if (!raw) {
      return {}
    }
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {}
    }
    return omitUndefined(parsed as Record<string, unknown>) as Partial<AdminLayoutThemeType>
  } catch {
    return {}
  }
}

// 项目启动时主动读取本地缓存主题；命中缓存时立即同步状态并应用到文档。
export const initAdminLayoutTheme = () => {
  const storedThemeConfig = readUserThemeConfig()
  if (!Object.keys(storedThemeConfig).length) {
    return
  }

  if (activeAdminLayoutThemeController) {
    activeAdminLayoutThemeController.updateThemeConfig(storedThemeConfig)
    return
  }

  syncAdminLayoutThemeState(storedThemeConfig)
  applyThemeConfigToDocument(storedThemeConfig)
}

export const writeUserThemeConfig = (themeConfig?: Partial<AdminLayoutThemeType> | null) => {
  if (!isBrowser()) {
    return
  }
  const payload = themeConfig ? (omitUndefined({ ...themeConfig } as Record<string, unknown>) as Partial<AdminLayoutThemeType>) : {}
  if (!Object.keys(payload).length) {
    clearStoredThemeConfig()
    return
  }
  window.localStorage.setItem(ADMIN_LAYOUT_THEME_STORAGE_KEY, JSON.stringify(payload))
  window.localStorage.removeItem(ADMIN_LAYOUT_THEME_LEGACY_STORAGE_KEY)
}

export const clearUserThemeConfig = () => {
  if (!isBrowser()) {
    return
  }
  clearStoredThemeConfig()
}

// 注册当前激活的 layout 控制器，让非 layout 组件也能复用同一套主题更新逻辑。
export const registerAdminLayoutThemeController = (controller: AdminLayoutThemeController) => {
  activeAdminLayoutThemeController = controller
  syncAdminLayoutThemeState(controller.getThemeConfig())
  return controller
}

export const unregisterAdminLayoutThemeController = (controller?: AdminLayoutThemeController | null) => {
  if (!controller || activeAdminLayoutThemeController === controller) {
    activeAdminLayoutThemeController = null
    syncAdminLayoutThemeState(readUserThemeConfig())
  }
}

// 暴露当前主题快照，供业务组件在 setup 中直接读取。
export const getAdminLayoutThemeConfig = (): Partial<AdminLayoutThemeType> => {
  if (activeAdminLayoutThemeController) {
    return activeAdminLayoutThemeController.getThemeConfig()
  }
  return resolveThemeConfig(readUserThemeConfig())
}

// 对外设置主题；layout 已挂载时走实例更新，未挂载时直接更新本地持久化和文档样式。
export const setAdminLayoutTheme = (patch: Partial<AdminLayoutThemeType>) => {
  if (activeAdminLayoutThemeController) {
    activeAdminLayoutThemeController.updateThemeConfig(patch)
    return
  }
  const currentThemeConfig = getAdminLayoutThemeConfig()
  const normalizedPatch = normalizeThemePatch(patch, currentThemeConfig)
  const nextThemeConfig = { ...currentThemeConfig, ...normalizedPatch }

  writeUserThemeConfig(nextThemeConfig)
  syncAdminLayoutThemeState(nextThemeConfig)
  applyThemeConfigToDocument(nextThemeConfig)
}

// 对外重置主题；layout 已挂载时由实例接管，未挂载时回退到默认主题状态。
export const resetAdminLayoutTheme = () => {
  if (activeAdminLayoutThemeController) {
    activeAdminLayoutThemeController.resetThemeConfig()
    return
  }

  clearUserThemeConfig()
  syncAdminLayoutThemeState(THEME_RUNTIME_DEFAULTS)
  applyThemeConfigToDocument(THEME_RUNTIME_DEFAULTS)
}

// 只读主题状态，供组合式 API 透出响应式 themeConfig。
export const readonlyAdminLayoutThemeState = readonly(adminLayoutThemeState)

// 供 layout 实例在内部状态变化时同步全局 theme 快照。
export { syncAdminLayoutThemeState }
