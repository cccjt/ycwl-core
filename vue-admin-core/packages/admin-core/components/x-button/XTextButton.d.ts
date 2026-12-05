import type { Component } from 'vue'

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

declare const XTextButton: Component<XTextButtonProps>
export default XTextButton
