import type { App } from 'vue'
/**
 * @see ./XTable.vue - Source file for XTable component
 */
import XTableComponent from './XTable.vue'

// 通过交集保留泛型组件签名，并提供实际存在的单组件注册方法。
const XTable = Object.assign(XTableComponent, {
  install(app: App): App {
    app.component('XTable', XTableComponent)
    return app
  },
})

// 导出默认导出（用于 app.use()）
export default XTable

/**
 * XTable component
 * @see ./XTable.vue - Source implementation
 */
export { XTable }

export type * from './index.d'
