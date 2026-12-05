import type { App, Plugin, Component } from 'vue'
/**
 * @see ./XIcon.vue - Source file for XIcon component
 */
import XIconComponent from './XIcon.vue'

// 添加 install 方法
XIconComponent.install = function (app: App): App {
  app.component((XIconComponent.name || 'XIcon') as string, XIconComponent)
  return app
}

// 导出默认导出（用于 app.use()）
export default XIconComponent as typeof XIconComponent & Plugin

/**
 * XIcon component
 * @see ./XIcon.vue - Source implementation
 */
export const XIcon: typeof XIconComponent = XIconComponent

export type * from './index.d'
