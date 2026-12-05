import { ConfigProvider, theme as antdTheme } from 'antd'
import type { CSSProperties, ReactNode } from 'react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useMatches, useNavigate } from 'react-router-dom'
import { applyThemeMode, changePrimaryColor, getMenuColorCssVars, getPrimaryColorCssVars, resolveMenuBgColorByMode, resolveThemeMode } from '../utils/themeUtil'
import { AdminLayoutProvider, DEFAULT_THEME_CONFIG } from './context'
import { buildBreadcrumbByPath, getMatchedRootMenu, getMenuMeta, getMenuTargetPath, getVisibleChildren, getVisibleMenus } from './menu'
import {
  clearUserThemeConfig,
  readUserThemeConfig,
  registerAdminLayoutThemeController,
  unregisterAdminLayoutThemeController,
  writeUserThemeConfig,
} from './themeConfig'
import { getTagCacheKey, getTagKeepAliveName, getTagRouteLocation } from './tagCache'
import type { AdminBreadcrumbItem, AdminLayoutMenuItem, AdminLayoutProps, AdminLayoutTagItem, AdminLayoutThemeType } from './types'
import MobileShell from './main/Mobile'
import ClassicShell from './main/Classic'
import TransverseShell from './main/Transverse'
import ColumnsShell from './main/Columns'
import DefaultsShell from './main/Defaults'

/** 路由适配对象：默认由 react-router 提供，也允许业务侧显式传入。 */
export interface AdminLayoutRouter {
  /** 当前路径 */
  pathname: string
  /** 完整路径（含查询串） */
  fullPath: string
  navigate: (path: string) => void
  /** react-router useMatches() 的结果；用 handle.title 生成面包屑 */
  matches?: { pathname?: string; handle?: unknown }[]
}

export interface AdminLayoutShellProps extends AdminLayoutProps {
  router: AdminLayoutRouter
}

const MOBILE_BREAKPOINT = 768

/**
 * 创建本地主题配置：
 * 显式 props 中的品牌字段（appName/appLogo/primaryColor/menuBgColor）优先于本地缓存，
 * 其余字段以缓存为准，避免页面参数覆盖用户的主题偏好。
 */
const createLocalThemeConfig = (themeConfig?: Partial<AdminLayoutThemeType>) => {
  const stored = readUserThemeConfig()
  const { appName, appLogo, primaryColor, menuBgColor } = themeConfig || {}
  return {
    ...(themeConfig || {}),
    ...stored,
    ...(appName !== undefined ? { appName } : {}),
    ...(appLogo !== undefined ? { appLogo } : {}),
    ...(primaryColor !== undefined ? { primaryColor } : {}),
    ...(menuBgColor !== undefined ? { menuBgColor } : {}),
  }
}

const normalizeTagRoute = (target: AdminLayoutTagItem): AdminLayoutTagItem => {
  const cloned: AdminLayoutTagItem = {
    name: target.name,
    query: target.query ? { ...target.query } : undefined,
    params: target.params ? { ...target.params } : undefined,
    meta: target.meta ? { ...target.meta } : undefined,
    path: target.path,
    fullPath: target.fullPath || target.path,
  }
  const cacheKey = getTagCacheKey(cloned)
  return { ...cloned, cacheKey, keepAliveName: getTagKeepAliveName({ ...cloned, cacheKey }) }
}

const isAffixTag = (item?: AdminLayoutTagItem) => Boolean((item?.meta as Record<string, unknown> | undefined)?.isAffix)

const isMatchedTag = (item: AdminLayoutTagItem, value: string) => {
  if (!value) return false
  return item.cacheKey === value || item.path === value || item.fullPath === value
}

const getTagKeepAliveNameValue = (item: AdminLayoutTagItem) => item.keepAliveName || getTagKeepAliveName(item)

/**
 * 布局主体。
 * 四种布局共用同一份状态机：菜单、标签、面包屑、主题都从这里下发，
 * 子布局只负责 DOM 结构，避免行为分叉。
 */
