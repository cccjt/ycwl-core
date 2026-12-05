import { App, message as staticMessage, Modal as StaticModal, notification as staticNotification } from 'antd'
import type { MessageInstance } from 'antd/es/message/interface'
import type { ModalStaticFunctions } from 'antd/es/modal/confirm'
import type { NotificationInstance } from 'antd/es/notification/interface'
import { createContext, createElement, useContext, useEffect, type ReactNode } from 'react'

/**
 * 全局提示实例：ConfigProvider/App 挂载后由 AdminMessageProvider 注入，
 * 未挂载时回退到 antd 静态方法，保证库在任意宿主里都能用。
 */
type MessageApi = {
  message: MessageInstance
  modal: Omit<ModalStaticFunctions, 'warn'>
  notification: NotificationInstance
}

let messageApi: MessageApi | null = null

const fallbackApi: MessageApi = {
  message: staticMessage,
  modal: StaticModal as unknown as Omit<ModalStaticFunctions, 'warn'>,
  notification: staticNotification,
}

const getApi = (): MessageApi => messageApi || fallbackApi

/** 读取当前实例；业务侧一般不需要，仅在自定义封装时使用。 */
export const getMessageApi = () => getApi()

const AdminMessageContext = createContext<MessageApi | null>(null)

/**
 * 挂在应用根节点、位于 ConfigProvider 之内：
 * `<ConfigProvider><AdminMessageProvider><AppTree /></AdminMessageProvider></ConfigProvider>`
 * 挂载后所有提示自动继承主题与国际化。
 */
export function AdminMessageProvider({ children }: { children?: ReactNode }) {
  const api = App.useApp()
  useEffect(() => {
    messageApi = api as unknown as MessageApi
    return () => {
      messageApi = null
    }
  }, [api])
  return createElement(AdminMessageContext.Provider, { value: api as unknown as MessageApi }, children)
}

/** 在组件内获取带主题的提示实例。 */
export const useAdminMessage = () => useContext(AdminMessageContext) || getApi()

export interface MessageBoxOptions {
  title?: ReactNode
  content?: ReactNode
  okText?: string
  cancelText?: string
  type?: 'info' | 'success' | 'warning' | 'error'
  centered?: boolean
  closable?: boolean
  maskClosable?: boolean
  width?: number | string
  onOk?: () => void | Promise<void>
  onCancel?: () => void
}

export interface UseMessageReturn {
  show: (options: MessageBoxOptions) => void
  info: (content: string) => void
  error: (content: string) => void
  success: (content: string) => void
  warning: (content: string) => void
  alert: (content: string, title?: string) => Promise<unknown>
  alertError: (content: string) => Promise<unknown>
  alertSuccess: (content: string) => void
  alertWarning: (content: string, title: string, confirmBtn?: string) => Promise<unknown>
  notify: (options: { title?: ReactNode; message?: ReactNode; type?: 'success' | 'info' | 'warning' | 'error'; duration?: number }) => void
  notifyAlert: (title: string, content: string) => void
  notifyError: (content: string) => void
  notifySuccess: (title: string, content: string) => void
  notifyWarning: (content: string) => void
  content: (content: string, options?: Partial<MessageBoxOptions>) => void
  htmlContent: (content: string) => void
  confirm: (content: string, title?: string, options?: MessageBoxOptions) => Promise<unknown>
  delConfirm: (content?: string, tip?: string) => Promise<unknown>
  exportConfirm: (content?: string, tip?: string) => Promise<unknown>
  prompt: (content: string, tip: string) => Promise<string | null>
  loading: (text?: string, opacity?: number) => { close: () => void }
  longLoading: (text?: string, opacity?: number) => { close: () => void }
  closeLoading: () => void
}

const defConfirmTitle = '系统提示'

/* ---------------- 全屏 loading：脱离 React 上下文，直接操作 DOM ---------------- */

let activeLoading: { close: () => void } | null = null

function createFullscreenLoading(text: string, opacity: number, lock: boolean): { close: () => void } {
  if (typeof document === 'undefined') {
    return { close: () => {} }
  }
  const mask = document.createElement('div')
  mask.className = 'x-admin-loading-mask'
  mask.style.position = 'fixed'
  mask.style.inset = '0'
  mask.style.zIndex = '2000'
  mask.style.display = 'flex'
  mask.style.alignItems = 'center'
  mask.style.justifyContent = 'center'
  mask.style.flexDirection = 'column'
  mask.style.gap = '12px'
  mask.style.background = `rgba(0, 0, 0, ${opacity})`
  mask.style.pointerEvents = lock ? 'auto' : 'none'

  const spinner = document.createElement('div')
  spinner.className = 'x-admin-loading-spinner'
  mask.appendChild(spinner)

  if (text) {
    const label = document.createElement('div')
    label.className = 'x-admin-loading-text'
    label.textContent = text
    mask.appendChild(label)
  }

  document.body.appendChild(mask)
  let closed = false
  const instance = {
    close: () => {
      if (closed) return
      closed = true
      mask.remove()
      if (activeLoading === instance) activeLoading = null
    },
  }
  return instance
}

