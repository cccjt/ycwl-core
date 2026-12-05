/** 文章发布状态 */
export type ArticleStatus = 'draft' | 'published'

/** 编辑示例的表单模型 */
export interface ArticleFormModel {
  title: string
  category: string
  author: string
  publishTime: string
  tags: string[]
  status: ArticleStatus
  pinned: boolean
  summary: string
  /** 富文本 HTML */
  content: string
}

export {}
