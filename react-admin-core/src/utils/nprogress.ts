import NProgress from 'nprogress'

NProgress.configure({ showSpinner: false })

let startTimer: ReturnType<typeof setTimeout> | undefined
let started = false
const START_DELAY = 120
let mask: HTMLElement | undefined

/**
 * 全屏进度遮罩。
 * 与 Vue 版使用 ElLoading 的视觉效果对齐，但不依赖任何组件库运行时。
 */
export const openFullLoading = () => {
  if (typeof document === 'undefined' || mask) return
  const element = document.createElement('div')
  element.className = 'x-admin-page-loading-mask'
  element.style.position = 'fixed'
  element.style.inset = '0'
  element.style.zIndex = '1999'
  element.style.display = 'flex'
  element.style.alignItems = 'center'
  element.style.justifyContent = 'center'
  element.style.pointerEvents = 'none'
  element.innerHTML = '<div class="x-admin-loading-spinner"></div>'
  document.body.appendChild(element)
  mask = element
  // 兜底：长期未关闭时自动关闭，避免卡住页面。
  setTimeout(() => closeFullLoading(), 3000)
}

export const closeFullLoading = () => {
  mask?.remove()
  mask = undefined
}

/** 路由切换开始：延迟 120ms 才出现进度条，避免闪屏。 */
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

/** 路由切换结束：无论是否已启动，都要清理状态。 */
export const pageDone = () => {
  if (startTimer) {
    clearTimeout(startTimer)
    startTimer = undefined
  }
  if (started) {
    NProgress.done()
  }
  started = false
  closeFullLoading()
}
