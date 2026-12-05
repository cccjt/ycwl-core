export * from './framework'
export * from './http'
export * from './permission'
export * from './cacheUtil'
export * from './regex'
export * from './themeUtil'
export * from './message'
export * from './bus'
export * from './logger'
export * from './helper'
export * from './downloadUtils'
export * from './jsEncrypt'
export * from './imageUtils'
export * from './webSocket'

/**
 * 路由进度条。
 * 只导出进度条自身的开关；提示框的关闭统一走 message.closeLoading()，
 * 避免出现两个同名 closeLoading 让调用方困惑。
 */
export { pageStart, pageDone, openFullLoading, closeFullLoading } from './nprogress'
