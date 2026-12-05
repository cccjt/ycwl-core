import { Boot, createEditor, createToolbar } from '@wangeditor/editor'
import type { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor'
import '@wangeditor/editor/dist/css/style.css'
import type { CSSProperties } from 'react'
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { defaultEditorConfig, defaultToolBarConfig } from './config'
import { myAiBtnToolConf } from './myAiBtnTool'

export interface XEditorProps {
  /** HTML 内容 */
  value?: string
  /** 兼容 Vue 版的 v-model 命名 */
  modelValue?: string
  /** 编辑器高度 */
  height?: string | number
  /** 只读 */
  readonly?: boolean
  /** 隐藏工具栏 */
  hiddenToolbar?: boolean
  /** 编辑器配置，覆盖默认值 */
  editorConfig?: Partial<IEditorConfig>
  /** 工具栏配置，覆盖默认值 */
  toolbarConfig?: Partial<IToolbarConfig> & { hidden?: boolean }
  /** AI 提示词，透传给业务侧的 AI 弹窗 */
  aiPrompt?: string
  className?: string
  style?: CSSProperties
  onChange?: (html: string) => void
  onUpdateModelValue?: (html: string) => void
  /** 点击工具栏 AI 按钮时触发，参数为当前 HTML */
  onAiBtnEvent?: (payload: { html: string }) => void
}

export interface XEditorRef {
  /** 获取底层 wangEditor 实例 */
  getEditorRef: () => Promise<IDomEditor | undefined>
  /** 获取当前 HTML */
  getContent: () => string
  /** 覆盖内容 */
  setContent: (content: string) => void
}

/**
 * 富文本编辑器：直接使用 @wangeditor/editor 的框架无关内核，
 * 通过 createEditor/createToolbar 挂载，避免依赖已停止维护的 Vue 适配层。
 * props/事件/expose 与 Vue 版 XEditor 对齐。
 */
export const XEditor = forwardRef<XEditorRef, XEditorProps>(function XEditor(props, ref) {
  const {
    value,
    modelValue,
    height = 300,
    readonly = false,
    hiddenToolbar = false,
    editorConfig,
    toolbarConfig,
    className = '',
    style,
    onChange,
    onUpdateModelValue,
    onAiBtnEvent,
  } = props

  const externalHtml = value ?? modelValue ?? ''
  const editorHostRef = useRef<HTMLDivElement>(null)
  const toolbarHostRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<IDomEditor | undefined>(undefined)
  /** 记录最后一次由编辑器产出的 HTML，用于区分外部写入与内部变更。 */
  const lastHtmlRef = useRef(externalHtml)
  const [ready, setReady] = useState(false)

  // 事件回调放到 ref 中，避免因 props 变化重建编辑器。
  const callbackRef = useRef({ onChange, onUpdateModelValue, onAiBtnEvent })
  callbackRef.current = { onChange, onUpdateModelValue, onAiBtnEvent }

  useEffect(() => {
    if (!editorHostRef.current) return undefined

    const mergedConfig: Partial<IEditorConfig> = {
      ...defaultEditorConfig,
      ...(editorConfig || {}),
      readOnly: readonly || editorConfig?.readOnly === true,
      onChange: (editor: IDomEditor) => {
        const html = editor.getHtml()
        lastHtmlRef.current = html
        callbackRef.current.onChange?.(html)
        callbackRef.current.onUpdateModelValue?.(html)
        editorConfig?.onChange?.(editor)
      },
    }

    const editor = createEditor({
      selector: editorHostRef.current,
      html: externalHtml || '<p><br></p>',
      config: mergedConfig,
      mode: 'default',
    })
    editorRef.current = editor

    // AI 菜单未注册时补注册，并插入到工具栏末尾（与 Vue 版 onCreated 逻辑一致）。
    if (!editor.getAllMenuKeys()?.includes('myAiBtnTool')) {
      Boot.registerMenu(myAiBtnToolConf)
    }

    const mergedToolbar: Partial<IToolbarConfig> = {
      ...defaultToolBarConfig,
      ...(toolbarConfig || {}),
      insertKeys: {
        index: -1,
        keys: ['myAiBtnTool'],
      },
    }

    const toolbar = hiddenToolbar
      ? undefined
      : createToolbar({
          editor,
          selector: toolbarHostRef.current!,
          config: mergedToolbar,
          mode: 'default',
        })

    const handleAiBtnEvent = (payload: { html: string }) => {
      callbackRef.current.onAiBtnEvent?.(payload)
    }
    editor.on('aiBtnEvent', handleAiBtnEvent)
    setReady(true)

    return () => {
      setReady(false)
      editor.off('aiBtnEvent', handleAiBtnEvent)
      editor.destroy()
      toolbar?.destroy()
      editorRef.current = undefined
    }
    // 编辑器只在挂载时创建一次；配置与只读态通过下方 effect 同步。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 外部内容变化时写回编辑器，但不回写自己刚产出的 HTML。
  useEffect(() => {
    const editor = editorRef.current
    if (!editor || !ready) return
    if (externalHtml === lastHtmlRef.current) return
    lastHtmlRef.current = externalHtml
    editor.setHtml(externalHtml || '<p><br></p>')
  }, [externalHtml, ready])

  // 只读态同步：wangEditor 使用 enable()/disable() 两个方法，而不是布尔入参。
  useEffect(() => {
    const editor = editorRef.current
    if (!editor || !ready) return
    if (editor.getConfig().readOnly !== readonly) {
      if (readonly) {
        editor.disable()
      } else {
        editor.enable()
      }
    }
  }, [readonly, ready])

  useImperativeHandle(ref, () => ({
    getEditorRef: async () => editorRef.current,
    getContent: () => editorRef.current?.getHtml() || '',
    setContent: (content: string) => {
      lastHtmlRef.current = content
      editorRef.current?.setHtml(content || '<p><br></p>')
    },
  }))

  const resolvedHeight = typeof height === 'number' ? `${height}px` : height

  return (
    <div className={`x-editor${className ? ` ${className}` : ''}`} style={style}>
      {!hiddenToolbar && <div ref={toolbarHostRef} className="x-editor__toolbar" />}
      <div ref={editorHostRef} className="x-editor__content" style={{ height: resolvedHeight, overflowY: 'auto' }} />
    </div>
  )
})

export default XEditor
