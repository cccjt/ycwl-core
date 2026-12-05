/** AI 对话示例的历史会话（仅本地展示，不持久化） */
export interface AiChatSession {
  id: number
  title: string
  updatedAt: string
}

export const mockChatSessions: AiChatSession[] = [
  { id: 1, title: '如何接入真实后端', updatedAt: '刚刚' },
  { id: 2, title: '菜单权限怎么配置', updatedAt: '10 分钟前' },
  { id: 3, title: '表格分页不生效', updatedAt: '昨天' },
]

/** 开场白，新增会话时复用 */
export const AI_GREETING = [
  '你好，我是 **YCWL Copilot**，当前为本地模拟对话。',
  '',
  '可以试着问我：',
  '- 如何把 mock 接口换成真实后端？',
  '- 菜单和按钮权限怎么配置？',
  '- 表格分页与查询参数如何约定？',
].join('\n')

/**
 * 根据关键词返回一段固定的 Markdown 回复。
 * 仅用于演示对话 UI，不调用任何模型服务。
 */
export function getMockReply(input: string): string {
  const text = input.toLowerCase()

  if (text.includes('后端') || text.includes('api') || text.includes('mock')) {
    return [
      '### 接入真实后端',
      '',
      '按三步替换即可，页面层不需要改动：',
      '',
      '1. 在 `src/api/<module>/<resource>.api.ts` 中改用 `http.request`；',
      '2. 分页响应统一交给 `assertPageResult` 校验；',
      '3. 删除对应的 `src/mocks/*.mock.ts`。',
      '',
      '```ts',
      "import { assertPageResult } from '@ycwlsoft/admin-core'",
      "import { http } from '@/utils/http'",
      '',
      'export async function getUserPageApi(params: UserPageParams) {',
      "  return assertPageResult<UserVO>(await http.request({ method: 'GET', url: '/admin/user/page', params }))",
      '}',
      '```',
      '',
      '认证头在 `src/utils/http.ts` 的 `getHeaders` 中统一维护，切换 Sa-Token 等方案时只改这一处。',
    ].join('\n')
  }

  if (text.includes('权限') || text.includes('菜单') || text.includes('auth')) {
    return [
      '### 权限与菜单',
      '',
      '- 路由用 `meta.auth` 声明权限点，`meta.role` 声明角色；',
      '- 登录后由 `generateMenus` 过滤，再通过 `router.addRoute` 注册；',
      '- 按钮使用 `v-auth="\'权限点\'"`，角色使用 `v-role`。',
      '',
      '```ts',
      "meta: { title: '用户管理', auth: '/admin/user/page' }",
      '```',
      '',
      '> 前端隐藏只解决体验问题，接口侧仍必须做权限校验。',
    ].join('\n')
  }

  if (text.includes('表格') || text.includes('分页') || text.includes('table')) {
    return [
      '### 表格分页约定',
      '',
      '1. 请求参数：`page`、`size`，筛选条件一并平铺；',
      '2. 响应结构：`list`、`total`、`page`、`pageSize`；',
      '3. `XTable` 的 `getPageApi` 必须返回已解包的 `PageResult`。',
      '',
      '动态筛选调用 `setParams` 后执行 `reload(true)`，会回到第一页；普通刷新用 `reload()` 保留当前页。',
    ].join('\n')
  }

  return [
    '收到，当前是**本地模拟回复**。',
    '',
    '这个示例页面用于演示对话 UI：消息气泡、Markdown 渲染、打字状态和快捷提问。',
    '接入真实模型时，把 `getMockReply` 替换为流式接口即可，其余结构不用改动。',
  ].join('\n')
}
