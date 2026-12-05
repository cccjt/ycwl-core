import type { App, Plugin } from 'vue'
/**
 * @see ./src/container.vue - Source file for XOverflowTooltip component
 */
import XOverflowTooltipComponent from './XOverflowTooltip.vue'

const componentAliases = ['XOverflowTooltip', 'x-overflow-tooltip'] as const

// 添加 install 方法
XOverflowTooltipComponent.install = function (app: App) {
  for (const componentName of componentAliases) {
    app.component(componentName, XOverflowTooltipComponent)
  }
  return app
}

// 导出默认导出（用于 app.use()）
export default XOverflowTooltipComponent as typeof XOverflowTooltipComponent & Plugin

/**
 * XOverflowTooltip component
 * @see ./src/container.vue - Source implementation
 */
export const XOverflowTooltip: typeof XOverflowTooltipComponent = XOverflowTooltipComponent

export type * from './index.d'
