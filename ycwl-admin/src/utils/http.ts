import { cache, CACHE_KEY, createAdminHttp, message } from '@ycwlsoft/admin-core'

/**
 * 全局唯一请求实例。
 *
 * 当前示例的数据接口为本地 mock，本文件用于演示真实后端的接入位置：
 * - baseURL 来自环境变量 VITE_API_BASE_PATH
 * - 认证头从缓存动态读取，退出或切换账号后不会继续携带旧 token
 * - 错误提示统一在 onError 中处理一次，业务层只负责状态恢复
 *
 * 实际项目的鉴权头名称以所选后端为准（本项目后端使用 Sa-Token 时需改为对应 header）。
 */
export const http = createAdminHttp({
  baseURL: import.meta.env.VITE_API_BASE_PATH,
  timeout: 30000,
  getHeaders: () => {
    const token = (cache.get(CACHE_KEY.TOKEN) as string) || ''
    return token ? { [CACHE_KEY.TOKEN]: token } : {}
  },
  onError: (error) => {
    // 401 视为登录失效：清理本地登录态并回到登录页，避免继续重试
    if (error.status === 401 || error.code === 401) {
      useUserStore().sessionTimeout()
      return
    }
    message.error(error.message)
  },
})
