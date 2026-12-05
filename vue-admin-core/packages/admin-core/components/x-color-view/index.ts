import type { App, Plugin } from 'vue'

import XColorViewComponent from './XColorView.vue'
// 添加 install 方法
XColorViewComponent.install = function (app: App) {
  app.component(XColorViewComponent.name || 'XColorView', XColorViewComponent)
  return app
}

// 导出默认导出（用于 app.use()）
export default XColorViewComponent as typeof XColorViewComponent & Plugin

/**
 * XColorView component
 * @see ./src/container.vue - Source implementation
 */
export const XColorView: typeof XColorViewComponent = XColorViewComponent
