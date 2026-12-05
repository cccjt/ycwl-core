import { Button, Modal, Spin } from 'antd'
import type { CSSProperties, ReactNode } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { XIcon } from '../x-icon'

export interface XModalProps {
  /** 弹窗唯一标识；remember/storage 用它作为本地存储键 */
  id?: string
  /** 是否显示（React 惯用） */
  open?: boolean
  /** 兼容 Vue 版的 v-model 命名 */
  modelValue?: boolean
  /** 全屏显示 */
  fullscreen?: boolean
  /** 内容区加载态 */
  loading?: boolean
  /** 标题 */
  title?: ReactNode
  /** 宽度，支持 640 / '40%' */
  width?: number | string
  minWidth?: number | string
  minHeight?: number | string
  /** 是否显示底部 */
  showFooter?: boolean
  /** 打开时锁定页面滚动（antd 默认行为，保留开关） */
  lockScroll?: boolean
  /** 是否显示右上角全屏按钮 */
  showZoom?: boolean
  /** 是否允许拖拽调整窗口大小（基于 CSS resize） */
  resize?: boolean
  /** 拖动界限，保留字段以兼容配置 */
  marginSize?: number
  /** 记忆窗口尺寸 */
  remember?: boolean
  /** 关闭后销毁内容 */
  destroyOnClose?: boolean
  /** 是否启用本地尺寸保存（与 remember 等价，保留兼容） */
  storage?: boolean
  /** 挂载到 body */
  transfer?: boolean
  /** 确认按钮文案 */
  okText?: string
  cancelText?: string
  showOk?: boolean
  showCancel?: boolean
  confirmLoading?: boolean
  className?: string
  style?: CSSProperties
  children?: ReactNode
  footer?: ReactNode
  /** 关闭（右上角、遮罩、ESC 都走这里） */
  onClose?: () => void
  onOk?: () => void
  onCancel?: () => void
  onOpenChange?: (open: boolean) => void
}

const STORAGE_PREFIX = 'x-modal-size-'

const readStoredSize = (id: string): { width?: number; height?: number } => {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${id}`)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as { width?: number; height?: number }
    return typeof parsed === 'object' && parsed !== null ? parsed : {}
  } catch {
    return {}
  }
}

/**
 * 统一弹窗：在 antd Modal 之上补齐 Vue 版的 width/minWidth/minHeight、
 * 全屏切换、加载态、可拖拽 resize 与尺寸记忆。
 */
export function XModal(props: XModalProps) {
  const {
    id = 'model_1',
    open,
    modelValue,
    fullscreen = false,
    loading = false,
    title = '弹窗',
    width = '40%',
    minWidth = 460,
    minHeight = 320,
    showFooter = true,
    lockScroll = true,
    showZoom = true,
    resize = true,
    remember = false,
    destroyOnClose = true,
    storage = false,
    transfer = true,
    okText = '确定',
    cancelText = '取消',
    showOk = true,
    showCancel = true,
    confirmLoading = false,
    className = '',
    style,
    children,
    footer,
    onClose,
    onOk,
    onCancel,
    onOpenChange,
} = props

  const visible = open ?? modelValue ?? false
  const persistSize = remember || storage
  const initialSize = useMemo(() => (persistSize ? readStoredSize(id) : {}), [id, persistSize])

  const [isFullscreen, setIsFullscreen] = useState(fullscreen)
  const modalRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ width?: number; height?: number }>(initialSize)

  useEffect(() => {
    setIsFullscreen(fullscreen)
  }, [fullscreen])

  useEffect(() => {
    if (!visible || !lockScroll) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = original
    }
  }, [visible, lockScroll])

  // 记录用户拖拽后的尺寸；离开时写入本地，下次打开恢复。
  useEffect(() => {
    if (!visible || !persistSize) return
    const node = modalRef.current?.querySelector('.ant-modal-content') as HTMLElement | null
    if (!node || typeof ResizeObserver === 'undefined') return
    let timer: ReturnType<typeof setTimeout> | undefined
    const observer = new ResizeObserver(() => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        const next = { width: Math.round(node.getBoundingClientRect().width), height: Math.round(node.getBoundingClientRect().height) }
        setSize(next)
        window.localStorage.setItem(`${STORAGE_PREFIX}${id}`, JSON.stringify(next))
      }, 200)
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      if (timer) clearTimeout(timer)
    }
  }, [visible, persistSize, id])

  const handleCancel = () => {
    onOpenChange?.(false)
    onCancel?.()
    onClose?.()
  }

  const handleOk = () => {
    onOk?.()
  }

  const resolvedWidth = isFullscreen ? '100vw' : (size.width ?? width)
  const contentStyle: CSSProperties = {
    minWidth: isFullscreen ? undefined : minWidth,
    minHeight: isFullscreen ? undefined : minHeight,
    ...(isFullscreen
      ? { height: '100vh', maxHeight: '100vh', top: 0, paddingBottom: 0, margin: 0 }
      : size.height
        ? { height: size.height, maxHeight: '85vh' }
        : {}),
    ...style,
  }

  const defaultFooter = (
    <div className="x-modal__footer">
      {showCancel && (
        <Button onClick={handleCancel} disabled={confirmLoading}>
          {cancelText}
        </Button>
      )}
      {showOk && (
        <Button type="primary" onClick={handleOk} loading={confirmLoading}>
          {okText}
        </Button>
      )}
    </div>
  )

  return (
    <Modal
      open={visible}
      title={
        <div className="x-modal__title">
          <span>{title}</span>
          {showZoom && (
            <button
              type="button"
              className="x-modal__zoom"
              aria-label={isFullscreen ? '退出全屏' : '全屏'}
              onClick={() => setIsFullscreen((value) => !value)}
            >
              <XIcon name={isFullscreen ? 'ep:close' : 'ep:full-screen'} size={16} />
            </button>
          )}
        </div>
      }
      width={resolvedWidth}
      style={contentStyle}
      centered={!isFullscreen}
      destroyOnClose={destroyOnClose}
      getContainer={transfer ? undefined : false}
      maskClosable={false}
      keyboard={false}
      onCancel={handleCancel}
      footer={showFooter ? (footer ?? defaultFooter) : null}
      wrapClassName={`x-modal${isFullscreen ? ' is-fullscreen' : ''}${resize ? ' is-resizable' : ''}${className ? ` ${className}` : ''}`}
    >
      <div ref={modalRef} className="x-modal__body">
        {loading ? (
          <div className="x-modal__loading">
            <Spin />
          </div>
        ) : (
          children
        )}
      </div>
    </Modal>
  )
}

export default XModal
