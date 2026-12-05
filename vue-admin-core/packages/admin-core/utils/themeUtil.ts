/** 变量前缀 */
const PRE = '--el-color-primary'
/** 浅色变量前缀 */
const PRE_LIGHT = `${PRE}-light`
/** 深色变量前缀 */
const PRE_DARK = `${PRE}-dark`
/** 色阶 */
const Levels = [3, 5, 7, 8, 9]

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

export const setCssVar = (prop: string, val: string, dom: string = 'html') => {
  const _dom = document.querySelector(dom)
  if (_dom !== null) {
    ;(_dom as HTMLElement).style.setProperty(prop, val)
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

export const applyThemeMode = (mode: AdminThemeMode) => {
  if (typeof document === 'undefined') {
    return
  }

  const root = document.documentElement
  root.classList.toggle('dark', mode === 'dark')
  root.dataset.vxeUiTheme = mode === 'dark' ? 'dark' : 'light'
  root.dataset.adminColorMode = mode
  root.style.colorScheme = mode === 'dark' ? 'dark' : 'light'
}

/**
 * 混合颜色
 */
const mixColor = (color1: string, color2: string, weight: number) => {
  weight = Math.max(Math.min(Number(weight), 1), 0)
  const r1 = parseInt(color1.substring(1, 3), 16)
  const g1 = parseInt(color1.substring(3, 5), 16)
  const b1 = parseInt(color1.substring(5, 7), 16)
  const r2 = parseInt(color2.substring(1, 3), 16)
  const g2 = parseInt(color2.substring(3, 5), 16)
  const b2 = parseInt(color2.substring(5, 7), 16)
  const r = Math.round(r1 * (1 - weight) + r2 * weight)
  const g = Math.round(g1 * (1 - weight) + g2 * weight)
  const b = Math.round(b1 * (1 - weight) + b2 * weight)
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

// 计算颜色的反色
export const calculateInversion = (sColor: string) => {
  sColor = normalizeHexColor(sColor)
  if (sColor.length === 4) {
    let sColorNew = ''
    for (let i = 1; i < 4; i += 1) {
      // 补全颜色值，例如 #eee、#fff
      sColorNew += sColor.slice(i, i + 1).concat(sColor.slice(i, i + 1))
    }
    sColor = sColorNew
  }
  // 处理六位颜色值
  const sColorChange: number[] = []
  for (let i = 1; i < 7; i += 2) {
    // parseInt 第二个参数省略时按十进制，0x 前缀会按十六进制解析
    sColorChange.push(parseInt('0x' + sColor.slice(i, i + 2)))
  }
  const grayLevel = sColorChange[0] * 0.299 + sColorChange[1] * 0.587 + sColorChange[2] * 0.114
  //浅色模式
  return grayLevel >= 192 ? '#000' : '#fff'
}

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
  const tagHoverBgColor = hoverBgColor
  const tagActiveBgColor = activeBgColor
  const tagHoverTextColor = activeTextColor
  const tagActiveTextColor = activeTextColor
  const tagPillBgColor = columnsCardActiveBgColor
  const tagPillTextColor = isLightBackground ? activeBgColor : resolvedColor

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
    '--admin-layout-tag-hover-bg-color': tagHoverBgColor,
    '--admin-layout-tag-hover-color': tagHoverTextColor,
    '--admin-layout-tag-active-color': tagActiveBgColor,
    '--admin-layout-tag-active-text-color': tagActiveTextColor,
    '--admin-layout-tag-pill-bg-color': tagPillBgColor,
    '--admin-layout-tag-pill-text-color': tagPillTextColor,
  }
}

export const resolveMenuBgColorByMode = (color: string, mode: AdminThemeMode, fallback: string = '#001529') => {
  const resolvedColor = normalizeHexColor(color, fallback)
  if (mode !== 'dark') {
    return resolvedColor
  }

  return BLACK
}

export const getPrimaryColorCssVars = (color: string, fallback: string = '#409EFF') => {
  const resolvedColor = normalizeHexColor(color, fallback)
  const primaryLight3 = mixColor(resolvedColor, WHITE, 0.3)
  const primaryLight5 = mixColor(resolvedColor, WHITE, 0.5)
  const primaryLight8 = mixColor(resolvedColor, WHITE, 0.8)
  const primaryLight9 = mixColor(resolvedColor, WHITE, 0.9)
  const primaryLight92 = mixColor(resolvedColor, WHITE, 0.92)
  const primaryLight84 = mixColor(resolvedColor, WHITE, 0.84)
  const primaryDark2 = mixColor(resolvedColor, BLACK, 0.1)
  const cssVars: Record<string, string> = {
    [PRE]: resolvedColor,
    '--el-color-primary-inversion': calculateInversion(resolvedColor),
    '--vxe-primary-color': resolvedColor,
    '--vxe-primary-lighten-color': primaryLight3,
    '--vxe-primary-darken-color': primaryDark2,
    '--vxe-ui-font-primary-color': resolvedColor,
    '--vxe-ui-font-primary-lighten-color': primaryLight3,
    '--vxe-ui-font-primary-darken-color': primaryDark2,
    '--vxe-ui-font-primary-tinge-color': primaryLight9,
    '--vxe-ui-font-primary-disabled-color': primaryLight5,
    '--vxe-ui-base-hover-background-color': primaryLight92,
    '--vxe-ui-base-active-background-color': primaryLight9,
    '--vxe-ui-input-date-picker-hover-background-color': primaryLight9,
    '--vxe-ui-switch-open-background-color': resolvedColor,
    '--vxe-ui-tree-node-current-background-color': primaryLight9,
    '--vxe-ui-tree-node-hover-background-color': primaryLight92,
    '--vxe-ui-tree-node-hover-current-background-color': primaryLight8,
    '--vxe-ui-tree-node-checkbox-checked-background-color': primaryLight9,
    '--vxe-ui-tree-node-hover-checkbox-checked-background-color': primaryLight8,
    '--vxe-ui-tree-node-radio-checked-background-color': primaryLight9,
    '--vxe-ui-tree-node-hover-radio-checked-background-color': primaryLight8,
    '--vxe-table-row-current-background-color': primaryLight9,
    '--vxe-table-row-hover-background-color': primaryLight9,
    '--vxe-table-row-hover-current-background-color': primaryLight8,
    '--vxe-ui-table-row-current-background-color': primaryLight9,
    '--vxe-ui-table-row-hover-background-color': primaryLight9,
    '--vxe-ui-table-row-hover-striped-background-color': primaryLight9,
    '--vxe-ui-table-row-hover-current-background-color': primaryLight8,
    '--vxe-ui-table-column-current-background-color': primaryLight9,
    '--vxe-ui-table-column-hover-background-color': primaryLight84,
    '--vxe-ui-table-column-hover-current-background-color': primaryLight84,
    '--vxe-ui-table-cell-area-background-color': hexToRgba(resolvedColor, 0.2),
    '--vxe-ui-table-cell-area-status-background-color': hexToRgba(resolvedColor, 0.1),
    '--vxe-ui-table-checkbox-range-border-color': resolvedColor,
    '--vxe-ui-table-checkbox-range-background-color': hexToRgba(resolvedColor, 0.2),
    '--vxe-ui-table-drag-over-background-color': hexToRgba(resolvedColor, 0.12),
    '--vxe-ui-toolbar-custom-active-background-color': primaryLight8,
  }
  for (let i = 1; i <= 9; i++) {
    cssVars[`${PRE_LIGHT}-${i}`] = mixColor(resolvedColor, WHITE, i * 0.1)
    cssVars[`${PRE_DARK}-${i}`] = mixColor(resolvedColor, BLACK, i * 0.05)
  }
  return cssVars
}

/**
 * 更换颜色的方法
 * @param color 颜色
 */
export const changePrimaryColor = (color: string) => {
  Object.entries(getPrimaryColorCssVars(color)).forEach(([prop, value]) => {
    setCssVar(prop, value)
  })
}

export const calculateMinColor = (color: string) => {
  if (!color) return
  return Array.from({ length: 4 }, (v, i) => {
    return mixColor(color, WHITE, i * 0.2)
  })
}
export const calculateMaxColor = (color: string) => {
  if (!color) return
  return Array.from({ length: 9 }, (v, i) => {
    return mixColor(color, BLACK, 3 * 0.05)
  })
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
// export function useElementPlusTheme(color?: string) {
//   onBeforeMount(() => {
//     changeTheme(color)
//   })
//
//   return {
//     changeTheme,
//   }
// }
