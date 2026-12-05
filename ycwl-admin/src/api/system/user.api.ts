import { assertPageResult } from '@ycwlsoft/admin-core'
import type { PageResult } from '@ycwlsoft/admin-core'
import type { UserCreateParams, UserPageParams, UserUpdateParams, UserVO } from './user.types'
import { mockCreateUser, mockDeleteUser, mockGetUserPage, mockToggleUserStatus, mockUpdateUser } from '@/mocks/user.mock'

/**
 * 用户管理接口（本地 mock）。
 * 接入真实后端时替换为 http.request，示例：
 * return assertPageResult<UserVO>(await http.request({ method: 'GET', url: '/admin/user/page', params }))
 */
export async function getUserPageApi(params: UserPageParams): Promise<PageResult<UserVO>> {
  return assertPageResult<UserVO>(await mockGetUserPage(params))
}

/** 新增用户 */
export function createUserApi(data: UserCreateParams): Promise<void> {
  return mockCreateUser(data)
}

/** 更新用户 */
export function updateUserApi(data: UserUpdateParams): Promise<void> {
  return mockUpdateUser(data)
}

/** 删除用户 */
export function deleteUserApi(id: number): Promise<void> {
  return mockDeleteUser(id)
}

/** 启用 / 禁用用户 */
export function toggleUserStatusApi(id: number, status: 0 | 1): Promise<void> {
  return mockToggleUserStatus(id, status)
}
