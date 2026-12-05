import type { ReactNode } from 'react'
import { AdminAside } from '../components/AdminAside'
import { AdminColumnsAside } from '../components/AdminColumnsAside'
import { AdminHeader } from '../components/AdminHeader'
import { AdminMain } from '../components/AdminMain'
import { useAdminLayoutContext } from '../context'
import { AdminTagsView } from '../navBars/AdminTagsView'

/** 分栏布局：最左侧一级分类图标栏 + 二级菜单栏 + 内容区。 */
export default function ColumnsShell({ children }: { children?: ReactNode }) {
  const { themeConfig, isShowTagNav } = useAdminLayoutContext()
  const scrollingHeader = (
    <>
      <AdminHeader />
      {isShowTagNav && <AdminTagsView />}
    </>
  )

  return (
    <div className="admin-layout admin-layout--columns">
      <AdminColumnsAside />
      <div className="admin-layout__columns-wrap">
        <AdminAside />
        <div className="admin-layout__body admin-layout__backtop">
          {themeConfig.isFixedHeader && <AdminHeader />}
          {themeConfig.isFixedHeader && isShowTagNav && <AdminTagsView />}
          <AdminMain headerContent={themeConfig.isFixedHeader ? undefined : scrollingHeader}>{children}</AdminMain>
        </div>
      </div>
    </div>
  )
}
