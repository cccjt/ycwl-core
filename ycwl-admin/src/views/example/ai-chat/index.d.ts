/** 消息角色 */
export type ChatRole = 'user' | 'assistant'

/** 对话消息 */
export interface ChatMessage {
  id: number
  role: ChatRole
  /** Markdown 文本（助手）或纯文本（用户） */
  content: string
  time: string
}

export {}
