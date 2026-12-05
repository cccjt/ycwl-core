<template>
  <div
    class="admin-layout-wrapper"
    :class="[layoutModeClass, 'admin-layout-theme--' + resolvedColorMode, { 'admin-layout--mobile': isMobile }]"
    :data-theme-mode="resolvedColorMode"
    :style="props.style"
  >
    <Mobile v-if="isMobile" />
    <Classic v-else-if="resolvedThemeConfig.layout === 'classic'" />
    <Transverse v-else-if="resolvedThemeConfig.layout === 'transverse'" />
    <Columns v-else-if="resolvedThemeConfig.layout === 'columns'" />
    <Defaults v-else />
  </div>
</template>

<script setup lang="ts">
import 'element-plus/theme-chalk/dark/css-vars.css'

import { computed, nextTick, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DEFAULT_THEME_CONFIG, provideAdminLayoutContext } from './context'
import {
  applyThemeMode,
  changePrimaryColor,
  getMenuColorCssVars,
  getPrimaryColorCssVars,
  resolveMenuBgColorByMode,
  resolveThemeMode,
  setCssVar,
} from '../utils/themeUtil'
import Classic from './main/classic.vue'
import Defaults from './main/defaults.vue'
import Mobile from './main/mobile.vue'
import Transverse from './main/transverse.vue'
import Columns from './main/columns.vue'
import type { AdminLayoutMenuItem, AdminLayoutProps, AdminLayoutTagItem, AdminLayoutThemeType } from './types'
import {
  clearUserThemeConfig,
  readUserThemeConfig,
  registerAdminLayoutThemeController,
  syncAdminLayoutThemeState,
  unregisterAdminLayoutThemeController,
  writeUserThemeConfig,
} from './themeConfig'
import { getVisibleMenus, getVisibleChildren, getMatchedRootMenu, getMenuTargetPath } from './menu'
import { getTagCacheKey, getTagKeepAliveName, getTagRouteLocation } from './tagCache'

const props = defineProps<AdminLayoutProps>()
defineSlots<{
  tools?: () => unknown
}>()
const slots = useSlots()

const route = useRoute()
const router = useRouter()

const createLocalThemeConfig = (themeConfig?: Partial<AdminLayoutThemeType>) => {
  const storedThemeConfig = readUserThemeConfig()
  const { appName, appLogo, primaryColor, menuBgColor } = themeConfig || {}

  return {
    ...(themeConfig || {}),
    ...storedThemeConfig,
    ...(appName !== undefined ? { appName } : {}),
    ...(appLogo !== undefined ? { appLogo } : {}),
    ...(primaryColor !== undefined ? { primaryColor } : {}),
    ...(menuBgColor !== undefined ? { menuBgColor } : {}),
  }
}

const localThemeConfig = ref<Partial<AdminLayoutThemeType>>(createLocalThemeConfig(props.themeConfig))
const currentTopMenuPathState = ref('')
const headMenuNoShow = ref(false)
const refreshViewStamp = ref(0)
const tagNavListState = ref<AdminLayoutTagItem[]>([])
const refreshingKeepAliveNamesState = ref<string[]>([])
const evictedKeepAliveNamesState = ref<string[]>([])
const MOBILE_BREAKPOINT = 768
const isMobileState = ref(false)
const mobileMenuVisible = ref(false)

const updateMobileState = () => {
  if (typeof window === 'undefined') {
    return
  }
  const nextIsMobile = window.innerWidth <= MOBILE_BREAKPOINT
  if (isMobileState.value && !nextIsMobile) {
    mobileMenuVisible.value = false
  }
  isMobileState.value = nextIsMobile
}

const toggleMobileMenu = () => {
  if (!isMobileState.value) {
    return
  }
  mobileMenuVisible.value = !mobileMenuVisible.value
}

const closeMobileMenu = () => {
  mobileMenuVisible.value = false
}

const isMobile = computed(() => isMobileState.value)
const layoutModeClass = computed(() =>
  isMobileState.value ? 'admin-layout--mobile-shell' : `admin-layout--${resolvedThemeConfig.value.layout}`,
)

