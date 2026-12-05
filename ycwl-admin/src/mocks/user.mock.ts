import type { PageResult } from '@ycwlsoft/admin-core/utils/framework'
import type { UserCreateParams, UserPageParams, UserUpdateParams, UserVO } from '@/api/system/user.types'

/** 演示角色标识与名称映射，接入后端后由接口返回 */
const roleTitleMap: Record<string, string> = {
  'super-admin': '超级管理员',
  'system-admin': '系统管理员',
  'system-user': '系统用户',
}

/** 演示用户数据，仅存在内存中，刷新页面后恢复初始状态 */
const demoUsers: UserVO[] = [
  {
    id: 1,
    username: 'admin',
    realName: '演示管理员',
    roleKey: 'super-admin',
    roleTitle: '超级管理员',
    status: 0,
    createTime: '2026-01-06 09:12:30',
  },
  {
    id: 2,
    username: 'operator',
    realName: '演示运营',
    roleKey: 'system-user',
    roleTitle: '系统用户',
    status: 0,
    createTime: '2026-01-08 14:38:12',
  },
  {
    id: 3,
    username: 'linzhixia',
    realName: '林知夏',
    roleKey: 'system-admin',
    roleTitle: '系统管理员',
    status: 0,
    createTime: '2026-02-11 10:05:47',
  },
  {
    id: 4,
    username: 'chenyuan',
    realName: '陈予安',
    roleKey: 'system-user',
    roleTitle: '系统用户',
    status: 0,
    createTime: '2026-02-19 16:22:09',
  },
  {
    id: 5,
    username: 'xuwenxi',
    realName: '许闻溪',
    roleKey: 'system-user',
    roleTitle: '系统用户',
    status: 1,
    createTime: '2026-03-02 11:41:58',
  },
  {
    id: 6,
    username: 'zhouyubai',
    realName: '周屿白',
    roleKey: 'system-admin',
    roleTitle: '系统管理员',
    status: 0,
    createTime: '2026-03-15 08:56:21',
  },
  {
    id: 7,
    username: 'shenxingyao',
    realName: '沈星遥',
    roleKey: 'system-user',
    roleTitle: '系统用户',
    status: 0,
    createTime: '2026-04-07 19:33:05',
  },
  {
    id: 8,
    username: 'gunanqiao',
    realName: '顾南乔',
    roleKey: 'system-user',
    roleTitle: '系统用户',
    status: 1,
    createTime: '2026-04-21 15:18:44',
  },
  {
    id: 9,
    username: 'songqingyue',
    realName: '宋清越',
    roleKey: 'system-user',
    roleTitle: '系统用户',
    status: 0,
    createTime: '2026-05-09 13:27:36',
  },
  {
    id: 10,
    username: 'wenyining',
    realName: '温以宁',
    roleKey: 'system-admin',
    roleTitle: '系统管理员',
    status: 0,
    createTime: '2026-06-18 09:44:17',
  },
  {
    id: 11,
    username: 'luzhiyao',
    realName: '陆知遥',
    roleKey: 'system-user',
    roleTitle: '系统用户',
    status: 0,
    createTime: '2026-07-25 17:02:53',
  },
  {
    id: 12,
    username: 'tangyumo',
    realName: '唐予墨',
    roleKey: 'system-user',
    roleTitle: '系统用户',
    status: 0,
    createTime: '2026-08-30 10:36:28',
  },
]

let nextUserId = 13

const delay = (ms = 180) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** 生成与真实接口一致的创建时间文本 */
const formatNow = (): string => {
  const date = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds(),
  )}`
}

/** 模拟分页查询，返回标准 list/total/page/pageSize 结构 */
export async function mockGetUserPage(params: UserPageParams): Promise<PageResult<UserVO>> {
  await delay()
  const keyword = params.keyword?.trim().toLowerCase() || ''
  const list = demoUsers.filter((user) => {
    const matchKeyword = !keyword || user.username.toLowerCase().includes(keyword) || user.realName.toLowerCase().includes(keyword)
    const matchStatus = params.status === undefined || user.status === params.status
    return matchKeyword && matchStatus
  })

  const start = (params.page - 1) * params.size
  return {
    list: list.slice(start, start + params.size).map((user) => ({ ...user })),
    total: list.length,
    page: params.page,
    pageSize: params.size,
  }
}

/** 模拟新增用户 */
export async function mockCreateUser(params: UserCreateParams): Promise<void> {
  await delay()
  if (demoUsers.some((user) => user.username === params.username)) {
    throw new Error('登录账号已存在')
  }
  demoUsers.unshift({
    ...params,
    id: nextUserId++,
    roleTitle: roleTitleMap[params.roleKey] || params.roleKey,
    createTime: formatNow(),
  })
}

/** 模拟更新用户 */
export async function mockUpdateUser(params: UserUpdateParams): Promise<void> {
  await delay()
  const target = demoUsers.find((user) => user.id === params.id)
  if (!target) {
    throw new Error('用户不存在或已被删除')
  }
  Object.assign(target, {
    ...params,
    roleTitle: roleTitleMap[params.roleKey] || params.roleKey,
  })
}

/** 模拟删除用户 */
export async function mockDeleteUser(id: number): Promise<void> {
  await delay()
  const index = demoUsers.findIndex((user) => user.id === id)
  if (index < 0) {
    throw new Error('用户不存在或已被删除')
  }
  demoUsers.splice(index, 1)
}

/** 模拟切换用户启用状态 */
export async function mockToggleUserStatus(id: number, status: 0 | 1): Promise<void> {
  await delay(120)
  const target = demoUsers.find((user) => user.id === id)
  if (!target) {
    throw new Error('用户不存在或已被删除')
  }
  target.status = status
}
