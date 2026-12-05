import type { UserStatus } from '@/api/system/user.types'

/** 用户列表筛选条件（空字符串表示未选择） */
export interface UserPageFilter {
  keyword: string
  status: UserStatus | ''
}

/** 用户新增 / 编辑表单模型 */
export interface UserFormModel {
  id?: number
  username: string
  realName: string
  roleKey: string
  status: UserStatus
}

export {}
