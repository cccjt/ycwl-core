import { cache, CACHE_KEY } from '@ycwlsoft/admin-core'
import type { LoginParams, LoginVO, UserInfo } from '@/api/account.types'

/**
 * 本地演示账号。
 * 仅用于示意项目开箱运行；接入真实后端后整个 mock 模块可删除。
 */
interface DemoAccount {
  password: string
  user: UserInfo
}

const TOKEN_PREFIX = 'demo-token:'

const demoAccounts: Record<string, DemoAccount> = {
  admin: {
    password: 'demo123',
    user: {
      id: 1,
      username: 'admin',
      realName: '演示管理员',
      status: 0,
      role: { id: 1, title: '超级管理员', roleKey: 'super-admin' },
      permissions: [
        '/admin/user/page',
        '/admin/user/create',
        '/admin/user/update',
        '/admin/user/delete',
        '/admin/role/page',
        '/admin/role/create',
        '/admin/role/update',
        '/admin/role/delete',
      ],
    },
  },
  operator: {
    password: 'demo123',
    user: {
      id: 2,
      username: 'operator',
      realName: '演示运营',
      status: 0,
      role: { id: 2, title: '系统用户', roleKey: 'system-user' },
      // 只有查看与编辑权限，用于演示菜单过滤和 v-auth 按钮隐藏
      permissions: ['/admin/user/page', '/admin/user/update'],
    },
  },
}

/** 复制一份用户信息，避免页面修改 mock 原始数据 */
const cloneUser = (user: UserInfo): UserInfo => ({
  ...user,
  role: { ...user.role },
  permissions: [...user.permissions],
})

const delay = (ms = 160) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** 模拟登录：账号密码错误时抛出可展示的错误信息 */
export async function mockLogin(params: LoginParams): Promise<LoginVO> {
  await delay(240)
  const account = demoAccounts[params.username.trim()]
  if (!account || account.password !== params.password) {
    throw new Error('账号或密码错误')
  }
  return {
    token: `${TOKEN_PREFIX}${params.username.trim()}`,
    timeout: 7200,
  }
}

/** 模拟获取用户信息：通过 token 反查演示账号 */
export async function mockGetUserInfo(): Promise<UserInfo> {
  await delay()
  const token = (cache.get(CACHE_KEY.TOKEN) as string) || ''
  if (!token.startsWith(TOKEN_PREFIX)) {
    throw new Error('登录状态已失效，请重新登录')
  }
  const username = token.slice(TOKEN_PREFIX.length)
  const account = demoAccounts[username]
  if (!account) {
    throw new Error('登录状态已失效，请重新登录')
  }
  return cloneUser(account.user)
}

/** 模拟退出登录，本地 token 由 store 清理 */
export async function mockLogout(): Promise<void> {
  await delay(80)
}

/** 供登录页展示的演示账号提示 */
export const demoAccountTips = [
  { username: 'admin', password: 'demo123', role: '超级管理员（全部权限）' },
  { username: 'operator', password: 'demo123', role: '系统用户（只读 + 编辑）' },
]
