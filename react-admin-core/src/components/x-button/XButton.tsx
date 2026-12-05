import { Button, Tooltip } from 'antd'
import type { ButtonProps } from 'antd'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import { forwardRef, useRef } from 'react'
import { XIcon } from '../x-icon'

export type XButtonType = '' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'default'

export interface XButtonProps {
  /** 兼容 Vue 版的选中态声明；React 版由业务侧通过 className 控制 */
  modelValue?: boolean
  /** 加载状态 */
  loading?: boolean
  /** 前置图标 */
  preIcon?: string
  /** 后置图标 */
  postIcon?: string
  /** 按钮文字 */
  title?: string
  /** 按钮类型 */
  type?: XButtonType
  /** 文字链接模式 */
  link?: boolean
  /** 圆形按钮 */
  circle?: boolean
  /** 圆角按钮 */
  round?: boolean
  /** 幽灵按钮 */
  plain?: boolean
  /** 图标大小 */
  iconSize?: number
  /** 按钮尺寸 */
  size?: 'small' | 'default' | 'large'
  disabled?: boolean
  /** 撑满父容器 */
  block?: boolean
  className?: string
  style?: CSSProperties
  children?: ReactNode
  onClick?: (event: MouseEvent<HTMLElement>) => void
}

const ANTD_SIZE_MAP = {
  small: 'small',
  default: 'middle',
  large: 'large',
} as const

/**
 * 把 Vue 版的 type 语义映射到 antd：
 * primary/danger 用原生能力，success/warning/info 用附加类名着色，
 * 空字符串与 default 都落到默认按钮。
 */
const resolveButtonProps = (props: XButtonProps): ButtonProps => {
  const { type = '', link, plain, circle, round, disabled, loading, block, size = 'default', className = '', style } = props
  const base: ButtonProps = {
    disabled,
    loading,
    block,
    size: ANTD_SIZE_MAP[size] || 'middle',
    className: `x-button${className ? ` ${className}` : ''}`,
    style,
  }

  if (link) {
    return { ...base, type: 'link', className: `${base.className} is-link` }
  }

  switch (type) {
    case 'primary':
      return { ...base, type: 'primary' }
    case 'danger':
      return { ...base, danger: true }
    case 'success':
    case 'warning':
    case 'info':
      return { ...base, className: `${base.className} x-button--${type}` }
    default:
      return {
        ...base,
        ghost: plain,
        shape: circle ? 'circle' : round ? 'round' : undefined,
        className: `${base.className} is-text`,
      }
  }
}

/** 统一按钮：图标、加载态与类型语义对齐 Vue 版 XButton。 */
export const XButton = forwardRef<HTMLButtonElement, XButtonProps>(function XButton(props, ref) {
  const { preIcon = '', postIcon = '', title = '', iconSize = 18, loading, children, onClick } = props
  const buttonProps = resolveButtonProps(props)

  return (
    <Button ref={ref} {...buttonProps} onClick={onClick}>
      {preIcon && !loading && <XIcon name={preIcon} size={iconSize} className="btn-icon-pre" />}
      {title || null}
      {children}
      {postIcon && <XIcon name={postIcon} size={iconSize} className="btn-icon-post" />}
    </Button>
  )
})

export interface XIconButtonProps {
  /** 图标名称 */
  name?: string
  /** 图标颜色 */
  color?: string
  /** 图标大小 */
  size?: number | string
  /** 是否禁用 */
  disabled?: boolean
  /** 提示文本（悬浮显示） */
  title?: string
  className?: string
  onClick?: () => void
}

/** 纯图标按钮：500ms 节流，避免误触重复提交。 */
export const XIconButton = forwardRef<HTMLSpanElement, XIconButtonProps>(function XIconButton(props, ref) {
  const { name = '', color, size = 18, disabled, title, className = '', onClick } = props
  const lastClickRef = useRef(0)

  const handleClick = () => {
    if (disabled) return
    const now = Date.now()
    if (now - lastClickRef.current < 500) return
    lastClickRef.current = now
    onClick?.()
  }

  const icon = (
    <XIcon
      ref={ref}
      name={name}
      color={color}
      size={size}
      button
      className={`icon-button${disabled ? ' is-disabled' : ''}${className ? ` ${className}` : ''}`}
      onClick={handleClick}
    />
  )

  return title ? <Tooltip title={title}>{icon}</Tooltip> : icon
})

export interface XTextButtonProps {
  /** 按钮文字 */
  title?: string
  /** 文字类型 */
  type?: Exclude<XButtonType, ''>
  disabled?: boolean
  loading?: boolean
  /** 无 onClick 时以新窗口打开 */
  href?: string
  preIcon?: string
  postIcon?: string
  iconSize?: number
  className?: string
  children?: ReactNode
  onClick?: (event: MouseEvent<HTMLElement>) => void
}

/** 文字按钮：无 onClick 且给了 href 时新窗口打开，与 Vue 版一致。 */
export const XTextButton = forwardRef<HTMLButtonElement, XTextButtonProps>(function XTextButton(props, ref) {
  const { title = '', type = 'primary', disabled, loading, href = '', preIcon, postIcon, iconSize = 14, className = '', children, onClick } =
    props

  const antdType = type === 'primary' ? 'link' : type === 'danger' ? 'link' : 'link'
  const danger = type === 'danger'

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (!onClick && href) {
      window.open(href, '_blank')
      return
    }
    onClick?.(event)
  }

  return (
    <Button
      ref={ref}
      type={antdType}
      danger={danger}
      disabled={disabled}
      loading={loading}
      className={`xtext-button${className ? ` ${className}` : ''}`}
      onClick={handleClick}
    >
      {preIcon && <XIcon name={preIcon} size={iconSize} className="xbutton-preicon" />}
      {title || null}
      {children}
      {postIcon && <XIcon name={postIcon} size={iconSize} className="xbutton-posticon" />}
    </Button>
  )
})
