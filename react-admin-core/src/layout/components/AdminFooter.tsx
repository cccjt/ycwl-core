import { useAdminLayoutContext } from '../context'

/** 页脚：应用名 + 当前年份。 */
export function AdminFooter() {
  const { themeConfig } = useAdminLayoutContext()
  return (
    <footer className="admin-layout-footer">
      <span>{themeConfig.appName || '后台管理系统'}</span>
      <span>© {new Date().getFullYear()}</span>
    </footer>
  )
}

export default AdminFooter
