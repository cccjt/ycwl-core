import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'
import { useAdminLayoutContext } from '../context'
import { AdminFooter } from './AdminFooter'

export interface AdminMainProps {
  /** 非固定头部时，头部与标签页随内容一起滚动 */
  headerContent?: ReactNode
  children?: ReactNode
}

/**
 * 内容区：唯一滚动容器。
 * refreshViewKey 变化时通过 key 重新挂载内容，实现「刷新当前页」。
 */
export function AdminMain({ headerContent, children }: AdminMainProps) {
  const { refreshViewKey, themeConfig, activePath } = useAdminLayoutContext()
  const scrollRef = useRef<HTMLDivElement>(null)

  // 路由变化后回到顶部，避免沿用上一个页面的滚动位置。
  // 直接写 scrollTop 而不是 scrollTo，兼容部分嵌入式 WebView 与测试环境。
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }, [activePath])

  return (
    <main className="admin-layout-main">
      <div ref={scrollRef} className="admin-layout-main__scrollbar">
        {headerContent}
        <div className="admin-layout-main__content" key={refreshViewKey}>
          {children}
        </div>
        {themeConfig.isFooter && <AdminFooter />}
      </div>
    </main>
  )
}

export default AdminMain
