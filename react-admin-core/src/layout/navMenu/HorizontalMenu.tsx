import { Menu } from 'antd'
import { useMemo } from 'react'
import { useAdminLayoutContext } from '../context'
import { buildMenuItems } from './buildMenuItems'

/** 顶部横向菜单：只渲染一级，子项以下拉方式展开。 */
export function HorizontalMenu() {
  const { rootMenus, activePath, handleMenuSelect } = useAdminLayoutContext()
  const items = useMemo(() => buildMenuItems(rootMenus), [rootMenus])

  return (
    <Menu
      className="admin-layout-menu admin-layout-menu--horizontal"
      mode="horizontal"
      items={items}
      selectedKeys={[activePath]}
      onClick={({ key }) => handleMenuSelect(String(key))}
      disabledOverflow={false}
    />
  )
}

export default HorizontalMenu
