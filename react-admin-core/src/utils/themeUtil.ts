/** 变量前缀：继续沿用 element-plus 的变量名，方便双端共用同一批 CSS 覆写。 */
const PRE = '--el-color-primary'
/** 浅色变量前缀 */
const PRE_LIGHT = `${PRE}-light`
/** 深色变量前缀 */
const PRE_DARK = `${PRE}-dark`

/** 白色 */
const WHITE = '#FFFFFF'
/** 黑色 */
const BLACK = '#000000'

export type AdminThemeMode = 'light' | 'dark' | 'gray' | 'weak'

const LEGACY_THEME_MODE_MAP: Record<string, AdminThemeMode> = {
  'theme-1': 'dark',
  'theme-2': 'light',
  'theme-3': 'gray',
  'theme-4': 'weak',
}

const normalizeHexColor = (color?: string, fallback: string = '#409EFF') => {
  const value = String(color || '').trim()
  if (/^#[\da-fA-F]{6}$/.test(value)) {
    return value
  }
  if (/^#[\da-fA-F]{3}$/.test(value)) {
    return `#${value
      .slice(1)
      .split('')
      .map((item) => item + item)
      .join('')}`
  }
  return fallback
}

/** 在指定 DOM 上设置 CSS 变量，默认根节点。 */
export const setCssVar = (prop: string, val: string, dom: string = ':root') => {
  if (typeof document === 'undefined') return
  const target = dom === 'html' || dom === ':root' ? document.documentElement : document.querySelector(dom)
  if (target instanceof HTMLElement) {
    target.style.setProperty(prop, val)
  }
}

export const resolveThemeMode = (
  themeStyle?: string,
  options?: {
    isGrayscale?: boolean
    isInvert?: boolean
  },
): AdminThemeMode => {
  const mode = String(themeStyle || '')
    .trim()
    .toLowerCase()
  if (mode === 'dark' || mode === 'light' || mode === 'gray' || mode === 'weak') {
    return mode
  }
  if (mode && LEGACY_THEME_MODE_MAP[mode]) {
    return LEGACY_THEME_MODE_MAP[mode]
  }
  if (options?.isGrayscale) {
    return 'gray'
  }
  if (options?.isInvert) {
    return 'weak'
  }
  return 'light'
}

/**
 * 应用颜色模式到文档：
 * - dark 追加 `dark` class，供 antd 与自有样式同时命中；
 * - gray/weak 通过 filter 实现，与 Vue 版效果一致。
 */
export const applyThemeMode = (mode: AdminThemeMode) => {
  if (typeof document === 'undefined') {
    return
  }
  const root = document.documentElement
  root.classList.toggle('dark', mode === 'dark')
  root.dataset.adminColorMode = mode
  root.dataset.theme = mode === 'dark' ? 'dark' : 'light'
  root.style.colorScheme = mode === 'dark' ? 'dark' : 'light'
}

/** 混合两种颜色，weight 为第二种颜色的占比。 */
const mixColor = (color1: string, color2: string, weight: number) => {
  const w = Math.max(Math.min(Number(weight), 1), 0)
  const r1 = parseInt(color1.substring(1, 3), 16)
  const g1 = parseInt(color1.substring(3, 5), 16)
  const b1 = parseInt(color1.substring(5, 7), 16)
  const r2 = parseInt(color2.substring(1, 3), 16)
  const g2 = parseInt(color2.substring(3, 5), 16)
  const b2 = parseInt(color2.substring(5, 7), 16)
  const r = Math.round(r1 * (1 - w) + r2 * w)
  const g = Math.round(g1 * (1 - w) + g2 * w)
  const b = Math.round(b1 * (1 - w) + b2 * w)
  const _r = ('0' + (r || 0).toString(16)).slice(-2)
  const _g = ('0' + (g || 0).toString(16)).slice(-2)
  const _b = ('0' + (b || 0).toString(16)).slice(-2)
  return '#' + _r + _g + _b
}

