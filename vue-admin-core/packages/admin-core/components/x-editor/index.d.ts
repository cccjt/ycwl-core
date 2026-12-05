import type { Component, App, Plugin } from 'vue'

export interface XEditorProps {
  /** 编辑器值 */
  modelValue?: string
  /** 编辑器高度 */
  height?: string | number
  /** 是否只读 */
  readonly?: boolean
  /** 编辑器配置 */
  editorConfig?: Record<string, unknown>
}

export interface XEditorEmits {
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}

export interface XEditorInstance {
  getEditor: () => unknown
  setContent: (content: string) => void
  getContent: () => string
}

declare const XEditorComponent: Component<XEditorProps> & {
  install: (app: App) => App
}

declare const XEditor: typeof XEditorComponent

export default XEditorComponent as typeof XEditorComponent & Plugin
