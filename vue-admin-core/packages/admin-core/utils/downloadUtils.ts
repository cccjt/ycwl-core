import axios, { AxiosProgressEvent } from 'axios'
import * as CryptoJS from 'crypto-js'

const download0 = (data: Blob, fileName: string, mineType: string) => {
  // 创建 blob
  const blob = new Blob([data], { type: mineType })
  // 创建 href 超链接，点击进行下载
  window.URL = window.URL || window.webkitURL
  const href = URL.createObjectURL(blob)
  const downA = document.createElement('a')
  downA.href = href
  downA.download = fileName
  downA.click()
  // 销毁超连接
  window.URL.revokeObjectURL(href)
}

const blobToDataUrl = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = function () {
      // 图片base64化
      resolve(this.result as string)
    }
    if (file) {
      reader.readAsDataURL(file)
    }
  })
}

/**
 * 文件url下载
 * @param {string} url 文件地址
 * @param {string} fileName 下载文件名
 */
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

/**
 * 与类型声明保持一致：url 下载
 */
export const downloadFile = (url: string, filename = 'download', onDownloadProgress?: (progressEvent: AxiosProgressEvent) => void) => {
  return downloadUrl(url, filename, onDownloadProgress)
}

/**
 * 与类型声明保持一致：blob 下载
 */
export const downloadBlob = (blob: Blob, filename: string) => {
  return download0(blob, filename, blob.type || 'application/octet-stream')
}

export const DownloadUtils = {
  download0,
  downloadUrl,
  blobToDataUrl,
  // 下载 Excel 方法
  excel: (data: Blob, fileName: string) => {
    download0(data, fileName, 'application/vnd.ms-excel')
  },
  // 下载 Word 方法
  word: (data: Blob, fileName: string) => {
    download0(data, fileName, 'application/msword')
  },
  // 下载 Zip 方法
  zip: (data: Blob, fileName: string) => {
    download0(data, fileName, 'application/zip')
  },
  // 下载 Html 方法
  html: (data: Blob, fileName: string) => {
    download0(data, fileName, 'text/html')
  },
  // 下载 Markdown 方法
  markdown: (data: Blob, fileName: string) => {
    download0(data, fileName, 'text/markdown')
  },
  fileMd5(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const arrayBuffer = e.target?.result as ArrayBuffer
        const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer)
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
