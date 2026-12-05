import type { App, Plugin, Component } from 'vue'
/**
 * @see ./XUpload.vue - Source file for XUpload component
 */
import XUploadComponent from './XUpload.vue'

// 添加 install 方法
;(XUploadComponent as any).install = function (app: App): App {
  app.component((XUploadComponent.name || 'XUpload') as string, XUploadComponent)
  return app
}

// 导出默认导出（用于 app.use()）
export default XUploadComponent as typeof XUploadComponent & Plugin

/**
 * XUpload component
 * @see ./XUpload.vue - Source implementation
 */
export const XUpload: typeof XUploadComponent = XUploadComponent
