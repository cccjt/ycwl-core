import type { IEditorConfig, IToolbarConfig } from '@wangeditor/editor'
import { message } from '../../utils/message'

/** 默认编辑器配置：与 Vue 版一致的行高/字号/字体/表情/代码语言预设。 */
export const defaultEditorConfig: Partial<IEditorConfig> = {
  placeholder: '请输入内容...',
  readOnly: false,
  autoFocus: false,
  scroll: false,
  customAlert: (text: string, type: string) => {
    switch (type) {
      case 'success':
        message.success(text)
        break
      case 'warning':
        message.warning(text)
        break
      case 'error':
        message.error(text)
        break
      default:
        message.info(text)
        break
    }
  },
  MENU_CONF: {
    lineHeight: {
      lineHeightList: Array.from({ length: 43 }, (_v, index) => `${18 + index}px`),
    },
    fontSize: {
      fontSizeList: Array.from({ length: 21 }, (_v, index) => `${12 + index}px`),
    },
    fontFamily: {
      fontFamilyList: ['黑体', '楷体', { name: '仿宋', value: '仿宋' }, 'Arial', 'Tahoma', 'Verdana'],
    },
    emotion: {
      emotions: '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉'.split(' '),
    },
    codeSelectLang: {
      codeLangs: [{ text: 'markdown', value: 'markdown' }],
    },
    uploadImage: {
      // 自定义上传由业务项目在 editorConfig 中覆盖，库内不绑定上传接口。
    },
  },
}

/**
 * 默认工具栏：与 Vue 版同样排除字体、链接、图片、视频、行高等菜单。
 * insertKeys 由 XEditor 在创建时按实际注册的菜单写入，这里不预置。
 */
export const defaultToolBarConfig: Partial<IToolbarConfig> = {
  excludeKeys: ['fontFamily', 'insertLink', 'insertImage', 'insertVideo', 'group-video', 'lineHeight'],
}
