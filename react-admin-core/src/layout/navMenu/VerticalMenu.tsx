import { Menu } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { useAdminLayoutContext } from '../context'
import { buildMenuItems, findOpenKeysByPath } from './buildMenuItems'

/**
 * 纵向菜单。
 * 手风琴模式（isUniqueOpened）只保留一个展开项；折叠时清空展开项，
 * 由 antd 以悬浮子菜单呈现。
 */
export function VerticalMenu() {
  const { asideMenus, rootMenus, activePath, currentTopMenuPath, themeConfig, handleMenuSelect, isMobile } = useAdminLayoutContext()

  const menuItems = useMemo(() => (isMobile ? rootMenus : asideMenus), [isMobile, rootMenus, asideMenus])
  const parentPath = isMobile ? '' : ['classic', 'columns'].includes(themeConfig.layout) ? currentTopMenuPath : ''
  const collapsed = isMobile ? false : Boolean(themeConfig.isCollapse)

  const items = useMemo(() => buildMenuItems(menuItems, parentPath), [menuItems, parentPath])
  const [openKeys, setOpenKeys] = useState<string[]>(() => findOpenKeysByPath(menuItems, activePath, parentPath))

  // 路由变化时自动展开当前层级。
  useEffect(() => {
    setOpenKeys(collapsed ? [] : findOpenKeysByPath(menuItems, activePath, parentPath))
  }, [activePath, menuItems, parentPath, collapsed])

  const handleOpenChange = (keys: string[]) => {
    if (!themeConfig.isUniqueOpened) {
      setOpenKeys(keys)
      return
    }
    // 手风琴：只保留最后打开的那一项。
    const latest = keys.find((key) => !openKeys.includes(key))
    setOpenKeys(latest ? [latest] : keys)
  }

  return (
    <Menu
      className={`admin-layout-menu admin-layout-menu--vertical is-${themeConfig.columnsAsideStyle}${isMobile ? ' is-mobile-menu' : ''}`}
      mode="inline"
      theme={themeConfig.themeStyle === 'dark' ? 'dark' : 'light'}
      items={items}
      selectedKeys={[activePath]}
      openKeys={openKeys}
      inlineCollapsed={collapsed}
      onOpenChange={handleOpenChange}
      onClick={({ key }) => handleMenuSelect(String(key))}
    />
  )
}

export default VerticalMenu
