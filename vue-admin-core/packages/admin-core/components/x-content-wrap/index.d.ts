import type { Component, App, Plugin } from 'vue'

export interface XContentWrapProps {
  /** 卡片标题 */
  title?: string
  /** 卡片提示信息 */
  message?: string
}

export interface XContentWrapEmits {}

declare const XContentWrapComponent: Component<XContentWrapProps> & {
  install: (app: App) => App
}

declare const XContentWrap: typeof XContentWrapComponent

export default XContentWrapComponent as typeof XContentWrapComponent & Plugin
