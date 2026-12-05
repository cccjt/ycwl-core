import { Tooltip } from 'antd'
import type { CSSProperties, ReactNode } from 'react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export interface XOverflowTooltipProps {
  /** 纯文本内容；有 children 时优先渲染 children */
  text?: string
  /** 最多显示行数，超出省略并在悬浮时显示完整内容 */
  lines?: number
  /** 气泡最大宽度 */
  tooltipMaxWidth?: number | string
  placement?: 'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end' | 'left' | 'right'
  /** 强制关闭气泡 */
  disabled?: boolean
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

/** Vue / element-plus 的 placement 命名 → antd 命名。 */
const PLACEMENT_MAP: Record<string, 'top' | 'topLeft' | 'topRight' | 'bottom' | 'bottomLeft' | 'bottomRight' | 'left' | 'right'> = {
  top: 'top',
  'top-start': 'topLeft',
  'top-end': 'topRight',
  bottom: 'bottom',
  'bottom-start': 'bottomLeft',
  'bottom-end': 'bottomRight',
  left: 'left',
  right: 'right',
}

/**
 * 溢出省略 + 悬浮完整内容。
 * 用 scrollHeight 与 clientHeight 判断是否真的溢出，避免未溢出也弹气泡；
 * ResizeObserver 保证容器尺寸变化后重新判定（对应 Vue 版的 onUpdated 时机）。
 */
export function XOverflowTooltip(props: XOverflowTooltipProps) {
  const { text = '', lines = 1, tooltipMaxWidth = 360, placement = 'top-start', disabled = false, className = '', style, children } = props
  const contentRef = useRef<HTMLDivElement>(null)
  const [isOverflow, setIsOverflow] = useState(false)
  const hasContent = Boolean(text.trim()) || Boolean(children)

  const checkOverflow = () => {
    const node = contentRef.current
    if (!node) {
      setIsOverflow(false)
      return
    }
    setIsOverflow(node.scrollHeight > node.clientHeight + 1)
  }

  // 布局阶段测量，避免首帧闪烁；内容或行数变化后重新测量。
  useLayoutEffect(() => {
    checkOverflow()
  }, [text, lines, children])

  useEffect(() => {
    const node = contentRef.current
    if (!node || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => checkOverflow())
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const contentStyle: CSSProperties = {
    display: '-webkit-box',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: Math.max(lines, 1),
    ...style,
  }

  const maxWidth = typeof tooltipMaxWidth === 'number' ? `${tooltipMaxWidth}px` : tooltipMaxWidth
  const shouldShowTooltip = !disabled && hasContent && isOverflow

  const content = (
    <div ref={contentRef} className={`x-overflow-tooltip${className ? ` ${className}` : ''}`} style={contentStyle}>
      {children ?? text}
    </div>
  )

  // antd Tooltip 没有 disabled，关闭时直接不包气泡，避免无效的悬浮层。
  if (!shouldShowTooltip) {
    return content
  }

  return (
    <Tooltip
      title={<div style={{ maxWidth, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{children ?? text}</div>}
      placement={PLACEMENT_MAP[placement] || 'topLeft'}
      color="#303030"
    >
      {content}
    </Tooltip>
  )
}

export default XOverflowTooltip
