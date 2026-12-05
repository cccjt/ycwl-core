/**
 * 权限上下文：由业务项目注入，本库不关心权限数据来源。
 * 与 Vue 版 AuthContextType 字段完全一致，便于双端共用同一份权限定义。
 */
export interface AuthContextType {
  getPermissions: () => string[]
  getRoleKey: () => string
}

/** 路由元信息；React 侧同时兼容 vue-router 风格的 meta 与 react-router 的 handle。 */
export interface AdminRouteMeta {
  /** 是否固定在标签导航栏 */
  isAffix?: boolean
  /** 为 true 时不在侧边栏出现，如 404、login */
  hidden?: boolean
  /** 侧边栏与面包屑展示名 */
  title?: string
  icon?: string
  /** 是否参与标签页缓存（React 侧作为 keep-alive 等价标识使用） */
  keepAlive?: boolean
  /** 显示高亮的路由路径 */
  activeMenu?: string
  /** 跟随哪个路由进行权限过滤 */
  followAuth?: string
  /** 路径权限 */
  auth?: string | string[]
  /** 角色权限 */
  role?: string | string[]
}

/**
 * 布局可接受的最小路由结构。
 * 不直接引用 vue-router 类型，React 项目可传 react-router 路由、后端菜单或手写配置。
 */
export interface AdminRouteRecord {
  path?: string
  name?: string | number | symbol
  children?: AdminRouteRecord[]
  meta?: AdminRouteMeta
  /** react-router v7 useMatches() 返回项上的 handle 字段，语义等同 meta */
  handle?: AdminRouteMeta
}

/** 权限上下文，由业务项目注入 */
let authContext: AuthContextType = {
  getPermissions: () => [],
  getRoleKey: () => '',
}

export const setupAuthContext = (ctx: AuthContextType) => {
  authContext = ctx
}

export const getAuthContext = (): AuthContextType => authContext

export const hasAuth = (value: string): boolean => {
  if (!value) return true
  return checkAuthPermiss(value)
}

const userPermissionsHasAuth = (authName: string): boolean => {
  return authContext.getPermissions().findIndex((permissionsPath: string) => permissionsPath.toLowerCase() === authName.toLowerCase()) > -1
}

/** 检查路径权限；数组表示任一命中即可（与 Vue 版一致，不是 AND 策略）。 */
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

/** 检查角色权限。 */
export const checkRolePermiss = (roleName: string | string[]): boolean => {
  const userRoleKey = authContext.getRoleKey().toLowerCase()
  if (typeof roleName === 'string') {
    return roleName.toLowerCase() === userRoleKey
  }
  if (Array.isArray(roleName)) {
    return roleName.some((roleItem) => checkRolePermiss(roleItem))
  }
  return false
}

/** 递归按条件过滤路由；返回新数组，不就地修改调用方配置。 */
export function generateRoutesAndMenus<T extends AdminRouteRecord>(routes: T[], filterFn: (item: T) => boolean): T[] {
  return routes
    .map((item) => {
      const children = item.children?.length ? generateRoutesAndMenus(item.children as T[], filterFn) : item.children
      return children === item.children ? item : ({ ...item, children } as T)
    })
    .filter((item) => filterFn(item))
}

/** 合并基础路由与经过 auth/role 过滤的动态路由；auth 与 role 之间是「任一满足」。 */
export function generateMenus<T extends AdminRouteRecord>(baseRoutes: T[], dynamicRoutes: T[]): T[] {
  const filtered = generateRoutesAndMenus(dynamicRoutes, (item) => {
    const meta = (item.meta || item.handle || {}) as AdminRouteMeta
    const auth = meta.auth
    const role = meta.role
    return !!(auth === undefined && role === undefined) || (auth !== undefined && checkAuthPermiss(auth)) || (role !== undefined && checkRolePermiss(role))
  })
  return baseRoutes.concat(filtered)
}

/** React 组件用：读取当前权限上下文（不缓存，保证注入后立即生效）。 */
export const readAuthPermissions = (): string[] => authContext.getPermissions()
