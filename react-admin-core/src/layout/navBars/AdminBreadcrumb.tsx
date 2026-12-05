import { Breadcrumb } from 'antd'
import { XIcon } from '../../components/x-icon'
import { useAdminLayoutContext } from '../context'

/** 面包屑：可折叠侧边栏的布局在首位显示折叠开关。 */
export function AdminBreadcrumb() {
  const { breadcrumbItems, themeConfig, handleCollapseChange } = useAdminLayoutContext()
  const showCollapse = ['defaults', 'columns'].includes(themeConfig.layout)

  return (
    <div className="admin-layout-breadcrumb">
      {showCollapse && (
        <button
          type="button"
          className="admin-layout-breadcrumb__toggle"
          aria-label={themeConfig.isCollapse ? '展开菜单' : '折叠菜单'}
          onClick={() => handleCollapseChange(!themeConfig.isCollapse)}
        >
          <XIcon name={themeConfig.isCollapse ? 'ep:expand' : 'ep:fold'} size={18} />
        </button>
      )}
      <Breadcrumb
        separator="/"
        items={breadcrumbItems.map((item, index) => ({
          title: (
            <span className={`admin-layout-breadcrumb__label${index === breadcrumbItems.length - 1 ? ' is-current' : ''}`}>
              {themeConfig.isBreadcrumbIcon && item.icon && <XIcon name={item.icon} size={14} className="admin-layout-breadcrumb__icon" />}
              <span>{item.title}</span>
            </span>
          ),
        }))}
      />
    </div>
  )
}

export default AdminBreadcrumb
