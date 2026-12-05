import { XIcon } from '../../components/x-icon'
import { useAdminLayoutContext } from '../context'

/**
 * 标签导航。
 * React 版不缓存页面实例（无 keep-alive），标签承担「已访问页面 + 快速返回」职责，
 * 关闭当前标签时自动跳到相邻标签，避免停留在空白页。
 */
export function AdminTagsView() {
  const { tagNavList, themeConfig, closeTag, activePath, refreshCurrentView, navigate } = useAdminLayoutContext()

  if (tagNavList.length === 0) return null

  const isAffix = (meta?: Record<string, unknown>) => Boolean(meta?.isAffix)

  return (
    <div className="admin-layout-tags-view">
      <div className={`admin-layout-tags-view__list ${themeConfig.tagsStyle}`}>
        {tagNavList.map((item) => {
          const title = String((item.meta as Record<string, unknown> | undefined)?.title || item.name || item.path)
          const active = item.path === activePath || item.fullPath === activePath
          return (
            <div
              key={item.cacheKey || item.path}
              className={`admin-layout-tags-view__item${active ? ' is-active' : ''}`}
              onClick={() => {
                const target = item.fullPath || item.path
                if (target) navigate(target)
              }}
            >
              <span className="admin-layout-tags-view__label">{title}</span>
              {!isAffix(item.meta as Record<string, unknown> | undefined) && (
                <XIcon
                  name="ep:close"
                  size={14}
                  button
                  className="admin-layout-tags-view__close"
                  onClick={(event) => {
                    event.stopPropagation()
                    closeTag(item.cacheKey || item.path)
                  }}
                />
              )}
            </div>
          )
        })}
        <XIcon
          name="ep:refresh"
          size={14}
          button
          className="admin-layout-tags-view__refresh"
          onClick={() => refreshCurrentView(tagNavList[tagNavList.length - 1]?.fullPath || '')}
        />
      </div>
    </div>
  )
}

export default AdminTagsView