const resolvedColorMode = computed(() =>
  resolveThemeMode(localThemeConfig.value.themeStyle, {
    isGrayscale: localThemeConfig.value.isGrayscale,
    isInvert: localThemeConfig.value.isInvert,
  }),
)

const resolvedThemeConfig = computed<Required<AdminLayoutThemeType>>(() => ({
  ...DEFAULT_THEME_CONFIG,
  ...localThemeConfig.value,
  themeStyle: resolvedColorMode.value,
  isGrayscale: resolvedColorMode.value === 'gray',
  isInvert: resolvedColorMode.value === 'weak',
}))

watch(
  () => [resolvedThemeConfig.value.primaryColor, resolvedThemeConfig.value.menuBgColor, resolvedColorMode.value] as const,
  ([primaryColor, menuBgColor, colorMode]) => {
    const cssVars = getPrimaryColorCssVars(primaryColor || DEFAULT_THEME_CONFIG.primaryColor, DEFAULT_THEME_CONFIG.primaryColor)
    const resolvedMenuBgColor = resolveMenuBgColorByMode(
      menuBgColor || DEFAULT_THEME_CONFIG.menuBgColor,
      colorMode,
      DEFAULT_THEME_CONFIG.menuBgColor,
    )
    const menuCssVars = getMenuColorCssVars(resolvedMenuBgColor, DEFAULT_THEME_CONFIG.menuBgColor)
    Object.entries({ ...cssVars, ...menuCssVars }).forEach(([prop, value]) => {
      setCssVar(prop, value)
    })
  },
  { immediate: true },
)

const collectKeepAliveList = (menus: AdminLayoutMenuItem[], result = new Set<string>()) => {
  menus.forEach((item) => {
    const meta = item.meta as Record<string, unknown> | undefined
    if (meta?.keepAlive && item.name) {
      result.add(String(item.name))
    }
    if (item.children?.length) {
      collectKeepAliveList(item.children as AdminLayoutMenuItem[], result)
    }
  })
  return Array.from(result)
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
  return {
    ...cloned,
    cacheKey,
    keepAliveName: getTagKeepAliveName({ ...cloned, cacheKey }),
  }
}

const currentRouteTag = computed<AdminLayoutTagItem>(() =>
  normalizeTagRoute({
    name: route.name,
    query: route.query ? { ...route.query } : undefined,
    params: route.params ? { ...route.params } : undefined,
    meta: route.meta ? { ...(route.meta as Record<string, unknown>) } : undefined,
    path: route.path,
    fullPath: route.fullPath,
  }),
)

const rootMenus = computed(() => getVisibleMenus(props.menus || []) as AdminLayoutMenuItem[])
const resolvedKeepAliveList = computed(() => {
  const refreshingNames = new Set(refreshingKeepAliveNamesState.value)
  const evictedNames = new Set(evictedKeepAliveNamesState.value)
  if (resolvedThemeConfig.value.tagsStyle !== 'hidden') {
    return tagNavListState.value
      .map((item) => item.keepAliveName || getTagKeepAliveName(item))
      .filter((name) => !refreshingNames.has(name) && !evictedNames.has(name))
  }
  return collectKeepAliveList((props.menus || []) as AdminLayoutMenuItem[]).filter(
    (name) => !refreshingNames.has(name) && !evictedNames.has(name),
  )
})

const currentTopMenu = computed(() => {
  const fallback = getMatchedRootMenu(route.path, rootMenus.value)
  if (!currentTopMenuPathState.value) {
    return fallback
  }
  return rootMenus.value.find((item) => item.path === currentTopMenuPathState.value) || fallback
})

const asideMenus = computed(() => {
  const layout = resolvedThemeConfig.value.layout
  if (!['classic', 'columns'].includes(layout)) {
    return rootMenus.value
  }
  const children = getVisibleChildren(currentTopMenu.value) as AdminLayoutMenuItem[]
  if (layout === 'columns') {
    return children.length > 1 ? children : []
  }
  return children.length ? children : []
})

