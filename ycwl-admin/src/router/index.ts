import { createRouter, createWebHashHistory } from 'vue-router'
import { pageDone, pageStart, message } from '@ycwlsoft/admin-core'
import { baseRoutes } from './baseRoutes'
import { getToken, useUserStore } from '@/store/modules/user'

/** 路由白名单：无需登录即可访问 */
const whiteList = ['/login']

export const router = createRouter({
  history: createWebHashHistory(),
  strict: true,
  routes: baseRoutes,
  scrollBehavior: () => ({ left: 0, top: 0 }),
})

/**
 * 全局前置守卫：
 * 1. 无 token 时拦截到登录页并携带回跳地址
 * 2. 有 token 但尚未加载用户信息时，先拉取用户信息并生成动态路由
 * 3. 拉取失败视为登录失效，清理登录态后回到登录页
 */
router.beforeEach(async (to) => {
  pageStart()

  const token = getToken()
  if (!token) {
    if (whiteList.includes(to.path)) {
      return true
    }
    return { path: '/login', query: { redirect: to.fullPath }, replace: true }
  }

  if (to.path === '/login') {
    return { path: '/', replace: true }
  }

  const userStore = useUserStore()
  if (userStore.asideMenus.length === 0) {
    try {
      await userStore.getUserInfoSync()
      // 动态路由注册完成后重新匹配当前地址，避免首次进入白屏
      return { path: to.path, query: to.query, replace: true }
    } catch (error) {
      userStore.removeToken()
      message.error(error instanceof Error ? error.message : '登录状态已失效')
      return { path: '/login', replace: true }
    }
  }

  return true
})

router.afterEach(() => pageDone())

/** 读取路由 query / params 中的数字参数 */
export const getQueryNumber = <T>(key: string, def?: number): T => {
  const query = Object.assign(router.currentRoute.value.query, router.currentRoute.value.params)
  return (query[key] ? Number(query[key]) : def) as T
}
