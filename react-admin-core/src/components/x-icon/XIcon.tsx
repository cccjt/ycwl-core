import { Icon } from '@iconify/react'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import { forwardRef } from 'react'

export interface XIconProps {
  /**
   * 图标名称，支持三种格式：
   * - `svg:xxx` / `i-svg:xxx`：本地 SVG symbol
   * - `iconfont:xxx`：iconfont 图标
   * - `ep:xxx`：iconify 图标（默认）
   */
  name?: string
  /** 图标颜色 */
  color?: string
  /** 图标大小，单位 px */
  size?: number | string
  /** 是否为可点击按钮模式（显示 pointer 并降低 hover 透明度） */
  button?: boolean
  className?: string
  style?: CSSProperties
  children?: ReactNode
  onClick?: (event: MouseEvent<HTMLSpanElement>) => void
}

type IconType = 'svg' | 'iconfont' | 'iconify'

const resolveIconType = (name: string): IconType => {
  if (name.startsWith('svg:') || name.startsWith('i-svg:')) return 'svg'
  if (name.startsWith('iconfont:')) return 'iconfont'
  return 'iconify'
}

const resolveIconName = (name: string, type: IconType): string => {
  switch (type) {
    case 'iconfont':
      return name.replace('iconfont:', '#icon-')
    case 'svg':
      return name.replace('svg:', '').replace('i-svg:', '')
    default:
      return name
  }
}

/** size 支持数字与 "18px" 两种写法，非法值回落到 16。 */
const resolveSize = (size?: number | string): number => {
  const value = typeof size === 'string' ? Number(size.replace('px', '')) : Number(size)
  return Number.isFinite(value) && value > 0 ? value : 16
}

/**
 * 图标组件：统一 iconify / 本地 svg / iconfont 三种来源。
 * 与 Vue 版 XIcon 的 name 规则、size 回落和 button 交互保持一致。
 */
export const XIcon = forwardRef<HTMLSpanElement, XIconProps>(function XIcon(props, ref) {
  const { name = '', color, size = 16, button = false, className = '', style, onClick, children } = props
  const iconType = resolveIconType(name)
  const iconName = resolveIconName(name, iconType)
  const iconSize = resolveSize(size)

  const wrapStyle: CSSProperties = {
    fontSize: `${iconSize}px`,
    color,
    display: 'inline-flex',
    lineHeight: 1,
    ...(button ? { cursor: 'pointer', userSelect: 'none' } : {}),
    ...style,
  }

  return (
    <span
      ref={ref}
      className={`x-icon${button ? ' is-button' : ''}${className ? ` ${className}` : ''}`}
      style={wrapStyle}
      onClick={onClick}
    >
      {iconType === 'iconfont' && (
        <svg className="iconfont" aria-hidden="true" width={iconSize} height={iconSize}>
          <use href={iconName} />
        </svg>
      )}
      {iconType === 'svg' && <span className={iconName} />}
      {iconType === 'iconify' && <Icon icon={iconName} color={color} width={iconSize} height={iconSize} />}
      {children}
    </span>
  )
})

export default XIcon
