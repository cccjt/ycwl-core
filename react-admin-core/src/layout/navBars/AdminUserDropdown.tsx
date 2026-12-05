import { Dropdown } from 'antd'
import { XIcon } from '../../components/x-icon'
import { useAdminLayoutContext } from '../context'

/** 用户区：角色标签 + 用户名 + 下拉菜单。 */
export function AdminUserDropdown() {
  const { userInfo, isMobile, userOptions } = useAdminLayoutContext()
  const displayName = String(userInfo.realName || userInfo.username || '管理员')

  const items = userOptions.map((item, index) => ({
    key: `${item.label}-${index}`,
    label: item.label,
    type: 'item' as const,
    onClick: item.onClick,
    ...(item.divided ? { className: 'admin-layout-user__item--divided' } : {}),
  }))

  const trigger = (
    <div className="admin-layout-user">
      <XIcon name="ep:user" size={16} />
      {userInfo.roleTitle && !isMobile && <div className="admin-layout-user__role">{String(userInfo.roleTitle)}</div>}
      <div className="admin-layout-user__name">{displayName}</div>
      <XIcon name="ep:arrow-down" size={12} />
    </div>
  )

  if (items.length === 0) return trigger

  return (
    <Dropdown menu={{ items }} trigger={['hover']} placement="bottomRight">
      {trigger}
    </Dropdown>
  )
}

export default AdminUserDropdown
