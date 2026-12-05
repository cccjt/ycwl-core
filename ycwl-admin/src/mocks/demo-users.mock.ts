import type { PageQuery, PageResult } from '@ycwlsoft/admin-core/utils/framework'

export type DemoUserStatus = 'active' | 'invited' | 'suspended'

export interface DemoUser {
  id: string
  name: string
  email: string
  role: string
  status: DemoUserStatus
  lastActive: string
}

export interface DemoUserFilters {
  keyword?: string
  status?: DemoUserStatus | ''
}

export interface DemoUserDraft {
  id?: string
  name: string
  email: string
  role: string
  status: DemoUserStatus
}

let nextUserId = 13

const demoUsers: DemoUser[] = [
  { id: 'YC-1001', name: '林知夏', email: 'zhixia.lin@example.com', role: '系统管理员', status: 'active', lastActive: '刚刚' },
  { id: 'YC-1002', name: '陈予安', email: 'yuan.chen@example.com', role: '运营管理员', status: 'active', lastActive: '3 分钟前' },
  { id: 'YC-1003', name: '许闻溪', email: 'wenxi.xu@example.com', role: '内容编辑', status: 'invited', lastActive: '待首次登录' },
  { id: 'YC-1004', name: '周屿白', email: 'yubai.zhou@example.com', role: '客服专员', status: 'active', lastActive: '18 分钟前' },
  { id: 'YC-1005', name: '沈星遥', email: 'xingyao.shen@example.com', role: '运营管理员', status: 'suspended', lastActive: '昨天 18:42' },
  { id: 'YC-1006', name: '顾南乔', email: 'nanqiao.gu@example.com', role: '内容编辑', status: 'active', lastActive: '昨天 17:20' },
  { id: 'YC-1007', name: '宋清越', email: 'qingyue.song@example.com', role: '客服专员', status: 'active', lastActive: '昨天 16:05' },
  { id: 'YC-1008', name: '温以宁', email: 'yining.wen@example.com', role: '运营管理员', status: 'invited', lastActive: '待首次登录' },
  { id: 'YC-1009', name: '陆知遥', email: 'zhiyao.lu@example.com', role: '客服专员', status: 'active', lastActive: '周一 11:12' },
  { id: 'YC-1010', name: '唐予墨', email: 'yumo.tang@example.com', role: '内容编辑', status: 'active', lastActive: '周一 10:37' },
  { id: 'YC-1011', name: '叶时安', email: 'shian.ye@example.com', role: '运营管理员', status: 'suspended', lastActive: '周日 20:18' },
  { id: 'YC-1012', name: '江晚晴', email: 'wanqing.jiang@example.com', role: '客服专员', status: 'active', lastActive: '周日 19:46' },
]

/** 模拟成员分页查询，参数和返回分页结构保持 admin-core 3.0.1 约定。 */
export async function getDemoUserPage(query: PageQuery & DemoUserFilters): Promise<PageResult<DemoUser>> {
  await new Promise<void>((resolve) => setTimeout(resolve, 120))

  const keyword = query.keyword?.trim().toLocaleLowerCase() || ''
  const filteredUsers = demoUsers.filter((user) => {
    const matchesKeyword =
      !keyword || user.name.toLocaleLowerCase().includes(keyword) || user.email.toLocaleLowerCase().includes(keyword)
    const matchesStatus = !query.status || user.status === query.status
    return matchesKeyword && matchesStatus
  })

  const start = (query.page - 1) * query.size
  return {
    list: filteredUsers.slice(start, start + query.size).map((user) => ({ ...user })),
    total: filteredUsers.length,
    page: query.page,
    pageSize: query.size,
  }
}

/** 在本地 mock 列表中新增或更新成员，不发起网络请求。 */
export function saveDemoUser(draft: DemoUserDraft): DemoUser {
  const existingIndex = draft.id ? demoUsers.findIndex((user) => user.id === draft.id) : -1
  const existingUser = existingIndex >= 0 ? demoUsers[existingIndex] : undefined
  const savedUser: DemoUser = {
    ...draft,
    id: draft.id || `YC-${String(1000 + nextUserId++).padStart(4, '0')}`,
    lastActive: existingUser?.lastActive || '刚刚',
  }

  if (existingIndex >= 0) {
    demoUsers.splice(existingIndex, 1, savedUser)
  } else {
    demoUsers.unshift(savedUser)
  }

  return { ...savedUser }
}

/** 切换本地演示成员的停用状态，找不到记录时显式报错。 */
export function toggleDemoUserStatus(id: string): DemoUserStatus {
  const user = demoUsers.find((item) => item.id === id)
  if (!user) {
    throw new Error(`本地演示成员不存在：${id}`)
  }

  user.status = user.status === 'suspended' ? 'active' : 'suspended'
  return user.status
}
