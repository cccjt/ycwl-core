import type { App, Plugin, Component } from 'vue'
/**
 * @see ./XIcon.vue - Source file for XIcon component
 */
import XTextComponent from './XText.vue'

// 添加 install 方法
XTextComponent.install = function (app: App): App {
  app.component((XTextComponent.name || 'XIcon') as string, XTextComponent)
  return app
}

// 导出默认导出（用于 app.use()）
export default XTextComponent as typeof XTextComponent & Plugin

/**
 * XIcon component
 * @see ./XIcon.vue - Source implementation
 */
export const XText: typeof XTextComponent = XTextComponent
