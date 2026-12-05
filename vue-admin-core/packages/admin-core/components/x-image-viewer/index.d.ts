export type FileType = {
  id?: string
  type?: string
  imageUrl?: string
  thumbUrl?: string
  progress?: number
  ossPath?: string
  fileMd5?: string
  getAll?: boolean
}

// 组件属性直接从实现推导，避免引用不存在的 props 文件。
export type XImageViewerProps = InstanceType<(typeof import('./XImageViewer.vue'))['default']>['$props']
export { default as XImageViewer } from './XImageViewer.vue'
