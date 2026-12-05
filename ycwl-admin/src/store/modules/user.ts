import { defineStore, getActivePinia } from 'pinia'
import { baseRoutes, dynamicRoutes } from '@/router/baseRoutes'
import { router } from '@/router'
import { getUserInfoApi, loginApi, logoutApi } from '@/api/account.api'
import type { LoginParams, UserInfo } from '@/api/account.types'
import { cache, CACHE_KEY, generateMenus, message } from '@ycwlsoft/admin-core'
import type { AdminLayoutMenuItem } from '@ycwlsoft/admin-core/layout'

/** 读取登录 token：Pinia 未激活时只读缓存，保证请求层与路由守卫可安全调用 */
export const getToken = (): string => {
  const cached = (cache.get(CACHE_KEY.TOKEN) as string) || ''
  if (!getActivePinia()) {
    return cached
  }
  const userStore = useUserStore()
  if (!userStore.token) {
    userStore.token = cached
  }
  return userStore.token || ''
}

/** 未登录时的空用户，字段与后端 UserInfo 保持一致 */
const createEmptyUserInfo = (): UserInfo => ({
  id: 0,
  username: '',
  realName: '',
  status: 0,
  role: { id: 0, title: '', roleKey: '' },
  permissions: [],
})

interface UserState {
  token: string | null
  tokenTime: number
  asideMenus: AdminLayoutMenuItem[]
  userInfo: UserInfo
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    token: null,
    tokenTime: 7200,
    asideMenus: [],
    userInfo: createEmptyUserInfo(),
  }),
  getters: {
    getMenus: (state) => state.asideMenus,
    permissions: (state) => state.userInfo.permissions,
    /** 当前身份角色标识，权限指令与菜单过滤都依赖该值 */
    roleKey: (state) => state.userInfo.role?.roleKey || '',
    getUser: (state) => state.userInfo,
    isAdmin(): boolean {
      return this.roleKey.toLowerCase() === 'system-admin'
    },
    isSuperAdmin(): boolean {
      return this.roleKey.toLowerCase() === 'super-admin'
    },
  },
  actions: {
    /** 账号密码登录：成功后立即拉取用户信息并生成动态菜单 */
    async login(params: LoginParams) {
      const result = await loginApi(params)
      this.setToken(result.token)
      this.tokenTime = result.timeout
      try {
        await this.getUserInfoSync()
      } catch (error) {
        // 用户信息获取失败时回滚 token，避免停留在「有 token 但无身份」的中间态
        this.removeToken()
        throw error
      }
      message.success('登录成功')
      return result
    },
    setToken(token: string) {
      this.token = token
      cache.set(CACHE_KEY.TOKEN, token, this.tokenTime)
    },
    /** 获取用户信息，并以此生成菜单与可访问路由 */
    async getUserInfoSync() {
      const userInfo = await getUserInfoApi()
      this.setAccountInfo(userInfo)
      return userInfo
    },
    setAccountInfo(userInfo: UserInfo) {
      if (!userInfo || !userInfo.id) {
        this.removeToken()
        return
      }
      this.userInfo = userInfo
      this.generateMenus()
    },
    /** 依据 baseRoutes + dynamicRoutes 中声明的 auth/role 生成侧边菜单 */
    generateMenus() {
      const menus = generateMenus(baseRoutes, dynamicRoutes)
      this.asideMenus = menus as AdminLayoutMenuItem[]
      menus.forEach((route) => router.addRoute(route))
    },
    /** 清理登录态；不刷新页面，由调用方决定跳转 */
    removeToken() {
      this.token = null
      this.asideMenus = []
      this.userInfo = createEmptyUserInfo()
      cache.delete(CACHE_KEY.TOKEN)
    },
    async logout() {
      try {
        await logoutApi()
      } finally {
        this.removeToken()
        message.success('已退出登录')
        await router.replace('/login')
      }
    },
    /** 登录过期统一提示并回到登录页 */
    sessionTimeout() {
      message.error('登录已过期，请重新登录')
      this.removeToken()
      void router.replace('/login')
    },
  },
})
