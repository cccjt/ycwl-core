import type { ReactNode } from 'react'
import { AdminAside } from '../components/AdminAside'
import { AdminHeader } from '../components/AdminHeader'
import { AdminMain } from '../components/AdminMain'
import { useAdminLayoutContext } from '../context'
import { AdminTagsView } from '../navBars/AdminTagsView'

/** 默认布局：左侧菜单 + 顶部导航（可按 isFixedHeader 固定在顶部或随内容滚动）。 */
export default function DefaultsShell({ children }: { children?: ReactNode }) {
  const { themeConfig, isShowTagNav } = useAdminLayoutContext()
  const scrollingHeader = (
    <>
      <AdminHeader />
      {isShowTagNav && <AdminTagsView />}
    </>
  )

  return (
    <div className="admin-layout admin-layout--defaults">
      <AdminAside />
      <div className="admin-layout__body admin-layout__backtop">
        {themeConfig.isFixedHeader && <AdminHeader />}
        {themeConfig.isFixedHeader && isShowTagNav && <AdminTagsView />}
        <AdminMain headerContent={themeConfig.isFixedHeader ? undefined : scrollingHeader}>{children}</AdminMain>
      </div>
    </div>
  )
}
