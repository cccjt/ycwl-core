import { Image } from 'antd'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'

export interface XUploadProps {
  /** 允许上传的类型，如 image/* */
  accept?: string
  multiple?: boolean
  /** 已存在的图片地址，用于回显 */
  imgSrc?: string
  /** base64 回显，与 imgSrc 等价 */
  imgBase64?: string
  /** 占位图标尺寸 */
  fontSize?: number
  /** 把服务端返回的路径转换为可访问 URL */
  getImgUrl?: (path: string) => string
  className?: string
  style?: CSSProperties
  /** 自定义渲染：拿到当前选中文件 */
  children?: (files: File[]) => ReactNode
  /** 自定义占位内容 */
  placeholder?: ReactNode
  /** 单选时返回 File，多选时返回 File[] */
  onChange?: (files: File[] | File) => void
  onDelete?: (file: File) => void
}

export interface XUploadRef {
  clearFiles: () => void
  open: () => void
}

/**
 * 文件/图片选择器：支持点击与拖拽。
 * 与 Vue 版一致——非 multiple 时只保留一个预览，选中后再次点击不再打开选择框。
 */
export const XUpload = forwardRef<XUploadRef, XUploadProps>(function XUpload(props, ref) {
  const { accept = '', multiple = false, imgSrc = '', imgBase64 = '', fontSize = 32, getImgUrl, className = '', style, children, placeholder, onChange, onDelete } =
    props
  const inputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [uploadFiles, setUploadFiles] = useState<File[]>([])

  // imgSrc / imgBase64 变化时同步预览；有 getImgUrl 则先转换。
  useEffect(() => {
    const source = imgSrc || imgBase64
    if (source) {
      setPreviewUrl(getImgUrl?.(source) || source)
    }
  }, [imgSrc, imgBase64, getImgUrl])

  const acceptFiles = (files: File[]) => {
    if (!multiple && files.length >= 1) {
      setUploadFiles([files[0]])
      setPreviewUrl(URL.createObjectURL(files[0]))
      onChange?.(files[0])
      return
    }
    // 按 name/size/type 去重，避免拖拽重复添加同一文件。
    const next = [...uploadFiles]
    for (const file of files) {
      const existed = next.some((item) => item.name === file.name && item.size === file.size && item.type === file.type)
      if (!existed) {
        next.push(file)
        setPreviewUrl(URL.createObjectURL(file))
      }
    }
    if (next.length !== uploadFiles.length) {
      setUploadFiles(next)
      onChange?.(next)
    }
  }

  const handleOpen = () => {
    if (!multiple && previewUrl) return
    inputRef.current?.click()
  }

  const handleDelete = (event: MouseEvent) => {
    event.stopPropagation()
    const deleted = uploadFiles[0]
    setPreviewUrl('')
    if (deleted) {
      setUploadFiles((prev) => prev.slice(1))
      onDelete?.(deleted)
    }
    if (inputRef.current) inputRef.current.value = ''
  }

  useImperativeHandle(ref, () => ({
    clearFiles: () => {
      setUploadFiles([])
      setPreviewUrl('')
      if (inputRef.current) inputRef.current.value = ''
    },
    open: handleOpen,
  }))

  return (
    <div
      className={`x-upload${className ? ` ${className}` : ''}`}
      style={style}
      onClick={handleOpen}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        acceptFiles(Array.from(event.dataTransfer.files))
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        style={{ display: 'none' }}
        onChange={(event) => {
          const files = event.target.files
          if (files && files.length > 0) acceptFiles(Array.from(files))
        }}
      />
      {children ? (
        children(uploadFiles)
      ) : previewUrl ? (
        <div className="x-upload__preview">
          <Image src={previewUrl} preview={false} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          <span className="x-upload__delete" style={{ fontSize }} onClick={handleDelete} role="button" aria-label="删除">
            ×
          </span>
        </div>
      ) : (
        <div className="x-upload__placeholder">
          {placeholder ?? (
            <span className="x-upload__icon" style={{ fontSize }}>
              ⬆
            </span>
          )}
        </div>
      )}
    </div>
  )
})

export default XUpload
