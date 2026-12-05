import type { ReactNode } from 'react'
import { AdminHeader } from '../components/AdminHeader'
import { AdminMain } from '../components/AdminMain'
import { useAdminLayoutContext } from '../context'
import { AdminTagsView } from '../navBars/AdminTagsView'

/** 横向布局：只有顶部横向菜单，内容全宽。 */
export default function TransverseShell({ children }: { children?: ReactNode }) {
  const { themeConfig, isShowTagNav } = useAdminLayoutContext()
  const scrollingHeader = (
    <>
      <AdminHeader />
      {isShowTagNav && <AdminTagsView />}
    </>
  )

  return (
    <div className="admin-layout admin-layout--transverse admin-layout__backtop">
      {themeConfig.isFixedHeader && <AdminHeader />}
      {themeConfig.isFixedHeader && isShowTagNav && <AdminTagsView />}
      <AdminMain headerContent={themeConfig.isFixedHeader ? undefined : scrollingHeader}>{children}</AdminMain>
    </div>
  )
}
