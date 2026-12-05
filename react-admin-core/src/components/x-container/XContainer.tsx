import type { CSSProperties, ReactNode } from 'react'
import { XIcon } from '../x-icon'

export interface XContainerProps {
  /** 标题；提供 onBack 时标题与返回按钮一起显示 */
  title?: string
  /** 去掉内边距与边框 */
  noPadding?: boolean
  /** 抵消父级 20px 内边距 */
  noMargin?: boolean
  /** 撑满可视高度 */
  full?: boolean
  /** 头部右侧内容 */
  extra?: ReactNode
  /** 头部整块替换；优先级高于 title/extra */
  header?: ReactNode
  className?: string
  style?: CSSProperties
  children?: ReactNode
  /** 提供该回调即显示返回按钮 */
  onBack?: () => void
}

/**
 * 内容容器：可选返回栏 + 卡片式边框。
 * 与 Vue 版的 padding/height/margin 计算保持一致。
 */
export function XContainer(props: XContainerProps) {
  const { title, noPadding, noMargin, full, extra, header, className = '', style, children, onBack } = props
  const showBack = typeof onBack === 'function'

  const containerStyle: CSSProperties = {
    padding: noPadding ? 0 : 20,
    borderWidth: noPadding ? 0 : 1,
    height: full ? 'calc(100vh - 60px)' : 'auto',
    margin: noMargin ? -20 : undefined,
    paddingTop: showBack ? 8 : 20,
    ...style,
  }

  return (
    <div className={`x-container${className ? ` ${className}` : ''}`} style={containerStyle}>
      {header ? (
        header
      ) : (
        <>
          {(showBack || title || extra) && (
            <div className="x-container__header" style={{ paddingLeft: noPadding ? 20 : 0 }}>
              {(showBack || title) && (
                <div className="x-container__page-header">
                  {showBack && (
                    <button type="button" className="x-container__back" onClick={onBack} aria-label="返回">
                      <XIcon name="ep:arrow-left" size={16} />
                    </button>
                  )}
                  <span className="x-container__title">{title}</span>
                </div>
              )}
              {extra}
            </div>
          )}
        </>
      )}
      {children}
    </div>
  )
}

export default XContainer
