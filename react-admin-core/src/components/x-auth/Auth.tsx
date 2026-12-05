import type { ReactNode } from 'react'
import { checkAuthPermiss, checkRolePermiss, hasAuth as hasAuthValue } from '../../utils/permission'

export interface AuthProps {
  /** 需要的权限标识；数组表示任一命中 */
  value?: string | string[]
  /** 需要的角色标识；数组表示任一命中 */
  role?: string | string[]
  /** 无权限时的替代内容，默认不渲染 */
  fallback?: ReactNode
  children?: ReactNode
}

/**
 * 权限占位组件，替代 Vue 的 v-auth / v-role 指令。
 * 与指令一致：只控制 UI 可见性，后端必须再次校验权限与数据范围。
 *
 * 注意：权限上下文是模块级可变状态，登录/切换身份后需要让对应子树重新渲染，
 * 这一点与 Vue 版行为一致（指令在 mounted 时求值）。
 */
export function Auth({ value, role, fallback = null, children }: AuthProps) {
  let allowed = true
  if (value !== undefined) {
    allowed = checkAuthPermiss(value)
  } else if (role !== undefined) {
    allowed = checkRolePermiss(role)
  }
  return <>{allowed ? children : fallback}</>
}

/**
 * 权限判断 hook。
 * 返回稳定函数，可在事件与渲染中复用；同样不感知上下文变更时机。
 */
export function useAuth() {
  return {
    /** 单个权限标识是否命中（空值视为通过） */
    hasAuth: (value: string) => hasAuthValue(value),
    /** 权限路径是否命中；数组为任一命中 */
    checkAuth: (value: string | string[]) => checkAuthPermiss(value),
    /** 角色是否命中；数组为任一命中 */
    checkRole: (value: string | string[]) => checkRolePermiss(value),
  }
}

export default Auth