const currentTopMenuPath = computed(() => currentTopMenu.value?.path || '')
const currentTopMenuTitle = computed(() =>
  String((currentTopMenu.value?.meta as Record<string, unknown> | undefined)?.title || currentTopMenu.value?.name || ''),
)

const breadcrumbItems = computed(() => {
  const items = route.matched
    .filter((item) => Boolean((item.meta as Record<string, unknown> | undefined)?.title))
    .map((item) => ({
      path: item.path || route.path,
      title: String((item.meta as Record<string, unknown>).title || ''),
      icon: String((item.meta as Record<string, unknown>).icon || ''),
    }))

  return items.reduce<typeof items>((result, item) => {
    const existedIndex = result.findIndex((current) => current.path === item.path)
    if (existedIndex >= 0) {
      result.splice(existedIndex, 1, item)
      return result
    }
    result.push(item)
    return result
  }, [])
})

const activePath = computed(() => String(((route.meta as Record<string, unknown> | undefined)?.activeMenu as string) || route.path))

const handleMenuSelect = (path: string) => {
  if (path && path !== route.path) {
    router.push(path)
  }
}

const handleRootMenuSelect = (path: string) => {
  const targetMenu = rootMenus.value.find((item) => item.path === path)
  currentTopMenuPathState.value = targetMenu?.path || ''
  const visibleChildren = getVisibleChildren(targetMenu)
  const shouldNavigateDirectly = visibleChildren.length <= 1
  const targetPath = getMenuTargetPath(targetMenu)
  if (shouldNavigateDirectly && targetPath) {
    handleMenuSelect(targetPath)
  }
}

const handleCollapseChange = (collapse: boolean) => {
  updateThemeConfig({ isCollapse: collapse })
}

const normalizeThemePatch = (patch: Partial<AdminLayoutThemeType>) => {
  if (!('themeStyle' in patch) && !('isGrayscale' in patch) && !('isInvert' in patch)) {
    return patch
  }
  const mode = resolveThemeMode(patch.themeStyle ?? resolvedThemeConfig.value.themeStyle, {
    isGrayscale: patch.isGrayscale ?? resolvedThemeConfig.value.isGrayscale,
    isInvert: patch.isInvert ?? resolvedThemeConfig.value.isInvert,
  })
  return {
    ...patch,
    themeStyle: mode,
    isGrayscale: mode === 'gray',
    isInvert: mode === 'weak',
  }
}

const updateThemeConfig = (patch: Partial<AdminLayoutThemeType>) => {
  const normalizedPatch = normalizeThemePatch(patch)
  localThemeConfig.value = { ...localThemeConfig.value, ...normalizedPatch }
  writeUserThemeConfig(localThemeConfig.value)
  props.onThemeConfigChange?.(resolvedThemeConfig.value, normalizedPatch)
}

const resetThemeConfig = () => {
  clearUserThemeConfig()
  localThemeConfig.value = createLocalThemeConfig(props.themeConfig)
  props.onThemeConfigChange?.(resolvedThemeConfig.value, DEFAULT_THEME_CONFIG)
}

const adminLayoutThemeController = registerAdminLayoutThemeController({
  getThemeConfig: () => resolvedThemeConfig.value,
  updateThemeConfig,
  resetThemeConfig,
})

const isAffixTag = (item?: AdminLayoutTagItem) => Boolean((item?.meta as Record<string, unknown> | undefined)?.isAffix)

const isMatchedTag = (item: AdminLayoutTagItem, value: string) => {
  if (!value) {
    return false
  }
  return item.cacheKey === value || item.path === value || item.fullPath === value
}

const addRefreshingKeepAliveName = (name: string) => {
  if (!name || refreshingKeepAliveNamesState.value.includes(name)) {
    return
  }
  refreshingKeepAliveNamesState.value = [...refreshingKeepAliveNamesState.value, name]
}

