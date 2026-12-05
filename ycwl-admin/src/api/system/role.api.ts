import { assertPageResult } from '@ycwlsoft/admin-core'
import type { PageResult } from '@ycwlsoft/admin-core'
import type { RoleCreateParams, RoleOptionVO, RolePageParams, RoleUpdateParams, RoleVO } from './role.types'
import { mockCreateRole, mockDeleteRole, mockGetRoleOptions, mockGetRolePage, mockUpdateRole } from '@/mocks/role.mock'

/**
 * 角色管理接口（本地 mock）。
 * 接入真实后端时替换为 http.request，并先核对后端 Controller 路径与 VO 字段。
 */
export async function getRolePageApi(params: RolePageParams): Promise<PageResult<RoleVO>> {
  return assertPageResult<RoleVO>(await mockGetRolePage(params))
}

/** 角色下拉选项 */
export function getRoleOptionsApi(): Promise<RoleOptionVO[]> {
  return mockGetRoleOptions()
}

/** 新增角色 */
export function createRoleApi(data: RoleCreateParams): Promise<void> {
  return mockCreateRole(data)
}

/** 更新角色 */
export function updateRoleApi(data: RoleUpdateParams): Promise<void> {
  return mockUpdateRole(data)
}

/** 删除角色 */
export function deleteRoleApi(id: number): Promise<void> {
  return mockDeleteRole(id)
}
