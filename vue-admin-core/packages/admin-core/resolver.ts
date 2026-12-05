import { installDirective } from './directives'

const componentStyleSideEffect = '@ycwlsoft/admin-core/style.css'

// 只解析本库真实导出的组件，业务组件不能仅因 X 前缀被错误导入。
const componentNames = new Set([
  'AdminLayout',
  'Page404',
  'XIcon',
  'XButton',
  'XTextButton',
  'XIconButton',
  'XContainer',
  'XContentWrap',
  'XCityCascader',
  'XModal',
  'XTopSearch',
  'XEditor',
  'XForm',
  'XInputKeyword',
  'XInputMail',
  'XInputNumber',
  'XTable',
  'XText',
  'XColorView',
  'XImageViewer',
  'XUpload',
  'XOverflowTooltip',
])

const autoImportNames = new Set([
  'add',
  'cache',
  'createAdminHttp',
  'createPageQuery',
  'assertPageResult',
  'unwrapResult',
  'FrameworkError',
  'CACHE_KEY',
  'calculateInversion',
  'calculateMaxColor',
  'calculateMinColor',
  'changeMenuBgColor',
  'changePrimaryColor',
  'changeTopColor',
  'checkAuthPermiss',
  'checkRolePermiss',
  'closeLoading',
  'closeWebSocket',
  'compressImageToTargetSize',
  'decrypt',
  'decryptAES',
  'divide',
  'downloadBlob',
  'downloadFile',
  'DownloadUtils',
  'encrypt',
  'encryptAES',
  'fileIcon',
  'formatTimestamp',
  'generateMenus',
  'generateRoutesAndMenus',
  'getSlot',
  'hasAuth',
  'initWebSocket',
  'isNotBlank',
  'isNumber',
  'lightColor',
  'Logger',
  'message',
  'multiply',
  'num_range',
  'openFullLoading',
  'pageDone',
  'pageStart',
  'parseHtml',
  'propTypes',
  'regexp_config',
  'require',
  'sendMessage',
  'setCssVar',
  'setupAuthContext',
  'showNumber',
  'subtract',
  'useIcon',
  'validateForm',
])

/**
 * YcwlsoftAdminCore 组件解析器
 * 用于 unplugin-vue-components 自动导入组件
 */
export function YcAdminCoreResolver() {
  return (componentName: string) => {
    // 布局和普通组件遵循同一个入口及样式约定。
    if (componentNames.has(componentName)) {
      return {
        name: componentName,
        from: '@ycwlsoft/admin-core',
        sideEffects: componentStyleSideEffect,
      }
    }
  }
}

/**
 * 自动导入方法解析器
 * 用于 unplugin-auto-import 自动导入方法
 *
 */
export function YcAdminCoreAutoImportResolver() {
  return (name: string) => {
    if (autoImportNames.has(name)) {
      return {
        name,
        from: '@ycwlsoft/admin-core',
      }
    }
  }
}

export { installDirective }
