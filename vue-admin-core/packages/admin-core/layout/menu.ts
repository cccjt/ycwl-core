import type { RouteRecordRaw } from 'vue-router'

const normalizeMenuPath = (path: string): string => {
  if (!path) {
    return ''
  }
  const normalized = path.replace(/\/+/g, '/')
  if (normalized !== '/' && normalized.endsWith('/')) {
    return normalized.slice(0, -1)
  }
  return normalized
}

export const isHiddenMenu = (item?: RouteRecordRaw) => (item?.meta as Record<string, unknown> | undefined)?.hidden === true

export const getVisibleChildren = (item?: RouteRecordRaw) => (item?.children || []).filter((child) => !isHiddenMenu(child))

/** 递归判断菜单项是否有可见的子菜单（children 为空数组或递归过滤后为空则返回 false） */
export const hasVisibleDescendant = (item?: RouteRecordRaw): boolean => {
  if (!item?.children) {
    return true // 没有 children 属性，作为叶子节点显示
  }
  return item.children.some((child) => {
    if (isHiddenMenu(child)) return false
    return hasVisibleDescendant(child)
  })
}

export const getVisibleMenus = (list: RouteRecordRaw[]) =>
  list.filter((item) => {
    if (!item.path || isHiddenMenu(item)) {
      return false
    }
    return hasVisibleDescendant(item)
  })

export const resolveMenuPath = (parentPath = '', routePath = ''): string => {
  if (!routePath) {
    return normalizeMenuPath(parentPath)
  }
  if (routePath.startsWith('/')) {
    return normalizeMenuPath(routePath)
  }
  if (!parentPath || parentPath === '/') {
    return normalizeMenuPath(`/${routePath}`)
  }
  return normalizeMenuPath(`${parentPath}/${routePath}`)
}

export const getMenuItemPath = (item?: RouteRecordRaw, parentPath = ''): string => {
  if (!item) {
    return ''
  }
  return resolveMenuPath(parentPath, item.path || '')
}

export const getSingleVisibleChild = (item?: RouteRecordRaw) => {
  const visibleChildren = getVisibleChildren(item)
  return visibleChildren.length === 1 ? visibleChildren[0] : undefined
}

export const getMenuTargetPath = (item?: RouteRecordRaw, parentPath = ''): string => {
  if (!item) {
    return ''
  }
  const itemPath = getMenuItemPath(item, parentPath)
  const singleVisibleChild = getSingleVisibleChild(item)
  if (singleVisibleChild) {
    return getMenuItemPath(singleVisibleChild, itemPath)
  }
  return itemPath
}

export const shouldShowSubMenu = (item?: RouteRecordRaw) => getVisibleChildren(item).length > 1

export const isMenuPathMatch = (currentPath: string, targetPath: string): boolean => {
  if (!targetPath) {
    return false
  }
  if (targetPath === '/') {
    return currentPath === '/'
  }
  return currentPath === targetPath || currentPath.startsWith(`${targetPath}/`)
}

const hasMenuPathMatch = (path: string, item?: RouteRecordRaw, parentPath = ''): boolean => {
  if (!item) {
    return false
  }
  const itemPath = getMenuItemPath(item, parentPath)
  if (isMenuPathMatch(path, itemPath)) {
    return true
  }
  return getVisibleChildren(item).some((child) => hasMenuPathMatch(path, child, itemPath))
}

export const getMatchedRootMenu = (path: string, menus: RouteRecordRaw[]) => {
  for (const item of menus) {
    if (!item.path) {
      continue
    }
    if (hasMenuPathMatch(path, item)) {
      return item
    }
  }
  return menus[0]
}
