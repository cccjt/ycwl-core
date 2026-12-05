import type { App, Plugin } from 'vue'
/**
 * @see ./src/container.vue - Source file for XCityCascader component
 */
import XCityCascaderComponent from './XCityCascader.vue'
// 添加 install 方法
XCityCascaderComponent.install = function (app: App) {
  app.component(XCityCascaderComponent.name || 'XCityCascader', XCityCascaderComponent)
  return app
}

// 导出默认导出（用于 app.use()）
export default XCityCascaderComponent as typeof XCityCascaderComponent & Plugin

/**
 * XCityCascader component
 * @see ./src/container.vue - Source implementation
 */
export const XCityCascader: typeof XCityCascaderComponent = XCityCascaderComponent
