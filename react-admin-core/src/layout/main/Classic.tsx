import type { ReactNode } from 'react'
import { AdminAside } from '../components/AdminAside'
import { AdminHeader } from '../components/AdminHeader'
import { AdminMain } from '../components/AdminMain'
import { useAdminLayoutContext } from '../context'
import { AdminTagsView } from '../navBars/AdminTagsView'

/** 经典布局：顶部通栏导航 + 下方左侧菜单。 */
export default function ClassicShell({ children }: { children?: ReactNode }) {
  const { isShowTagNav } = useAdminLayoutContext()

  return (
    <div className="admin-layout admin-layout--classic">
      <AdminHeader />
      <div className="admin-layout__classic-body">
        <AdminAside />
        <div className="admin-layout__body admin-layout__backtop">
          {isShowTagNav && <AdminTagsView />}
          <AdminMain>{children}</AdminMain>
        </div>
      </div>
    </div>
  )
}
