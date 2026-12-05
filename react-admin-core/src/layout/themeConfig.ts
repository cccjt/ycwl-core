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

export const THEME_RUNTIME_DEFAULTS = {
  themeStyle: 'light',
  isGrayscale: false,
  isInvert: false,
  primaryColor: '#409EFF',
  menuBgColor: '#001529',
} satisfies Pick<AdminLayoutThemeType, 'themeStyle' | 'isGrayscale' | 'isInvert' | 'primaryColor' | 'menuBgColor'>

export type AdminLayoutThemeController = {
  getThemeConfig: () => Required<AdminLayoutThemeType>
  updateThemeConfig: (patch: Partial<AdminLayoutThemeType>) => void
  resetThemeConfig: () => void
}

/* ---------------------------- 外部主题 store ---------------------------- */

let themeState: Partial<AdminLayoutThemeType> = { ...THEME_RUNTIME_DEFAULTS }
const themeListeners = new Set<() => void>()

const emitThemeChange = () => {
  themeListeners.forEach((listener) => listener())
}

/** 订阅主题快照；配合 useSyncExternalStore 使用。 */
export const subscribeAdminLayoutTheme = (listener: () => void) => {
  themeListeners.add(listener)
  return () => {
    themeListeners.delete(listener)
  }
}

/** 读取主题快照（非响应式）；组件内请用 useAdminLayoutTheme()。 */
export const getAdminLayoutThemeSnapshot = (): Partial<AdminLayoutThemeType> => themeState

const setThemeState = (next: Partial<AdminLayoutThemeType>) => {
  themeState = next
  emitThemeChange()
}

/** layout 实例控制器：挂载后由 AdminLayout 注册，让库外组件也能改同一份主题。 */
let activeController: AdminLayoutThemeController | null = null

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

const resolveThemeConfig = (themeConfig?: Partial<AdminLayoutThemeType> | null): Partial<AdminLayoutThemeType> => ({
  ...THEME_RUNTIME_DEFAULTS,
  ...(themeConfig || {}),
})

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
  const resolved = resolveThemeConfig(currentThemeConfig)
  const mode = resolveThemeMode(patch.themeStyle ?? resolved.themeStyle, {
    isGrayscale: patch.isGrayscale ?? resolved.isGrayscale,
    isInvert: patch.isInvert ?? resolved.isInvert,
  })
  return {
    ...patch,
    themeStyle: mode,
    isGrayscale: mode === 'gray',
    isInvert: mode === 'weak',
  }
}

/** 把主题写入 DOM：主色 CSS 变量、菜单色系、颜色模式。 */
export const applyThemeConfigToDocument = (themeConfig?: Partial<AdminLayoutThemeType> | null) => {
  if (typeof document === 'undefined') {
    return
  }
  const resolved = resolveThemeConfig(themeConfig)
  const mode = resolveThemeMode(resolved.themeStyle, {
    isGrayscale: resolved.isGrayscale,
    isInvert: resolved.isInvert,
  })

  changePrimaryColor(resolved.primaryColor || THEME_RUNTIME_DEFAULTS.primaryColor)

  const menuBgColor = resolveMenuBgColorByMode(
    resolved.menuBgColor || THEME_RUNTIME_DEFAULTS.menuBgColor,
    mode,
    THEME_RUNTIME_DEFAULTS.menuBgColor,
  )
  Object.entries(getMenuColorCssVars(menuBgColor, THEME_RUNTIME_DEFAULTS.menuBgColor)).forEach(([prop, value]) => {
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

/** 应用启动时读取本地主题；已挂载 layout 时交由实例处理，避免覆盖实例状态。 */
export const initAdminLayoutTheme = () => {
  const stored = readUserThemeConfig()
  if (!Object.keys(stored).length) {
    return
  }
  if (activeController) {
    activeController.updateThemeConfig(stored)
    return
  }
  setThemeState(resolveThemeConfig(stored))
  applyThemeConfigToDocument(stored)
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

/** 注册当前 layout 控制器；返回控制器本身便于卸载时注销。 */
export const registerAdminLayoutThemeController = (controller: AdminLayoutThemeController) => {
  activeController = controller
  setThemeState(controller.getThemeConfig())
  return controller
}

export const unregisterAdminLayoutThemeController = (controller?: AdminLayoutThemeController | null) => {
  if (!controller || activeController === controller) {
    activeController = null
    setThemeState(resolveThemeConfig(readUserThemeConfig()))
  }
}

export const getAdminLayoutThemeConfig = (): Partial<AdminLayoutThemeType> => {
  if (activeController) {
    return activeController.getThemeConfig()
  }
  return resolveThemeConfig(readUserThemeConfig())
}

/** 对外设置主题：layout 已挂载走实例，未挂载直接写缓存与 DOM。 */
export const setAdminLayoutTheme = (patch: Partial<AdminLayoutThemeType>) => {
  if (activeController) {
    activeController.updateThemeConfig(patch)
    return
  }
  const current = getAdminLayoutThemeConfig()
  const normalized = normalizeThemePatch(patch, current)
  const next = { ...current, ...normalized }
  writeUserThemeConfig(next)
  setThemeState(next)
  applyThemeConfigToDocument(next)
}

/** 对外重置主题。 */
export const resetAdminLayoutTheme = () => {
  if (activeController) {
    activeController.resetThemeConfig()
    return
  }
  clearUserThemeConfig()
  setThemeState({ ...THEME_RUNTIME_DEFAULTS })
  applyThemeConfigToDocument(THEME_RUNTIME_DEFAULTS)
}

export { normalizeThemePatch, resolveThemeConfig }
