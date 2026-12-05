import type { PageQuery } from '@ycwlsoft/admin-core/utils/framework'

/** 用户状态：0 启用，1 禁用 */
export type UserStatus = 0 | 1

/** 用户列表展示数据 */
export interface UserVO {
  id: number
  username: string
  realName: string
  roleKey: string
  roleTitle: string
  status: UserStatus
  createTime: string
}

/** 用户分页查询条件 */
export interface UserPageParams extends PageQuery {
  keyword?: string
  status?: UserStatus
}

/** 新增用户参数 */
export interface UserCreateParams {
  username: string
  realName: string
  roleKey: string
  status: UserStatus
}

/** 更新用户参数：白名单字段，不提交 id 之外的只读内容 */
export interface UserUpdateParams extends UserCreateParams {
  id: number
}