export function AdminLayoutShell(props: AdminLayoutShellProps) {
  const { router, menus = [], userInfo = {}, themeConfig, onThemeConfigChange, userOptions = [], headerSlot, renderLogo, children, className = '', style } = props

  const [localThemeConfig, setLocalThemeConfig] = useState<Partial<AdminLayoutThemeType>>(() => createLocalThemeConfig(themeConfig))
  const [currentTopMenuPath, setCurrentTopMenuPath] = useState('')
  const [headMenuNoShow] = useState(false)
  const [refreshViewKey, setRefreshViewKey] = useState(0)
  const [tagNavList, setTagNavList] = useState<AdminLayoutTagItem[]>([])
  const [isMobile, setIsMobile] = useState(false)
  const [mobileMenuVisible, setMobileMenuVisible] = useState(false)

  const pathname = router.pathname || '/'
  const fullPath = router.fullPath || pathname

  /* ------------------------------- 移动端 ------------------------------- */

  useEffect(() => {
    const update = () => {
      const next = typeof window !== 'undefined' && window.innerWidth <= MOBILE_BREAKPOINT
      setIsMobile(next)
      if (!next) setMobileMenuVisible(false)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  /* ------------------------------- 主题 ------------------------------- */

  const resolvedColorMode = useMemo(
    () => resolveThemeMode(localThemeConfig.themeStyle, { isGrayscale: localThemeConfig.isGrayscale, isInvert: localThemeConfig.isInvert }),
    [localThemeConfig.themeStyle, localThemeConfig.isGrayscale, localThemeConfig.isInvert],
  )

  const resolvedThemeConfig = useMemo<Required<AdminLayoutThemeType>>(
    () => ({
      ...DEFAULT_THEME_CONFIG,
      ...localThemeConfig,
      themeStyle: resolvedColorMode,
      isGrayscale: resolvedColorMode === 'gray',
      isInvert: resolvedColorMode === 'weak',
    }),
    [localThemeConfig, resolvedColorMode],
  )

  // 同步 CSS 变量（主色阶 + 菜单色系），让库内样式与 antd 令牌使用同一主色。
  useEffect(() => {
    const primaryColor = resolvedThemeConfig.primaryColor || DEFAULT_THEME_CONFIG.primaryColor
    const menuBgColor = resolveMenuBgColorByMode(
      resolvedThemeConfig.menuBgColor || DEFAULT_THEME_CONFIG.menuBgColor,
      resolvedColorMode,
      DEFAULT_THEME_CONFIG.menuBgColor,
    )
    const cssVars = { ...getPrimaryColorCssVars(primaryColor, DEFAULT_THEME_CONFIG.primaryColor), ...getMenuColorCssVars(menuBgColor, DEFAULT_THEME_CONFIG.menuBgColor) }
    Object.entries(cssVars).forEach(([prop, value]) => {
      document.documentElement.style.setProperty(prop, value)
    })
    changePrimaryColor(primaryColor)
    applyThemeMode(resolvedColorMode)
  }, [resolvedThemeConfig.primaryColor, resolvedThemeConfig.menuBgColor, resolvedColorMode])

  // 外部 themeConfig 变化时重建本地配置（品牌字段优先）。
  useEffect(() => {
    setLocalThemeConfig(createLocalThemeConfig(themeConfig))
  }, [themeConfig])

  const updateThemeConfig = useCallback(
    (patch: Partial<AdminLayoutThemeType>) => {
      setLocalThemeConfig((prev) => {
        const mode =
          'themeStyle' in patch || 'isGrayscale' in patch || 'isInvert' in patch
            ? resolveThemeMode(patch.themeStyle ?? prev.themeStyle, {
                isGrayscale: patch.isGrayscale ?? prev.isGrayscale,
                isInvert: patch.isInvert ?? prev.isInvert,
              })
            : undefined
        const next = {
          ...prev,
          ...patch,
          ...(mode ? { themeStyle: mode, isGrayscale: mode === 'gray', isInvert: mode === 'weak' } : {}),
        }
        writeUserThemeConfig(next)
        onThemeConfigChange?.({ ...DEFAULT_THEME_CONFIG, ...next } as Required<AdminLayoutThemeType>, patch)
        return next
      })
    },
    [onThemeConfigChange],
  )

  const resetThemeConfig = useCallback(() => {
    clearUserThemeConfig()
    setLocalThemeConfig(createLocalThemeConfig(themeConfig))
    onThemeConfigChange?.(DEFAULT_THEME_CONFIG, DEFAULT_THEME_CONFIG)
  }, [themeConfig, onThemeConfigChange])

  // 注册全局主题控制器，卸载时注销。
  useEffect(() => {
    const controller = registerAdminLayoutThemeController({
      getThemeConfig: () => resolvedThemeConfig,
      updateThemeConfig,
      resetThemeConfig,
    })
    return () => unregisterAdminLayoutThemeController(controller)
  }, [resolvedThemeConfig, updateThemeConfig, resetThemeConfig])

  /* ------------------------------- 菜单与导航 ------------------------------- */

  const rootMenus = useMemo(() => getVisibleMenus(menus), [menus])

  const currentTopMenu = useMemo(() => {
    const fallback = getMatchedRootMenu(pathname, rootMenus)
    if (!currentTopMenuPath) return fallback
    return rootMenus.find((item) => item.path === currentTopMenuPath) || fallback
  }, [pathname, rootMenus, currentTopMenuPath])

  const asideMenus = useMemo(() => {
    if (!['classic', 'columns'].includes(resolvedThemeConfig.layout)) {
      return rootMenus
    }
    const children = getVisibleChildren(currentTopMenu)
    if (resolvedThemeConfig.layout === 'columns') {
      return children.length > 1 ? children : []
    }
    return children.length ? children : []
  }, [resolvedThemeConfig.layout, rootMenus, currentTopMenu])

  const currentTopPath = currentTopMenu?.path || ''
  const currentTopTitle = String(getMenuMeta(currentTopMenu)?.title || currentTopMenu?.name || '')

  // 路由变化时重新定位顶部一级菜单。
  useEffect(() => {
    setCurrentTopMenuPath(getMatchedRootMenu(pathname, rootMenus)?.path || '')
  }, [pathname, rootMenus])

  const activePath = String(getMenuMeta(menus.find((item) => item.path === pathname))?.activeMenu || pathname)

  const breadcrumbItems = useMemo<AdminBreadcrumbItem[]>(() => {
    // 优先使用 react-router 的 handle.title（与路由定义紧邻，语义最准确）。
    const fromMatches: AdminBreadcrumbItem[] = []
    ;(router.matches || []).forEach((match) => {
      const handle = match.handle as { title?: string; icon?: string } | undefined
      if (!handle?.title) return
      fromMatches.push({ path: match.pathname || pathname, title: String(handle.title), icon: handle.icon ? String(handle.icon) : '' })
    })

    if (fromMatches.length > 0) return fromMatches

    // 退化路径：按菜单推导，保证没配 handle 也不会出现空面包屑。
    const fromMenus = buildBreadcrumbByPath(pathname, menus)
    if (fromMenus.length > 0) return fromMenus.map((item) => ({ path: item.path, title: item.title, icon: item.icon || '' }))
    return [{ path: pathname, title: pathname }]
  }, [router.matches, pathname, menus])

  const handleMenuSelect = useCallback(
    (path: string) => {
      if (path && path !== pathname) {
        router.navigate(path)
      }
    },
    [pathname, router],
  )

  const handleRootMenuSelect = useCallback(
    (path: string) => {
      const target = rootMenus.find((item) => item.path === path)
      setCurrentTopMenuPath(target?.path || '')
      const visibleChildren = getVisibleChildren(target)
      const targetPath = getMenuTargetPath(target)
      if (visibleChildren.length <= 1 && targetPath) {
        handleMenuSelect(targetPath)
      }
    },
    [rootMenus, handleMenuSelect],
  )

  const handleCollapseChange = useCallback((collapse: boolean) => updateThemeConfig({ isCollapse: collapse }), [updateThemeConfig])

  /* ------------------------------- 标签页 ------------------------------- */

  // 标签标题取自面包屑末端（handle 或菜单），保证标签文字可读。
  const currentTagTitle = breadcrumbItems[breadcrumbItems.length - 1]?.title

  const currentTag = useMemo<AdminLayoutTagItem>(
    () => normalizeTagRoute({ name: undefined, path: pathname, fullPath, meta: currentTagTitle ? { title: currentTagTitle } : {} }),
    [pathname, fullPath, currentTagTitle],
  )

  const setInternalTagList = useCallback((list: AdminLayoutTagItem[]) => {
    setTagNavList(list.map((item) => normalizeTagRoute(item)))
  }, [])

  // 每次进入新路由都追加/更新标签。
  useEffect(() => {
    setTagNavList((prev) => {
      const next = normalizeTagRoute(currentTag)
      const list = prev.map((item) => normalizeTagRoute(item))
      const index = list.findIndex((item) => item.cacheKey === next.cacheKey)
      if (index >= 0) {
        list.splice(index, 1, next)
      } else {
        list.push(next)
      }
      return list
    })
    if (isMobile) setMobileMenuVisible(false)
  }, [currentTag, isMobile])

  const updateTagNavList = useCallback((list: AdminLayoutTagItem[]) => {
    setInternalTagList(list)
  }, [setInternalTagList])

  const closeTag = useCallback(
    (cacheKey: string) => {
      if (!cacheKey) return
      setTagNavList((prev) => {
        const list = prev.map((item) => normalizeTagRoute(item))
        const current = list.find((item) => isMatchedTag(item, cacheKey))
        if (!current || isAffixTag(current)) return list
        const index = list.findIndex((item) => isMatchedTag(item, cacheKey))
        const fallback = getTagRouteLocation(list[index + 1] || list[index - 1] || { path: '', fullPath: '' })
        const next = list.filter((item) => !isMatchedTag(item, cacheKey))
        // 关闭当前标签时跳到相邻标签，避免停留在空白页。
        if (isMatchedTag(currentTag, cacheKey)) {
          const target = fallback || getTagRouteLocation(next[0] || { path: '', fullPath: '' })
          if (target && target !== fullPath) {
            router.navigate(target)
          }
        }
        return next
      })
    },
    [currentTag, fullPath, router],
  )

  /**
   * 刷新当前视图：React 没有 keep-alive，
   * 这里通过递增 key 让内容区重新挂载，语义等价 Vue 版的「刷新」而不是「缓存后刷新」。
   */
  const refreshCurrentView = useCallback((path: string) => {
    const target = path || pathname
    if (target) setRefreshViewKey((value) => value + 1)
  }, [pathname])

  const isShowTagNav = resolvedThemeConfig.tagsStyle !== 'hidden'

  // React 版不启用真正的 keep-alive；保留该清单供业务侧自定义缓存实现。
  const keepAliveList = useMemo(() => {
    if (isShowTagNav) {
      return tagNavList.map((item) => getTagKeepAliveNameValue(item))
    }
    const collect = (list: AdminLayoutMenuItem[], result = new Set<string>()): string[] => {
      list.forEach((item) => {
        const meta = getMenuMeta(item)
        if (meta?.keepAlive && item.name) result.add(String(item.name))
        if (item.children?.length) collect(item.children, result)
      })
      return Array.from(result)
    }
    return collect(menus)
  }, [isShowTagNav, tagNavList, menus])

  const contextValue = useMemo(
    () => ({
      themeConfig: resolvedThemeConfig,
      headerSlot,
      renderLogo,
      isMobile,
      mobileMenuVisible,
      menus,
      rootMenus,
      asideMenus,
      userInfo,
      keepAliveList,
      refreshViewKey,
      breadcrumbItems,
      activePath,
      currentTopMenuPath: currentTopPath,
      currentTopMenuTitle: currentTopTitle,
      headMenuNoShow,
      navigate: (path: string) => router.navigate(path),
      handleMenuSelect,
      handleRootMenuSelect,
      handleCollapseChange,
      toggleMobileMenu: () => setMobileMenuVisible((value) => !value),
      closeMobileMenu: () => setMobileMenuVisible(false),
      updateThemeConfig,
      resetThemeConfig,
      isShowTagNav,
      tagNavList,
      updateTagNavList,
      refreshCurrentView,
      closeTag,
      userOptions,
    }),
    [
      resolvedThemeConfig,
      headerSlot,
      renderLogo,
      isMobile,
      mobileMenuVisible,
      menus,
      rootMenus,
      asideMenus,
      userInfo,
      keepAliveList,
      refreshViewKey,
      breadcrumbItems,
      activePath,
      currentTopPath,
      currentTopTitle,
      headMenuNoShow,
      handleMenuSelect,
      handleRootMenuSelect,
      handleCollapseChange,
      updateThemeConfig,
      resetThemeConfig,
      isShowTagNav,
      tagNavList,
      updateTagNavList,
      refreshCurrentView,
      closeTag,
      userOptions,
      router,
    ],
  )

  const layoutClass = isMobile ? 'admin-layout--mobile-shell' : `admin-layout--${resolvedThemeConfig.layout}`

  const content: ReactNode = children

  const shell = (() => {
    if (isMobile) return <MobileShell>{content}</MobileShell>
    if (resolvedThemeConfig.layout === 'classic') return <ClassicShell>{content}</ClassicShell>
    if (resolvedThemeConfig.layout === 'transverse') return <TransverseShell>{content}</TransverseShell>
    if (resolvedThemeConfig.layout === 'columns') return <ColumnsShell>{content}</ColumnsShell>
    return <DefaultsShell>{content}</DefaultsShell>
  })()

  return (
    <AdminLayoutProvider value={contextValue}>
      <ConfigProvider
        theme={{
          algorithm: resolvedColorMode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
          token: {
            colorPrimary: resolvedThemeConfig.primaryColor || DEFAULT_THEME_CONFIG.primaryColor,
            borderRadius: 4,
          },
        }}
      >
        <div
          className={`admin-layout-wrapper ${layoutClass} admin-layout-theme--${resolvedColorMode}${isMobile ? ' admin-layout--mobile' : ''}${className ? ` ${className}` : ''}`}
          data-theme-mode={resolvedColorMode}
          style={style as CSSProperties}
        >
          {shell}
        </div>
      </ConfigProvider>
    </AdminLayoutProvider>
  )
}

/** 绑定 react-router 的壳层：把 location/navigate/matches 归一成 AdminLayoutRouter。 */
function RouterBoundAdminLayout(props: AdminLayoutProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const matches = useMatches()

  const router = useMemo<AdminLayoutRouter>(
    () => ({
      pathname: location.pathname,
      fullPath: `${location.pathname}${location.search}`,
      navigate: (path: string) => navigate(path),
      matches: matches as { pathname?: string; handle?: unknown }[],
    }),
    [location.pathname, location.search, navigate, matches],
  )

  return <AdminLayoutShell {...props} router={router} />
}

/**
 * 后台布局入口。
 * 默认使用 react-router；如需在测试或非路由环境渲染，可通过 router prop 注入。
 */
export function AdminLayout(props: AdminLayoutProps & { router?: AdminLayoutRouter }) {
  if (props.router) {
    return <AdminLayoutShell {...props} router={props.router} />
  }
  return <RouterBoundAdminLayout {...props} />
}

export default AdminLayout
