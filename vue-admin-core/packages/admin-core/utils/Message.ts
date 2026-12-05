import type { ElMessageBoxOptions, Action } from 'element-plus/es/components/message-box/src/message-box.type'
import XEUtils from 'xe-utils'
import { ElLoading, ElMessage, ElMessageBox, ElNotification, type NotificationParams } from 'element-plus'
import { h } from 'vue'

export interface UseMessageReturn {
  show: (options: ElMessageBoxOptions) => ReturnType<typeof ElMessageBox>
  info: (content: string) => void
  error: (content: string) => void
  success: (content: string) => void
  warning: (content: string) => void
  alert: (content: string) => void
  alertError: (content: string) => ReturnType<typeof ElMessageBox.alert>
  alertSuccess: (content: string) => void
  alertWarning: (content: string, title: string, confirmBtn?: string) => ReturnType<typeof ElMessageBox.confirm>
  notify: (options: NotificationParams) => ReturnType<typeof ElNotification>
  notifyAlert: (title: string, content: string) => void
  notifyError: (content: string) => void
  notifySuccess: (title: string, content: string) => void
  notifyWarning: (content: string) => void
  content: (content: string, options?: Partial<ElMessageBoxOptions>) => void
  htmlContent: (content: string) => void
  confirm: (content: string, title?: string, options?: ElMessageBoxOptions) => ReturnType<typeof ElMessageBox.confirm>
  delConfirm: (content?: string, tip?: string) => ReturnType<typeof ElMessageBox.confirm>
  exportConfirm: (content?: string, tip?: string) => ReturnType<typeof ElMessageBox.confirm>
  prompt: (content: string, tip: string) => ReturnType<typeof ElMessageBox.prompt>
  loading: (text?: string, opacity?: number) => ReturnType<typeof ElLoading.service>
  longLoading: (text?: string, opacity?: number) => ReturnType<typeof ElLoading.service>
  closeLoading: () => void
}

const defConfirmTitle = '系统提示'
const defOptions = {
  confirmButtonText: '确定',
  cancelButtonText: '取消',
  type: 'warning',
  center: true,
  showClose: false,
  closeOnClickModal: false,
}

const useMessage = (): UseMessageReturn => {
  return {
    // 消息提示
    info(content: string) {
      ElMessage.info(content)
    },
    // 错误消息
    error(content: string) {
      ElMessage.error(content)
    },
    // 成功消息
    success(content: string) {
      ElMessage.success(content)
    },
    // 警告消息
    warning(content: string) {
      ElMessage.warning(content)
    },
    // 弹出提示
    alert(content: string) {
      ElMessageBox.alert(content, defConfirmTitle)
    },
    // 错误提示
    show(options: ElMessageBoxOptions) {
      return ElMessageBox(options)
    },
    // 错误提示
    alertError(content: string) {
      return ElMessageBox.alert(content, defConfirmTitle, { type: 'error', center: true, showClose: false })
    },
    // 成功提示
    alertSuccess(content: string) {
      ElMessageBox.alert(content, defConfirmTitle, { type: 'success' })
    },
    // 警告提示
    alertWarning(content: string, title: string, confirmBtn?: string) {
      return ElMessageBox.confirm(content, title, {
        type: 'warning',
        center: true,
        showClose: false,
        cancelButtonText: '取消',
        confirmButtonText: confirmBtn ? confirmBtn : '确定',
      })
    },
    // 通知提示
    notify(options: NotificationParams) {
      return ElNotification(options)
    },
    notifyAlert(title: string, content: string) {
      ElNotification({
        title: title,
        message: h('p', null, [h('span', null, 'Message can be '), h('i', { style: 'color: teal' }, 'VNode')]),
      })
    },
    // 错误通知
    notifyError(content: string) {
      ElNotification.error(content)
    },
    // 成功通知
    notifySuccess(title: string, content: string) {
      ElNotification.success({
        title: title,
        message: content,
      })
    },
    // 警告通知
    notifyWarning(content: string) {
      ElNotification.warning(content)
    },

    /**
     * 显示内容
     * @param content
     * @param title
     */
    content(content: string, options: Partial<ElMessageBoxOptions> = {}) {
      const op: ElMessageBoxOptions = {
        message: content,
        dangerouslyUseHTMLString: true,
        showConfirmButton: false,
        draggable: true,
        customClass: 'el-messagebox-content',
        ...(options as unknown as ElMessageBoxOptions),
      }
      ElMessageBox(op).catch(() => {})
    },
    htmlContent(content: string) {
      this.content(content, { title: '', dangerouslyUseHTMLString: true })
    },
    /**
     *
     * @param content 内容
     * @param tip 标题
     */
    confirm(content: string, title?: string, options?: ElMessageBoxOptions) {
      if (options) {
        const type = options.type ? options.type : 'warning'
        options.customClass = 'el-messagebox-confirm-' + type
      }
      const dfo = XEUtils.clone(defOptions)
      return ElMessageBox.confirm(content, title ? title : defConfirmTitle, Object.assign(dfo, options))
    },

    // 删除窗体
    delConfirm(content?: string, tip?: string) {
      return ElMessageBox.confirm(content ? content : '是否删除选中数据', tip ? tip : defConfirmTitle, {
        title: '警告',
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        center: true,
        type: 'warning',
      })
    },
    // 导出窗体
    exportConfirm(content?: string, tip?: string) {
      return ElMessageBox.confirm(content ? content : '是否导出Excel', tip ? tip : defConfirmTitle, {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        center: true,
        type: 'warning',
      })
    },
    // 提交内容
    prompt(content: string, tip: string) {
      return ElMessageBox.prompt(content, tip, {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        center: true,
        type: 'warning',
      })
    },
    loading(text: string = '', opacity: number = 0.1) {
      return ElLoading.service({
        lock: false,
        background: 'rgba(0, 0, 0, ' + opacity + ')',
        text: text || '',
      })
    },
    longLoading(text: string = '', opacity: number = 0.1) {
      return ElLoading.service({
        lock: true,
        background: 'rgba(0, 0, 0, ' + opacity + ')',
        text: text || '',
        customClass: 'core-long-loading',
      })
    },
    closeLoading() {
      ElLoading.service().close()
    },
  }
}

export const message: UseMessageReturn = useMessage()
