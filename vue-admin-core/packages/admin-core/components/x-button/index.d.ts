import type { Component, App, Plugin } from 'vue'

export interface XButtonProps {
  /** 是否选中状态 */
  modelValue?: boolean
  /** 是否显示加载状态 */
  loading?: boolean
  /** 前置图标名称 */
  preIcon?: string
  /** 后置图标名称 */
  postIcon?: string
  /** 按钮标题 */
  title?: string
  /** 按钮类型：'primary' | 'success' | 'warning' | 'danger' | 'info' | 'default' */
  type?: '' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'default'
  /** 文字链接模式 */
  link?: boolean
  /** 圆形按钮 */
  circle?: boolean
  /** 圆角按钮 */
  round?: boolean
  /** 幽灵按钮 */
  plain?: boolean
  /** 点击回调函数 */
  onClick?: (...args: unknown[]) => unknown
  /** 图标大小，单位为 px */
  iconSize?: number
  /** 按钮尺寸：'small' | 'default' | 'large' */
  size?: 'small' | 'default' | 'large'
}

export interface XButtonEmits {
  (e: 'click', event: MouseEvent): void
  (e: 'update:modelValue', value: boolean): void
}

export interface XIconButtonProps {
  /** 图标名称 */
  name?: string
  /** 图标颜色 */
  color?: string
  /** 图标大小，单位为 px */
  size?: number | string
  /** 是否禁用 */
  disabled?: boolean
  /** 按钮提示文本 */
  title?: string
  /** 点击回调 */
  onClick?: (...args: unknown[]) => unknown
}

export interface XIconButtonEmits {
  (e: 'click', event: MouseEvent): void
}

export interface XTextButtonProps {
  /** 按钮标题 */
  title?: string
  /** 按钮类型 */
  type?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'default'
  /** 是否禁用 */
  disabled?: boolean
  /** 是否加载中 */
  loading?: boolean
  /** 点击回调 */
  onClick?: (...args: unknown[]) => unknown
}

export interface XTextButtonEmits {
  (e: 'click', event: MouseEvent): void
}

declare const XButtonComponent: Component<XButtonProps> & {
  install: (app: App) => App
}

declare const XButton: typeof XButtonComponent

export default XButtonComponent as typeof XButtonComponent & Plugin
