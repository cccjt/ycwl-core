/**
 * 系统角色标识。
 * 与后端授权点保持一致，新增角色时先确认后端实际 roleKey 再补充。
 */
export const RoleEnum = {
  SUPER_ADMIN: 'super-admin',
  SYSTEM_ADMIN: 'system-admin',
  SYSTEM_USER: 'system-user',
} as const

/** 通用启用状态：0 启用，1 禁用 */
export const StatusEnum = {
  ENABLE: 0,
  DISABLE: 1,
} as const
