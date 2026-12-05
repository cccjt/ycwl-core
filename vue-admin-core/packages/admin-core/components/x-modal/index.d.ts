import { Component } from 'vue'

export interface XModalProps {
  /** 弹窗唯一标识 */
  id?: string
  /** 是否显示弹窗 */
  modelValue?: boolean
  /** 是否全屏显示 */
  fullscreen?: boolean
  /** 是否显示加载状态 */
  loading?: boolean
  /** 弹窗标题 */
  title?: string
  /** 弹窗宽度 */
  width?: string
  /** 弹窗最小宽度 */
  minWidth?: string
  /** 弹窗最小高度 */
  minHeight?: string
  /** 是否显示页脚 */
  showFooter?: boolean
  /** 打开弹窗时是否禁止页面滚动 */
  lockScroll?: boolean

  /** 是否显示最大化按钮 */
  showZoom?: boolean
  /** 是否允许调整窗口大小 */
  resize?: boolean
  /** 拖动界限范围 */
  marginSize?: number
  /** 是否记忆窗口状态 */
  remember?: boolean
  /** 关闭时销毁内容 */
  destroyOnClose?: boolean
  /** 是否启用本地保存 */
  storage?: boolean
  /** 是否插入于 body 内 */
  transfer?: boolean
}

declare const XModal: Component<XModalProps> & Plugin

export default XModal
