/** 与 springboot-framework 3.0.1 Result 一致，空响应数据显式为 null。 */
export interface ApiResult<T> {
  code: number
  msg: string
  data: T | null
}

/** BasePageParam 的短字段请求契约；VXE 内部字段在组件边界转换。 */
export interface PageQuery {
  page: number
  size: number
  searchWord?: string
}

/** 唯一对外分页结果，不暴露 MyBatis-Plus 的 records、size 等内部字段。 */
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

/** HTTP 状态、业务码与请求号分别保留，不互相推导。 */
export class FrameworkError extends Error {
  constructor(
    message: string,
    readonly kind: 'business' | 'http' | 'protocol' | 'network',
    readonly status?: number,
    readonly code?: number,
    readonly requestId?: string,
  ) {
    super(message)
    this.name = 'FrameworkError'
  }
}

/** 校验协议外壳；不接受 message、字符串成功码或缺失的 data。 */
export function isApiResult(value: unknown): value is ApiResult<unknown> {
  if (!value || typeof value !== 'object') return false
  const body = value as Record<string, unknown>
  return Number.isInteger(body.code) && typeof body.msg === 'string' && Object.prototype.hasOwnProperty.call(body, 'data')
}

/** 仅用于 JSON Result；文件、文本与流式响应由 HTTP raw 入口处理。 */
export function unwrapResult<T>(body: unknown, status = 200, requestId?: string): T | null {
  const valid = isApiResult(body)
  if (status < 200 || status >= 300) {
    throw new FrameworkError(
      valid && body.msg ? body.msg : `请求失败（HTTP ${status}）`,
      'http',
      status,
      valid ? body.code : undefined,
      requestId,
    )
  }
  if (!valid) throw new FrameworkError('接口响应不符合 code/msg/data 约定', 'protocol', status, undefined, requestId)
  if (body.code !== 0) throw new FrameworkError(body.msg || '操作失败', 'business', status, body.code, requestId)
  return body.data as T | null
}

/** 与 Java Integer 页码及 BasePageParam 的 1～200 条限制保持一致。 */
export function createPageQuery(page = 1, size = 10): PageQuery {
  if (!Number.isInteger(page) || page < 1 || page > 2147483647) throw new RangeError('页码必须为 1 到 2147483647 的整数')
  if (!Number.isInteger(size) || size < 1 || size > 200) throw new RangeError('每页条数必须为 1 到 200 的整数')
  return { page, size }
}

/** 拒绝旧分页协议及不安全计数，避免界面静默显示为空或精度丢失。 */
export function assertPageResult<T>(value: unknown): PageResult<T> {
  const page = value as PageResult<T> | null
  if (
    !page ||
    !Array.isArray(page.list) ||
    !Number.isSafeInteger(page.total) ||
    page.total < 0 ||
    !Number.isSafeInteger(page.page) ||
    page.page < 1 ||
    !Number.isSafeInteger(page.pageSize) ||
    page.pageSize < 1 ||
    page.pageSize > 200
  ) {
    throw new FrameworkError('分页响应不符合 list/total/page/pageSize 约定', 'protocol')
  }
  return page
}
