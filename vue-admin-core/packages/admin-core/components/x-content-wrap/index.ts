import type { App, Plugin } from 'vue'
/**
 * @see ./XContentWrap.vue - Source file for XContentWrap component
 */
import XContentWrapComponent from './XContentWrap.vue'

// 添加 install 方法
XContentWrapComponent.install = function (app: App) {
  app.component(XContentWrapComponent.name || 'XContentWrap', XContentWrapComponent)
  return app
}

// 导出默认导出（用于 app.use()）
export default XContentWrapComponent as typeof XContentWrapComponent & Plugin

/**
 * XContentWrap component
 * @see ./src/content-wrap.vue - Source implementation
 */
export const XContentWrap: typeof XContentWrapComponent = XContentWrapComponent

export type * from './index.d'
