import type { Component, App, Plugin } from 'vue'

export interface XIconProps {
  /** 图标名称，支持三种格式：
   * - svg:xxx (本地 SVG)
   * - iconfont:xxx (iconfont 图标)
   * - ep:xxx (iconify 图标，默认格式)
   */
  name?: string
  /** 图标颜色 */
  color?: string
  /** 图标大小，单位为 px */
  size?: number | string
  /** 是否为按钮模式 */
  button?: boolean
}

export interface XIconEmits {
  (e: 'click', event: MouseEvent): void
}

declare const XIconComponent: Component<XIconProps> & {
  install: (app: App) => App
}

declare const XIcon: typeof XIconComponent

export default XIconComponent as typeof XIconComponent & Plugin