const hexToRgba = (color: string, alpha: number) => {
  const resolvedColor = normalizeHexColor(color)
  const clampedAlpha = Math.max(Math.min(Number(alpha), 1), 0)
  const r = parseInt(resolvedColor.substring(1, 3), 16)
  const g = parseInt(resolvedColor.substring(3, 5), 16)
  const b = parseInt(resolvedColor.substring(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${clampedAlpha})`
}

const getGrayLevel = (color: string) => {
  const resolvedColor = normalizeHexColor(color)
  const r = parseInt(resolvedColor.substring(1, 3), 16)
  const g = parseInt(resolvedColor.substring(3, 5), 16)
  const b = parseInt(resolvedColor.substring(5, 7), 16)
  return r * 0.299 + g * 0.587 + b * 0.114
}

/** 计算颜色的反色，用于在深/浅底色上选择可读文字色。 */
export const calculateInversion = (sColor: string) => {
  let color = normalizeHexColor(sColor)
  if (color.length === 4) {
    let expanded = ''
    for (let i = 1; i < 4; i += 1) {
      expanded += color.slice(i, i + 1).concat(color.slice(i, i + 1))
    }
    color = expanded
  }
  const parts: number[] = []
  for (let i = 1; i < 7; i += 2) {
    parts.push(parseInt('0x' + color.slice(i, i + 2)))
  }
  const grayLevel = parts[0] * 0.299 + parts[1] * 0.587 + parts[2] * 0.114
  return grayLevel >= 192 ? '#000' : '#fff'
}

/** 菜单色系 CSS 变量，供 AdminLayout 的四种布局复用。 */
export const getMenuColorCssVars = (color: string, fallback: string = '#001529') => {
  const resolvedColor = normalizeHexColor(color, fallback)
  const isLightBackground = getGrayLevel(resolvedColor) >= 192
  const normalTextColor = isLightBackground ? hexToRgba(BLACK, 0.72) : hexToRgba(WHITE, 0.8)
  const hoverBgColor = isLightBackground ? mixColor(resolvedColor, BLACK, 0.06) : mixColor(resolvedColor, WHITE, 0.12)
  const activeBgColor = isLightBackground ? mixColor(resolvedColor, BLACK, 0.1) : mixColor(resolvedColor, BLACK, 0.2)
  const activeTextColor = calculateInversion(activeBgColor)
  const borderColor = isLightBackground ? hexToRgba(BLACK, 0.08) : hexToRgba(WHITE, 0.08)
  const maskColor = isLightBackground ? hexToRgba(BLACK, 0.24) : hexToRgba(BLACK, 0.42)
  const columnsCardActiveBgColor = isLightBackground ? hexToRgba(BLACK, 0.06) : hexToRgba(WHITE, 0.12)
  const columnsActiveShadow = `0 8px 20px ${hexToRgba(activeBgColor, isLightBackground ? 0.18 : 0.24)}`

  return {
    '--admin-layout-bg-menuBar': resolvedColor,
    '--admin-layout-bg-menuBarColor': normalTextColor,
    '--admin-layout-bg-columnsMenuBar': resolvedColor,
    '--admin-layout-bg-columnsMenuBarColor': normalTextColor,
    '--admin-layout-bg-columnsMenuActiveColor': activeTextColor,
    '--admin-layout-bg-menu-hover-ba-color': hoverBgColor,
    '--admin-layout-bg-columnsMenuActiveBgColor': activeBgColor,
    '--admin-layout-bg-sideMenuTextColor': normalTextColor,
    '--admin-layout-bg-sideMenuActiveColor': activeTextColor,
    '--admin-layout-bg-sideMenuHoverBgColor': hoverBgColor,
    '--admin-layout-bg-sideMenuActiveBgColor': activeBgColor,
    '--admin-layout-bg-sideMenuBorderColor': borderColor,
    '--admin-layout-bg-sideMenuMaskColor': maskColor,
    '--admin-layout-bg-columnsMenuCardActiveBgColor': columnsCardActiveBgColor,
    '--admin-layout-bg-columnsMenuActiveShadow': columnsActiveShadow,
    '--admin-layout-tag-hover-bg-color': hoverBgColor,
    '--admin-layout-tag-hover-color': activeTextColor,
    '--admin-layout-tag-active-color': activeBgColor,
    '--admin-layout-tag-active-text-color': activeTextColor,
    '--admin-layout-tag-pill-bg-color': columnsCardActiveBgColor,
    '--admin-layout-tag-pill-text-color': isLightBackground ? activeBgColor : resolvedColor,
  }
}

export const resolveMenuBgColorByMode = (color: string, mode: AdminThemeMode, fallback: string = '#001529') => {
  const resolvedColor = normalizeHexColor(color, fallback)
  if (mode !== 'dark') {
    return resolvedColor
  }
  return BLACK
}

/**
 * 主色 CSS 变量集合。
 * React 版在此额外写入 antd 的 token 变量名（--ant-color-primary 等），
 * 让库内样式与 antd 组件共享同一主色。
 */
export const getPrimaryColorCssVars = (color: string, fallback: string = '#409EFF') => {
  const resolvedColor = normalizeHexColor(color, fallback)
  const primaryLight3 = mixColor(resolvedColor, WHITE, 0.3)
  const primaryLight5 = mixColor(resolvedColor, WHITE, 0.5)
  const primaryLight8 = mixColor(resolvedColor, WHITE, 0.8)
  const primaryLight9 = mixColor(resolvedColor, WHITE, 0.9)
  const primaryDark2 = mixColor(resolvedColor, BLACK, 0.1)
  const cssVars: Record<string, string> = {
    [PRE]: resolvedColor,
    '--el-color-primary-inversion': calculateInversion(resolvedColor),
    '--admin-color-primary': resolvedColor,
    '--admin-color-primary-light-3': primaryLight3,
    '--admin-color-primary-light-5': primaryLight5,
    '--admin-color-primary-light-8': primaryLight8,
    '--admin-color-primary-light-9': primaryLight9,
    '--admin-color-primary-dark-2': primaryDark2,
  }
  for (let i = 1; i <= 9; i++) {
    cssVars[`${PRE_LIGHT}-${i}`] = mixColor(resolvedColor, WHITE, i * 0.1)
    cssVars[`${PRE_DARK}-${i}`] = mixColor(resolvedColor, BLACK, i * 0.05)
  }
  return cssVars
}

/** 更换主色：写入 CSS 变量；antd token 由 AdminLayout / ConfigProvider 同步。 */
export const changePrimaryColor = (color: string) => {
  Object.entries(getPrimaryColorCssVars(color)).forEach(([prop, value]) => {
    setCssVar(prop, value)
  })
}

export const calculateMinColor = (color: string) => {
  if (!color) return
  return Array.from({ length: 4 }, (_v, i) => mixColor(color, WHITE, i * 0.2))
}

export const calculateMaxColor = (color: string) => {
  if (!color) return
  return Array.from({ length: 9 }, () => mixColor(color, BLACK, 3 * 0.05))
}

export const changeMenuBgColor = (color: string) => {
  if (!color) return
  setCssVar('--app-menu-bg-color', color)
  setCssVar('--app-menu-hover-bg-color', mixColor(color, WHITE, 0.1))
  setCssVar('--app-menu-active-bg-color', mixColor(color, BLACK, 3 * 0.05))
  setCssVar('--app-menu-text-color', calculateInversion(color))
  setCssVar('--app-menu-active-text-color', calculateInversion(color))
}

export const changeTopColor = (color: string) => {
  if (!color) return
  setCssVar('--app-layout-header-color', color)
  setCssVar('--app-layout-header-text-color', calculateInversion(color))
}

export const lightColor = (color: string, i: number) => mixColor(color, WHITE, i * 0.2)
