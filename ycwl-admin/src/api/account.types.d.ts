/** 登录请求参数 */
export interface LoginParams {
  username: string
  password: string
}

/** 登录结果：token 与有效期（秒） */
export interface LoginVO {
  token: string
  timeout: number
}

/** 角色信息 */
export interface RoleInfo {
  id: number
  title: string
  roleKey: string
}

/** 当前登录用户信息，与后端 UserInfoVO.account 对应 */
export interface UserInfo {
  id: number
  username: string
  realName: string
  status: number
  role: RoleInfo
  permissions: string[]
}
