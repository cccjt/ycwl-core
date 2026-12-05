import type { App, Plugin, Component } from 'vue'
/**
 * @see ./XIcon.vue - Source file for XIcon component
 */
import XImageViewerComponent from './XImageViewer.vue'

// 添加 install 方法
XImageViewerComponent.install = function (app: App): App {
  app.component((XImageViewerComponent.name || 'XImageViewer') as string, XImageViewerComponent)
  return app
}

// 导出默认导出（用于 app.use()）
export default XImageViewerComponent as typeof XImageViewerComponent & Plugin

/**
 * XImageViewer component
 * @see ./XImageViewer.vue - Source implementation
 */
export const XImageViewer: typeof XImageViewerComponent = XImageViewerComponent

export type * from './index.d'
