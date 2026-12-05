import axios, { type AxiosProgressEvent } from 'axios'
import * as CryptoJS from 'crypto-js'

const downloadBlobInner = (data: Blob, fileName: string, mimeType: string) => {
  const blob = new Blob([data], { type: mimeType })
  const href = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = href
  anchor.download = fileName
  anchor.click()
  URL.revokeObjectURL(href)
}

const blobToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = function () {
      resolve(this.result as string)
    }
    if (file) {
      reader.readAsDataURL(file)
    }
  })

/** 通过 URL 下载文件；进度回调与 Vue 版一致。 */
function downloadUrl(url: string, fileName: string, onDownloadProgress?: (progressEvent: AxiosProgressEvent) => void) {
  axios
    .get(url, { responseType: 'blob', onDownloadProgress })
    .then((response) => {
      const blob = new Blob([response.data])
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = fileName
      link.click()
      URL.revokeObjectURL(link.href)
    })
    .catch(console.error)
}

export const downloadFile = (url: string, filename = 'download', onDownloadProgress?: (progressEvent: AxiosProgressEvent) => void) => {
  return downloadUrl(url, filename, onDownloadProgress)
}

export const downloadBlob = (blob: Blob, filename: string) => {
  return downloadBlobInner(blob, filename, blob.type || 'application/octet-stream')
}

export const DownloadUtils = {
  download0: downloadBlobInner,
  downloadUrl,
  blobToDataUrl,
  /** 下载 Excel */
  excel: (data: Blob, fileName: string) => {
    downloadBlobInner(data, fileName, 'application/vnd.ms-excel')
  },
  /** 下载 Word */
  word: (data: Blob, fileName: string) => {
    downloadBlobInner(data, fileName, 'application/msword')
  },
  /** 下载 Zip */
  zip: (data: Blob, fileName: string) => {
    downloadBlobInner(data, fileName, 'application/zip')
  },
  /** 下载 Html */
  html: (data: Blob, fileName: string) => {
    downloadBlobInner(data, fileName, 'text/html')
  },
  /** 下载 Markdown */
  markdown: (data: Blob, fileName: string) => {
    downloadBlobInner(data, fileName, 'text/markdown')
  },
  /** 计算文件 MD5，用于秒传/去重 */
  fileMd5(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const arrayBuffer = e.target?.result as ArrayBuffer
        const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer as unknown as number[])
        const hash = CryptoJS.MD5(wordArray).toString()
        resolve(hash)
      }
      reader.onerror = (e) => {
        reject(e)
      }
      reader.readAsArrayBuffer(file)
    })
  },
}

/** 按扩展名返回图标名，与 Vue 版一致（iconify 命名）。 */
export const fileIcon = (fileName: string) => {
  const suffix = fileName.substring(fileName.lastIndexOf('.') + 1)
  switch (suffix) {
    case 'doc':
    case 'docx':
      return 'ant-design:file-word-outlined'
    case 'xls':
    case 'xlsx':
      return 'uiw:file-excel'
    case 'pdf':
      return 'ant-design:file-pdf-twotone'
    case 'mp3':
    case 'wav':
      return 'marketeq:mp3-player'
    default:
      return 'ph:file-arrow-up-light'
  }
}
