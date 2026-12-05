import type { MenuProps } from 'antd'
import type { ReactNode } from 'react'
import { XIcon } from '../../components/x-icon'
import { getMenuMeta, getMenuItemPath, getMenuTargetPath, getVisibleChildren, getVisibleMenus } from '../menu'
import type { AdminLayoutMenuItem } from '../types'

type MenuItem = NonNullable<MenuProps['items']>[number]

/** 菜单标题：优先 meta.title，其次 name，最后退化为路径。 */
const resolveLabel = (item: AdminLayoutMenuItem): string => String(getMenuMeta(item)?.title || item.name || item.path || '')

/** 图标：当前项没有时用第一个可见子项的图标（与 Vue 版一致）。 */
const resolveIcon = (item: AdminLayoutMenuItem, children: AdminLayoutMenuItem[]): ReactNode => {
  const icon = getMenuMeta(item)?.icon || getMenuMeta(children[0])?.icon
  return icon ? <XIcon name={String(icon)} className="admin-layout-menu__icon" size={16} /> : undefined
}

/**
 * 菜单数据 → antd Menu items。
 * 只有一个可见子项时不渲染子菜单，直接指向子项路径，避免出现单层折叠。
 */
export function buildMenuItems(list: AdminLayoutMenuItem[], parentPath = ''): MenuItem[] {
  return getVisibleMenus(list).map((item) => {
    const itemPath = getMenuItemPath(item, parentPath)
    const children = getVisibleChildren(item)
    const label = resolveLabel(item)
    const icon = resolveIcon(item, children)

    if (children.length > 1) {
      return {
        key: itemPath,
        icon,
        label,
        children: buildMenuItems(children, itemPath),
      } as MenuItem
    }

    return {
      key: getMenuTargetPath(item, parentPath),
      icon,
      label,
    } as MenuItem
  })
}

/** 找当前路径所在的父级菜单链，用于默认展开。 */
export function findOpenKeysByPath(list: AdminLayoutMenuItem[], path: string, parentPath = ''): string[] {
  for (const item of list) {
    const itemPath = getMenuItemPath(item, parentPath)
    const children = getVisibleChildren(item)
    if (children.length > 1) {
      const childOpenKeys = findOpenKeysByPath(children, path, itemPath)
      if (childOpenKeys.length > 0 || path === itemPath || path.startsWith(`${itemPath}/`)) {
        return [itemPath, ...childOpenKeys]
      }
    } else if (path === getMenuTargetPath(item, parentPath) || path.startsWith(`${itemPath}/`)) {
      return parentPath ? [parentPath] : []
    }
  }
  return []
}
