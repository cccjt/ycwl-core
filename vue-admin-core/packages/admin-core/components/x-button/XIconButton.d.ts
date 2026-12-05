import type { Component } from 'vue'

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

declare const XIconButton: Component<XIconButtonProps>
export default XIconButton
