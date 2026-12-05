import { Image, Pagination, Spin } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { assertPageResult, type PageQuery, type PageResult } from '../../utils/framework'
import { message } from '../../utils/message'
import { XIcon } from '../x-icon'
import { XModal } from '../x-modal'

export interface ImageFileType {
  id?: string
  type?: string
  imageUrl?: string
  thumbUrl?: string
  progress?: number
  ossPath?: string
  fileMd5?: string
  getAll?: boolean
}

/** 兼容 Vue 版的 FileType 命名。 */
export type FileType = ImageFileType

export interface XImageViewerProps {
  /** 是否显示，等价于 Vue 版的 modelValue */
  open?: boolean
  modelValue?: boolean
  title?: string
  /** 必填：分页拉取图片 */
  getImgPageApi: (query: PageQuery) => Promise<PageResult<ImageFileType> | null>
  /** 上传图片，返回服务端记录 */
  uploadImgApi?: (data: { file: File; type: string }, onProgress?: (event: { progress?: number }) => void) => Promise<ImageFileType>
  /** 删除图片 */
  deleteImgApi?: (ossPath: string) => Promise<unknown>
  /** 每页数量 */
  pageSize?: number
  onClose?: () => void
  onSelect?: (file: ImageFileType) => void
  /** 兼容 Vue 版的 update:modelValue */
  onUpdateModelValue?: (open: boolean) => void
}

/**
 * 云端图片选择器：分页浏览、上传、删除、放大预览。
 * 复用 createAdminHttp 的分页契约（list/total/page/pageSize），不读 records。
 */
export function XImageViewer(props: XImageViewerProps) {
  const {
    open,
    modelValue,
    title = '云端图片',
    getImgPageApi,
    uploadImgApi,
    deleteImgApi,
    pageSize = 21,
    onClose,
    onSelect,
    onUpdateModelValue,
  } = props

  const visible = open ?? modelValue ?? false
  const [list, setList] = useState<ImageFileType[]>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ currentPage: 1, pageSize, total: 0 })
  const [previewIndex, setPreviewIndex] = useState<number | null>(null)
  const [uploadInput, setUploadInput] = useState<HTMLInputElement | null>(null)

  const fetchList = async (page = pagination.currentPage, size = pagination.pageSize) => {
    setLoading(true)
    try {
      const result = assertPageResult<ImageFileType>(await getImgPageApi({ page, size }))
      setList(result.list)
      setPagination({ currentPage: result.page, pageSize: result.pageSize, total: result.total })
    } finally {
      setLoading(false)
    }
  }

  // 打开时加载第一页；关闭后保留数据，避免重复请求。
  useEffect(() => {
    if (!visible) return
    void fetchList(1, pagination.pageSize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible])

  const close = () => {
    onUpdateModelValue?.(false)
    onClose?.()
  }

  const handleDelete = async (index: number) => {
    try {
      await message.confirm('是否删除?', '警告')
    } catch {
      return
    }
    const item = list[index]
    if (item?.ossPath && deleteImgApi) {
      await deleteImgApi(item.ossPath)
    }
    setList((prev) => prev.filter((_item, i) => i !== index))
  }

  const handleSelect = (item: ImageFileType) => {
    onSelect?.(item)
    close()
  }

  const previewList = useMemo(() => list.map((item) => item.imageUrl || item.thumbUrl || ''), [list])

  return (
    <XModal open={visible} title={title} width={986} showZoom onClose={close} footer={null}>
      <Spin spinning={loading}>
        <div className="x-image-list-container">
          {list.map((item, index) => (
            <div key={item.id || item.ossPath || index} className="x-image-item">
              <div className="x-image-item-actions">
                <XIcon
                  className="x-image-item-action-icon x-image-item-zoom-icon"
                  name="ep:zoom-in"
                  size={22}
                  button
                  onClick={() => setPreviewIndex(index)}
                />
                {deleteImgApi && (
                  <XIcon
                    className="x-image-item-action-icon x-image-item-delete-icon"
                    name="ep:delete"
                    size={22}
                    button
                    onClick={() => void handleDelete(index)}
                  />
                )}
              </div>
              <div className="x-image-item-content" onClick={() => handleSelect(item)}>
                <Image src={item.thumbUrl || item.imageUrl} preview={false} width="100%" height="100%" style={{ objectFit: 'contain' }} />
              </div>
            </div>
          ))}

          {list.length === 0 && uploadImgApi && (
            <div className="x-add-image-button" onClick={() => uploadInput?.click()}>
              <div className="x-add-image-content">
                <XIcon className="x-add-image-icon" name="ic:outline-plus" size={50} />
              </div>
            </div>
          )}
        </div>
      </Spin>

      <input
        ref={(node) => setUploadInput(node)}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={async (event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file || !uploadImgApi) return
          const uploaded = await uploadImgApi({ file, type: 'image' })
          setList((prev) => [...prev, uploaded])
        }}
      />

      <div className="x-image-viewer-footer">
        <Pagination
          size="small"
          current={pagination.currentPage}
          pageSize={pagination.pageSize}
          total={pagination.total}
          showSizeChanger={false}
          onChange={(page) => void fetchList(page, pagination.pageSize)}
        />
        <div className="x-image-viewer-footer__actions">
          {uploadImgApi && (
            <button type="button" className="x-btn-primary" onClick={() => uploadInput?.click()}>
              上传
            </button>
          )}
          <button type="button" className="x-btn-default" onClick={close}>
            关闭
          </button>
        </div>
      </div>

      {previewIndex !== null && previewList[previewIndex] && (
        <Image
          style={{ display: 'none' }}
          src={previewList[previewIndex]}
          preview={{
            visible: true,
            src: previewList[previewIndex],
            onVisibleChange: (value) => {
              if (!value) setPreviewIndex(null)
            },
          }}
        />
      )}
    </XModal>
  )
}

export default XImageViewer
