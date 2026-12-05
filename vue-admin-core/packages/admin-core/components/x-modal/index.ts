import type { App, Plugin } from 'vue'
/**
 * @see ./XModal.vue - Source file for XModal component
 */
import XModalComponent from './XModal.vue'

// 添加 install 方法
XModalComponent.install = function (app: App): App {
  app.component((XModalComponent.name || 'XModal') as string, XModalComponent)
  return app
}

// 导出默认导出（用于 app.use()）
export default XModalComponent as typeof XModalComponent & Plugin

/**
 * XModal component
 * @see ./XModal.vue - Source implementation
 */
export const XModal: typeof XModalComponent = XModalComponent

export type * from './index.d'
