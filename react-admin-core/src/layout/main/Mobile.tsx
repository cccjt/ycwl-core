import type { ReactNode } from 'react'
import { AdminHeader } from '../components/AdminHeader'
import { AdminMain } from '../components/AdminMain'
import { AdminMobileMenuDrawer } from '../components/AdminMobileMenuDrawer'
import { useAdminLayoutContext } from '../context'
import { AdminTagsView } from '../navBars/AdminTagsView'

/** 移动端布局：无侧边栏，菜单以抽屉形式展开。 */
export default function MobileShell({ children }: { children?: ReactNode }) {
  const { isShowTagNav } = useAdminLayoutContext()

  return (
    <div className="admin-layout admin-layout--mobile-shell">
      <AdminHeader />
      {isShowTagNav && <AdminTagsView />}
      <AdminMain>{children}</AdminMain>
      <AdminMobileMenuDrawer />
    </div>
  )
}
