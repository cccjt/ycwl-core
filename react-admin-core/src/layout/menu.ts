import type { AdminLayoutMenuItem } from './types'
import type { AdminRouteMeta } from '../utils/permission'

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

/** 统一取 meta：优先 meta，其次 react-router 的 handle。 */
export const getMenuMeta = (item?: AdminLayoutMenuItem): AdminRouteMeta | undefined =>
  (item?.meta || item?.handle) as AdminRouteMeta | undefined

export const isHiddenMenu = (item?: AdminLayoutMenuItem) => getMenuMeta(item)?.hidden === true

export const getVisibleChildren = (item?: AdminLayoutMenuItem): AdminLayoutMenuItem[] =>
  (item?.children || []).filter((child) => !isHiddenMenu(child))

/** 递归判断菜单项是否有可见子菜单。 */
export const hasVisibleDescendant = (item?: AdminLayoutMenuItem): boolean => {
  if (!item?.children) {
    return true
  }
  return item.children.some((child) => {
    if (isHiddenMenu(child)) return false
    return hasVisibleDescendant(child)
  })
}

export const getVisibleMenus = (list: AdminLayoutMenuItem[]): AdminLayoutMenuItem[] =>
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

export const getMenuItemPath = (item?: AdminLayoutMenuItem, parentPath = ''): string => {
  if (!item) {
    return ''
  }
  return resolveMenuPath(parentPath, item.path || '')
}

export const getSingleVisibleChild = (item?: AdminLayoutMenuItem) => {
  const visibleChildren = getVisibleChildren(item)
  return visibleChildren.length === 1 ? visibleChildren[0] : undefined
}

/** 只有一个可见子项时直接跳到子项，避免出现无意义的单层折叠菜单。 */
export const getMenuTargetPath = (item?: AdminLayoutMenuItem, parentPath = ''): string => {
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

export const shouldShowSubMenu = (item?: AdminLayoutMenuItem) => getVisibleChildren(item).length > 1

export const isMenuPathMatch = (currentPath: string, targetPath: string): boolean => {
  if (!targetPath) {
    return false
  }
  if (targetPath === '/') {
    return currentPath === '/'
  }
  return currentPath === targetPath || currentPath.startsWith(`${targetPath}/`)
}

const hasMenuPathMatch = (path: string, item?: AdminLayoutMenuItem, parentPath = ''): boolean => {
  if (!item) {
    return false
  }
  const itemPath = getMenuItemPath(item, parentPath)
  if (isMenuPathMatch(path, itemPath)) {
    return true
  }
  return getVisibleChildren(item).some((child) => hasMenuPathMatch(path, child, itemPath))
}

export const getMatchedRootMenu = (path: string, menus: AdminLayoutMenuItem[]): AdminLayoutMenuItem | undefined => {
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

/** 菜单扁平化：用于全局菜单搜索。 */
export const flattenMenus = (
  list: AdminLayoutMenuItem[],
  acc: { path: string; title: string; icon?: string }[] = [],
  parentPath = '',
): { path: string; title: string; icon?: string }[] => {
  list.forEach((item) => {
    const meta = getMenuMeta(item)
    const itemPath = getMenuItemPath(item, parentPath)
    if (itemPath && meta?.title && meta.hidden !== true) {
      acc.push({ path: itemPath, title: String(meta.title), icon: meta.icon })
    }
    if (item.children?.length) {
      flattenMenus(item.children, acc, itemPath)
    }
  })
  return acc
}

/** 由菜单推导面包屑：当前路径匹配链的标题集合。 */
export const buildBreadcrumbByPath = (path: string, menus: AdminLayoutMenuItem[]): { path: string; title: string; icon?: string }[] => {
  const walk = (list: AdminLayoutMenuItem[], parentPath = ''): { path: string; title: string; icon?: string }[] => {
    for (const item of list) {
      const itemPath = getMenuItemPath(item, parentPath)
      const meta = getMenuMeta(item)
      const self = meta?.title ? [{ path: itemPath, title: String(meta.title), icon: meta.icon }] : []
      if (itemPath === path) return self
      if (isMenuPathMatch(path, itemPath) && item.children?.length) {
        const childChain = walk(getVisibleChildren(item), itemPath)
        if (childChain.length > 0) return [...self, ...childChain]
      }
    }
    return []
  }
  const chain = walk(getVisibleMenus(menus))
  return chain.length > 0 ? chain : []
}
