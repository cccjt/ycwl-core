import { RouteRecordRaw } from 'vue-router'

export interface AuthContextType {
  getPermissions: () => string[]
  getRoleKey: () => string
}

// 权限上下文，由业务项目注入
let authContext: AuthContextType = {
  getPermissions: () => [],
  getRoleKey: () => '',
}

export const setupAuthContext = (ctx: AuthContextType) => {
  authContext = ctx
}

export const hasAuth = (value: string): boolean => {
  if (!value) return true
  return checkAuthPermiss(value)
}

const userPermissionsHasAuth = (authName: string): boolean => {
  return authContext.getPermissions().findIndex((permissionsPath: string) => permissionsPath.toLowerCase() === authName.toLowerCase()) > -1
}

// 检查路径权限
export const checkAuthPermiss = (authPath: string | string[]): boolean => {
  const userPermissions = authContext.getPermissions()
  if (userPermissions.length === 0) return false
  if (typeof authPath === 'string') {
    return userPermissionsHasAuth(authPath)
  }
  if (Array.isArray(authPath)) {
    return authPath.some((authName) => userPermissionsHasAuth(authName))
  }
  return false
}
// 检查角色权限
export const checkRolePermiss = (roleName: string | string[]): boolean => {
  const userRoleKey = authContext.getRoleKey().toLowerCase()
  if (typeof roleName === 'string') {
    return roleName.toLowerCase() === userRoleKey
  }
  if (Array.isArray(roleName)) {
    return roleName.some((roleItem) => {
      return checkRolePermiss(roleItem) // 角色权限
    })
  }
  return false
}

export const generateRoutesAndMenus = (menus: RouteRecordRaw[], filterFn: (item: RouteRecordRaw) => boolean) => {
  return menus.filter((item) => {
    if (item.children && item.children.length > 0) {
      item.children = generateRoutesAndMenus(item.children, filterFn)
    }
    return filterFn(item)
  })
}

export const generateMenus = (baseRoutes: RouteRecordRaw[], dynamicRoutes: RouteRecordRaw[]): RouteRecordRaw[] => {
  const _route: RouteRecordRaw[] = generateRoutesAndMenus(dynamicRoutes, (item: RouteRecordRaw): boolean => {
    const auth = item.meta?.auth as string | string[] | undefined
    const role = item.meta?.role as string | string[] | undefined
    return !!(!item.meta || (!auth && !role) || (auth && Boolean(checkAuthPermiss(auth))) || (role && Boolean(checkRolePermiss(role))))
  })
  return baseRoutes.concat(_route)
}
