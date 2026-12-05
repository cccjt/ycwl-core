import type { LoginParams, LoginVO, UserInfo } from './account.types'
import { mockGetUserInfo, mockLogin, mockLogout } from '@/mocks/account.mock'

/**
 * 认证接口。
 *
 * 当前为本地 mock，保证示例项目无需后端即可运行。
 * 接入真实后端时按下述方式替换（路径以实际 Controller 为准）：
 *
 * export function loginApi(params: LoginParams) {
 *   return http.request<LoginVO>({ method: 'POST', url: '/login', data: params })
 * }
 * export function getUserInfoApi() {
 *   return http.request<UserInfo>({ method: 'GET', url: '/user/info' })
 * }
 */
export function loginApi(params: LoginParams): Promise<LoginVO> {
  return mockLogin(params)
}

/** 获取当前登录用户信息 */
export function getUserInfoApi(): Promise<UserInfo> {
  return mockGetUserInfo()
}

/** 退出登录 */
export function logoutApi(): Promise<void> {
  return mockLogout()
}
