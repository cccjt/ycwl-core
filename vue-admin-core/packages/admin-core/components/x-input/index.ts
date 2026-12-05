import type { App, Plugin } from 'vue'
/**
 * @see ./InputKeyword.vue - Source file for XInputKeyword component
 */
import XInputKeyword from './InputKeyword.vue'
/**
 * @see ./InputMail.vue - Source file for XInputMail component
 */
import XInputMail from './InputMail.vue'
/**
 * @see ./InputNumber.vue - Source file for XInputNumber component
 */
import XInputNumber from './InputNumber.vue'

// 为 XInputKeyword 添加 install 方法
XInputKeyword.install = function (app: App) {
  app.component(XInputKeyword.name || 'XInputKeyword', XInputKeyword)
  return app
}

// 为 XInputMail 添加 install 方法
XInputMail.install = function (app: App) {
  app.component(XInputMail.name || 'XInputMail', XInputMail)
  return app
}

// 为 XInputNumber 添加 install 方法
XInputNumber.install = function (app: App) {
  app.component(XInputNumber.name || 'XInputNumber', XInputNumber)
  return app
}

// 创建一个包含所有子组件的对象
const XInputComponents = {
  XInputKeyword,
  XInputMail,
  XInputNumber,
}

// 创建主组件对象，包含所有子组件和 install 方法
const XInputComponent = {
  ...XInputComponents,
  install(app: App) {
    Object.values(XInputComponents).forEach((component) => {
      if (component.name) {
        app.component(component.name, component)
      }
    })
    return app
  },
}

// 导出默认导出（用于 app.use()）
export default XInputComponent as typeof XInputComponent & Plugin

// 导出所有子组件
export { XInputKeyword, XInputMail, XInputNumber }

export type * from './index.d'