const removeRefreshingKeepAliveName = (name: string) => {
  if (!name) {
    return
  }
  refreshingKeepAliveNamesState.value = refreshingKeepAliveNamesState.value.filter((item) => item !== name)
}

const addEvictedKeepAliveName = (name: string) => {
  if (!name || evictedKeepAliveNamesState.value.includes(name)) {
    return
  }
  evictedKeepAliveNamesState.value = [...evictedKeepAliveNamesState.value, name]
}

const removeEvictedKeepAliveName = (name: string) => {
  if (!name) {
    return
  }
  evictedKeepAliveNamesState.value = evictedKeepAliveNamesState.value.filter((item) => item !== name)
}

const getTagKeepAliveNameValue = (item: AdminLayoutTagItem) => item.keepAliveName || getTagKeepAliveName(item)

const evictTagKeepAlive = (list: AdminLayoutTagItem[]) => {
  list.forEach((item) => {
    addEvictedKeepAliveName(getTagKeepAliveNameValue(item))
  })
}

const cleanupKeepAliveNameStates = (list: AdminLayoutTagItem[]) => {
  const keepAliveNameSet = new Set(list.map((item) => getTagKeepAliveNameValue(item)))
  refreshingKeepAliveNamesState.value = refreshingKeepAliveNamesState.value.filter((item) => keepAliveNameSet.has(item))
}

const refreshCurrentView = (path: string) => {
  const targetTag = tagNavListState.value.find((item) => isMatchedTag(item, path))
  const isCurrentTag = path === route.path || path === route.fullPath || path === currentRouteTag.value.cacheKey
  if (!isCurrentTag && !targetTag) {
    return
  }
  if (resolvedThemeConfig.value.tagsStyle === 'hidden') {
    refreshViewStamp.value += 1
    return
  }
  const currentTag = tagNavListState.value.find((item) => isMatchedTag(item, currentRouteTag.value.cacheKey || '')) || currentRouteTag.value
  const resolvedTargetTag = isCurrentTag ? currentTag : targetTag
  if (!resolvedTargetTag) {
    return
  }
  const keepAliveName = resolvedTargetTag.keepAliveName || getTagKeepAliveName(resolvedTargetTag)
  if (!isCurrentTag) {
    addEvictedKeepAliveName(keepAliveName)
    return
  }
  removeEvictedKeepAliveName(keepAliveName)
  addRefreshingKeepAliveName(keepAliveName)
  void nextTick()
    .then(() => {
      refreshViewStamp.value += 1
      return nextTick()
    })
    .finally(() => {
      removeRefreshingKeepAliveName(keepAliveName)
    })
}

const cloneTagRoute = (target: AdminLayoutTagItem): AdminLayoutTagItem => normalizeTagRoute(target)

const getNewTagList = (list: AdminLayoutTagItem[], nextRoute: AdminLayoutTagItem) => {
  const next = cloneTagRoute(nextRoute)
  const result = (list || []).map((item) => cloneTagRoute(item))
  const index = result.findIndex((item) => item.cacheKey === next.cacheKey)
  if (index >= 0) {
    result.splice(index, 1, next)
  } else {
    result.push(next)
  }
  return result
}

const setInternalTagNavList = (list: AdminLayoutTagItem[]) => {
  const normalizedList = (list || []).map((item) => cloneTagRoute(item))
  tagNavListState.value = normalizedList
  cleanupKeepAliveNameStates(normalizedList)
}

const updateTagNavList = (list: AdminLayoutTagItem[]) => {
  const currentList = tagNavListState.value.map((item) => cloneTagRoute(item))
  const normalizedList = (list || []).map((item) => cloneTagRoute(item))
  const nextCacheKeySet = new Set(normalizedList.map((item) => item.cacheKey))
  const removedTags = currentList.filter((item) => !nextCacheKeySet.has(item.cacheKey))
  evictTagKeepAlive(
    removedTags.map((item) => ({
      ...item,
      meta: {
        ...(item.meta || {}),
        keepAlive: false,
      },
    })),
  )
  setInternalTagNavList(normalizedList)
}

