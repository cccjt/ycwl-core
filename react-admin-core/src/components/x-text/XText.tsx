import type { CSSProperties, ReactNode } from 'react'

export interface XTextProps {
  /** 文本内容；提供 children 时以 children 为准 */
  content?: string
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

/**
 * 文本容器。
 * Vue 版此处是占位实现；React 版保留同名导出并补成可直接使用的文本块，
 * 不影响任何既有调用方式（children 优先级最高）。
 */
export function XText(props: XTextProps) {
  const { content, className = '', style, children } = props
  return (
    <div className={`x-text${className ? ` ${className}` : ''}`} style={style}>
      {children ?? content}
    </div>
  )
}

export default XText
