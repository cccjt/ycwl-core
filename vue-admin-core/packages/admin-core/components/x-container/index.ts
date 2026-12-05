import type { App, Plugin } from 'vue'
/**
 * @see ./src/container.vue - Source file for XContainer component
 */
import XContainerComponent from './XContainer.vue'
// 添加 install 方法
XContainerComponent.install = function (app: App) {
  app.component(XContainerComponent.name || 'XContainer', XContainerComponent)
  return app
}

// 导出默认导出（用于 app.use()）
export default XContainerComponent as typeof XContainerComponent & Plugin

/**
 * XContainer component
 * @see ./src/container.vue - Source implementation
 */
export const XContainer: typeof XContainerComponent = XContainerComponent

export type * from './index.d'
