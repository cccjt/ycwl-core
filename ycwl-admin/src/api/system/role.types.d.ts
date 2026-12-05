import type { PageQuery } from '@ycwlsoft/admin-core/utils/framework'

/** 角色状态：0 启用，1 禁用 */
export type RoleStatus = 0 | 1

/** 角色列表展示数据 */
export interface RoleVO {
  id: number
  roleName: string
  roleKey: string
  remark: string
  status: RoleStatus
  createTime: string
}

/** 角色分页查询条件 */
export interface RolePageParams extends PageQuery {
  keyword?: string
}

/** 新增角色参数 */
export interface RoleCreateParams {
  roleName: string
  roleKey: string
  remark: string
  status: RoleStatus
}

/** 更新角色参数 */
export interface RoleUpdateParams extends RoleCreateParams {
  id: number
}

/** 角色下拉选项 */
export interface RoleOptionVO {
  roleName: string
  roleKey: string
}
