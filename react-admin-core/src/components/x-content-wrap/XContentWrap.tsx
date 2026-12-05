import { Card, Tooltip } from 'antd'
import type { CSSProperties, ReactNode } from 'react'
import { XIcon } from '../x-icon'

export interface XContentWrapProps {
  /** 卡片标题 */
  title?: string
  /** 标题旁的提示信息（悬浮显示） */
  message?: string
  /** 头部右侧内容 */
  extra?: ReactNode
  className?: string
  style?: CSSProperties
  bodyStyle?: CSSProperties
  children?: ReactNode
}

/**
 * 内容卡片：标题 + 说明气泡，替代 Vue 版 el-card + el-tooltip 组合。
 * 卡片本身不绘制边框阴影，交由业务页面控制。
 */
export function XContentWrap(props: XContentWrapProps) {
  const { title, message, extra, className = '', style, bodyStyle, children } = props

  return (
    <Card
      className={`admin-content-wrap${className ? ` ${className}` : ''}`}
      style={style}
      styles={{ body: bodyStyle }}
      title={
        title || message ? (
          <div className="admin-content-wrap__header">
            {title && <span className="admin-content-wrap__title">{title}</span>}
            {message && (
              <Tooltip title={<div style={{ maxWidth: 200 }}>{message}</div>} placement="right" color="#303030">
                <XIcon name="ep:question-filled" size={14} className="admin-content-wrap__tip" />
              </Tooltip>
            )}
          </div>
        ) : undefined
      }
      extra={extra}
    >
      {children}
    </Card>
  )
}

export default XContentWrap