/** 创建提示实例的工厂。命名不用 use*，避免被 Hooks 规则误判。 */
const createMessage = (): UseMessageReturn => {
  /** 统一的确认框；options.type 仅用于图标与样式。 */
  const openConfirm = (content: string, title: string, options: MessageBoxOptions = {}) =>
    new Promise<unknown>((resolve, reject) => {
      getApi().modal.confirm({
        title,
        content,
        okText: options.okText || '确定',
        cancelText: options.cancelText || '取消',
        centered: options.centered !== false,
        closable: options.closable === true,
        maskClosable: options.maskClosable === true,
        width: options.width,
        type: options.type === 'error' ? 'error' : options.type === 'success' ? 'success' : options.type === 'info' ? 'info' : 'confirm',
        onOk: async () => {
          await options.onOk?.()
          resolve(undefined)
        },
        onCancel: () => {
          options.onCancel?.()
          reject(new Error('cancel'))
        },
      })
    })

  return {
    /** 消息提示 */
    info(content: string) {
      getApi().message.info(content)
    },
    error(content: string) {
      getApi().message.error(content)
    },
    success(content: string) {
      getApi().message.success(content)
    },
    warning(content: string) {
      getApi().message.warning(content)
    },
    /** 只有确定按钮的提示 */
    alert(content: string, title?: string) {
      return new Promise<unknown>((resolve) => {
        getApi().modal.info({
          title: title || defConfirmTitle,
          content,
          okText: '确定',
          centered: true,
          afterClose: () => resolve(undefined),
        })
      })
    },
    show(options: MessageBoxOptions) {
      const api = getApi()
      const run = options.type === 'error' ? api.modal.error : options.type === 'success' ? api.modal.success : api.modal.info
      run({
        title: options.title || defConfirmTitle,
        content: options.content,
        okText: options.okText || '确定',
        centered: options.centered !== false,
        closable: options.closable === true,
        width: options.width,
        onOk: options.onOk,
      })
    },
    alertError(content: string) {
      return new Promise<unknown>((resolve) => {
        getApi().modal.error({
          title: defConfirmTitle,
          content,
          okText: '确定',
          centered: true,
          afterClose: () => resolve(undefined),
        })
      })
    },
    alertSuccess(content: string) {
      getApi().modal.success({ title: defConfirmTitle, content, okText: '确定', centered: true })
    },
    alertWarning(content: string, title: string, confirmBtn?: string) {
      return openConfirm(content, title, { type: 'warning', okText: confirmBtn || '确定', closable: false })
    },
    notify(options) {
      const api = getApi()
      const run = options.type ? api.notification[options.type] : api.notification.open
      // antd 的通知字段是 message/description，这里把业务侧的 title/message 映射过去。
      run({
        message: options.title,
        description: options.message,
        duration: options.duration ?? 4.5,
      })
    },
    notifyAlert(title: string, content: string) {
      getApi().notification.open({ message: title, description: content })
    },
    notifyError(content: string) {
      getApi().notification.error({ message: content })
    },
    notifySuccess(title: string, content: string) {
      getApi().notification.success({ message: title, description: content })
    },
    notifyWarning(content: string) {
      getApi().notification.warning({ message: content })
    },
    /** 纯内容弹窗：只展示 HTML，不给确认按钮 */
    content(content: string, options: Partial<MessageBoxOptions> = {}) {
      getApi().modal.info({
        title: options.title || '',
        content: createElement('div', { dangerouslySetInnerHTML: { __html: content } }),
        okText: '关闭',
        centered: options.centered !== false,
        width: options.width || 800,
        closable: true,
        icon: null,
      })
    },
    htmlContent(content: string) {
      this.content(content, { title: '' })
    },
    confirm(content: string, title?: string, options?: MessageBoxOptions) {
      return openConfirm(content, title || defConfirmTitle, { ...options, type: options?.type || 'warning' })
    },
    /** 删除确认，确认按钮文案为「删除」 */
    delConfirm(content?: string, tip?: string) {
      return openConfirm(content || '是否删除选中数据', tip || defConfirmTitle, { type: 'warning', okText: '删除' })
    },
    /** 导出确认 */
    exportConfirm(content?: string, tip?: string) {
      return openConfirm(content || '是否导出Excel', tip || defConfirmTitle, { type: 'warning', okText: '确定' })
    },
    /**
     * 输入型确认：antd 没有 Modal.prompt，这里用 Modal + 受控输入实现，
     * 确认返回输入值，取消返回 null。
     */
    prompt(content: string, tip: string) {
      return new Promise<string | null>((resolve) => {
        let value = ''
        getApi().modal.confirm({
          title: tip || defConfirmTitle,
          content: createElement(
            'div',
            null,
            createElement('div', { style: { marginBottom: 8 } }, content),
            createElement('input', {
              className: 'ant-input',
              autoFocus: true,
              onChange: (e: { target: { value: string } }) => {
                value = e.target.value
              },
            }),
          ),
          okText: '确定',
          cancelText: '取消',
          centered: true,
          onOk: () => resolve(value),
          onCancel: () => resolve(null),
        })
      })
    },
    loading(text = '', opacity = 0.1) {
      const instance = createFullscreenLoading(text, opacity, false)
      activeLoading = instance
      return instance
    },
    longLoading(text = '', opacity = 0.1) {
      const instance = createFullscreenLoading(text, opacity, true)
      activeLoading = instance
      return instance
    },
    closeLoading() {
      activeLoading?.close()
      activeLoading = null
    },
  }
}

export const message: UseMessageReturn = createMessage()
export default message