const getFallbackTagPath = (list: AdminLayoutTagItem[], cacheKey: string) => {
  const index = list.findIndex((item) => isMatchedTag(item, cacheKey))
  if (index < 0) {
    return ''
  }
  return getTagRouteLocation(list[index + 1] || list[index - 1] || { path: '', fullPath: '' })
}

const closeTag = (cacheKey: string) => {
  if (!cacheKey) {
    return
  }
  const currentList = tagNavListState.value.map((item) => cloneTagRoute(item))
  const currentTag = currentList.find((item) => isMatchedTag(item, cacheKey))
  if (!currentTag || isAffixTag(currentTag)) {
    return
  }
  const fallbackPath = getFallbackTagPath(currentList, cacheKey)
  const nextList = currentList.filter((item) => !isMatchedTag(item, cacheKey))
  updateTagNavList(nextList)
  if (currentRouteTag.value.cacheKey === cacheKey) {
    const targetPath = fallbackPath || getTagRouteLocation(nextList[0] || { path: '', fullPath: '' })
    if (targetPath && targetPath !== route.fullPath) {
      router.push(targetPath)
    }
  }
}

const syncRouteState = () => {
  currentTopMenuPathState.value = getMatchedRootMenu(route.path, rootMenus.value)?.path || ''
  removeEvictedKeepAliveName(currentRouteTag.value.keepAliveName || getTagKeepAliveName(currentRouteTag.value))
  setInternalTagNavList(getNewTagList(tagNavListState.value, currentRouteTag.value))
}

// Provide Admin Layout Context
provideAdminLayoutContext({
  themeConfig: computed(() => resolvedThemeConfig.value),
  headerSlot: slots.tools,
  isMobile,
  mobileMenuVisible,
  menus: computed(() => (props.menus || []) as AdminLayoutMenuItem[]),
  rootMenus,
  asideMenus,
  isShowTagNav: computed(() => resolvedThemeConfig.value.tagsStyle !== 'hidden'),
  tagNavList: computed(() => tagNavListState.value),
  userInfo: computed(() => props.userInfo || {}),
  keepAliveList: resolvedKeepAliveList,
  refreshViewKey: computed(() => refreshViewStamp.value),
  breadcrumbItems,
  activePath,
  currentTopMenuPath,
  currentTopMenuTitle,
  headMenuNoShow,
  handleMenuSelect,
  handleRootMenuSelect,
  handleCollapseChange,
  toggleMobileMenu,
  closeMobileMenu,
  updateThemeConfig,
  updateTagNavList,
  refreshCurrentView,
  resetThemeConfig,
  closeTag,
  userOptions: computed(() => props.userOptions || []),
})

onMounted(() => {
  updateMobileState()
  window.addEventListener('resize', updateMobileState)
})

onBeforeUnmount(() => {
  unregisterAdminLayoutThemeController(adminLayoutThemeController)
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updateMobileState)
  }
})

watch(
  () => route.fullPath,
  () => {
    syncRouteState()
    if (isMobileState.value) {
      closeMobileMenu()
    }
  },
  { immediate: true },
)

watch(
  () => resolvedThemeConfig.value.primaryColor,
  (value) => {
    changePrimaryColor(value || DEFAULT_THEME_CONFIG.primaryColor)
  },
  { immediate: true },
)

watch(
  resolvedThemeConfig,
  (value) => {
    syncAdminLayoutThemeState(value)
  },
  { deep: true, immediate: true },
)

watch(
  resolvedColorMode,
  (value) => {
    applyThemeMode(value)
  },
  { immediate: true },
)

watch(
  rootMenus,
  () => {
    currentTopMenuPathState.value = getMatchedRootMenu(route.path, rootMenus.value)?.path || ''
  },
  { immediate: true },
)

watch(
  () => props.themeConfig,
  (value) => {
    localThemeConfig.value = createLocalThemeConfig(value)
  },
  { deep: true, immediate: true },
)
</script>

<style lang="scss">
@use './layout.scss';
</style>
