import type { Component, App, Plugin } from 'vue'

export interface XContainerProps {
  /** 容器类名 */
  class?: string
  /** 容器样式 */
  style?: Record<string, unknown>
}

export interface XContainerEmits {}

declare const XContainerComponent: Component<XContainerProps> & {
  install: (app: App) => App
}

declare const XContainer: typeof XContainerComponent

export default XContainerComponent as typeof XContainerComponent & Plugin
