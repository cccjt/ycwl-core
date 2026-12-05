import NProgress from 'nprogress'
import { ElLoading } from 'element-plus'

NProgress.configure({ showSpinner: false })

// element-plus LoadingInstance
let loading: any
let startTimer: ReturnType<typeof setTimeout> | undefined
let started = false
const START_DELAY = 120

export const openFullLoading = () => {
  loading = ElLoading.service({
    lock: false,
    background: 'rgba(0, 0, 0, 0)',
  })
  setTimeout(() => {
    // 兜底：长期未关闭时自动关闭，但要避免重复 close 报错
    closeLoading()
  }, 3000)
}
export const closeLoading = () => {
  // 防止在 loading 还没创建、或已被关闭/销毁时调用 close() 抛错
  try {
    if (loading && typeof loading.close === 'function') {
      loading.close()
    }
  } finally {
    loading = undefined
  }
}

export const pageStart = () => {
  if (startTimer) {
    clearTimeout(startTimer)
  }
  if (started) {
    return
  }
  startTimer = setTimeout(() => {
    startTimer = undefined
    started = true
    NProgress.start()
    openFullLoading()
  }, START_DELAY)
}
export const pageDone = () => {
  if (startTimer) {
    clearTimeout(startTimer)
    startTimer = undefined
  }
  if (started) {
    NProgress.done()
  }
  started = false
  closeLoading()
}
