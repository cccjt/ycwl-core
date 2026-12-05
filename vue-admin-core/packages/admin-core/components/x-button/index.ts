import type { App, Plugin } from 'vue'
/**
 * @see ./XButton.vue - Source file for XButton component
 */
import XButtonComponent from './XButton.vue'
import XIconButtonComponent from './XIconButton.vue'
import XTextButtonComponent from './XTextButton.vue'

// 添加 install 方法
XButtonComponent.install = function (app: App) {
  app.component(XButtonComponent.name || 'XButton', XButtonComponent)
  app.component(XIconButtonComponent.name || 'XIconButton', XIconButtonComponent)
  app.component(XTextButtonComponent.name || 'XTextButton', XTextButtonComponent)
  return app
}

// 导出默认导出（用于 app.use()）
export default XButtonComponent as typeof XButtonComponent & Plugin

/**
 * XButton component
 * @see ./XButton.vue - Source implementation
 */
export const XButton: typeof XButtonComponent = XButtonComponent
export const XIconButton: typeof XIconButtonComponent = XIconButtonComponent
export const XTextButton: typeof XTextButtonComponent = XTextButtonComponent

export type * from './index.d'
