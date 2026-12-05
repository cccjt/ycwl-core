import type { App, Plugin } from 'vue'
/**
 * @see ./XForm.vue - Source file for XForm component
 */
import XFormComponent from './XForm.vue'

// 添加 install 方法
XFormComponent.install = function (app: App) {
  app.component(XFormComponent.name || 'XForm', XFormComponent)
  return app
}

// 导出默认导出（用于 app.use()）
export default XFormComponent as typeof XFormComponent & Plugin

/**
 * XForm component
 * @see ./XForm.vue - Source implementation
 */
export const XForm: typeof XFormComponent = XFormComponent

export type * from './index.d'
