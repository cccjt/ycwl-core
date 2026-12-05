import type { PageResult } from '@ycwlsoft/admin-core/utils/framework'
import type { RoleCreateParams, RoleOptionVO, RolePageParams, RoleUpdateParams, RoleVO } from '@/api/system/role.types'

/** 演示角色数据，仅存在内存中 */
const demoRoles: RoleVO[] = [
  {
    id: 1,
    roleName: '超级管理员',
    roleKey: 'super-admin',
    remark: '拥有全部菜单与操作权限',
    status: 0,
    createTime: '2026-01-06 09:10:00',
  },
  {
    id: 2,
    roleName: '系统管理员',
    roleKey: 'system-admin',
    remark: '可维护用户与角色，不可删除超级管理员',
    status: 0,
    createTime: '2026-01-06 09:12:00',
  },
  {
    id: 3,
    roleName: '系统用户',
    roleKey: 'system-user',
    remark: '仅可查看列表与编辑本人负责的数据',
    status: 0,
    createTime: '2026-01-06 09:14:00',
  },
  {
    id: 4,
    roleName: '审计员',
    roleKey: 'auditor',
    remark: '只读角色，用于演示禁用状态',
    status: 1,
    createTime: '2026-04-18 15:30:00',
  },
]

let nextRoleId = 5

const delay = (ms = 160) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const formatNow = (): string => {
  const date = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds(),
  )}`
}

/** 模拟角色分页查询 */
export async function mockGetRolePage(params: RolePageParams): Promise<PageResult<RoleVO>> {
  await delay()
  const keyword = params.keyword?.trim().toLowerCase() || ''
  const list = demoRoles.filter(
    (role) => !keyword || role.roleName.toLowerCase().includes(keyword) || role.roleKey.toLowerCase().includes(keyword),
  )
  const start = (params.page - 1) * params.size
  return {
    list: list.slice(start, start + params.size).map((role) => ({ ...role })),
    total: list.length,
    page: params.page,
    pageSize: params.size,
  }
}

/** 角色下拉选项：用户管理表单使用 */
export async function mockGetRoleOptions(): Promise<RoleOptionVO[]> {
  await delay(80)
  return demoRoles.filter((role) => role.status === 0).map((role) => ({ roleName: role.roleName, roleKey: role.roleKey }))
}

/** 模拟新增角色 */
export async function mockCreateRole(params: RoleCreateParams): Promise<void> {
  await delay()
  if (demoRoles.some((role) => role.roleKey === params.roleKey)) {
    throw new Error('角色标识已存在')
  }
  demoRoles.push({ ...params, id: nextRoleId++, createTime: formatNow() })
}

/** 模拟更新角色 */
export async function mockUpdateRole(params: RoleUpdateParams): Promise<void> {
  await delay()
  const target = demoRoles.find((role) => role.id === params.id)
  if (!target) {
    throw new Error('角色不存在或已被删除')
  }
  Object.assign(target, params)
}

/** 模拟删除角色 */
export async function mockDeleteRole(id: number): Promise<void> {
  await delay()
  const index = demoRoles.findIndex((role) => role.id === id)
  if (index < 0) {
    throw new Error('角色不存在或已被删除')
  }
  if (demoRoles[index].roleKey === 'super-admin') {
    throw new Error('内置角色不可删除')
  }
  demoRoles.splice(index, 1)
}
