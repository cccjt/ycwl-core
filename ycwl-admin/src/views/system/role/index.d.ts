import type { RoleStatus } from '@/api/system/role.types'

/** 角色列表筛选条件 */
export interface RolePageFilter {
  keyword: string
}

/** 角色新增 / 编辑表单模型 */
export interface RoleFormModel {
  id?: number
  roleName: string
  roleKey: string
  remark: string
  status: RoleStatus
}

export {}
