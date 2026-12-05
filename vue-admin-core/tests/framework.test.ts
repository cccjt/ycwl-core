import { describe, expect, it } from 'vitest'
import { FrameworkError, unwrapResult, createPageQuery, assertPageResult } from '../packages/admin-core/utils/framework'

describe('后端框架 3.0.1 协议', () => {
  it('仅 code=0 成功，保留 null、金额和长 ID', () => {
    expect(unwrapResult({ code: 0, msg: '', data: null })).toBeNull()
    const data = { id: '9223372036854775807', amount: '123.4500' }
    expect(unwrapResult({ code: 0, msg: '', data })).toBe(data)
    expect(() => unwrapResult({ code: 200, msg: '错误成功码', data: null })).toThrow(FrameworkError)
  })

  it('业务码与 HTTP 状态独立保留，并保留服务端请求号', () => {
    try {
      unwrapResult({ code: 1001, msg: '状态不允许', data: null }, 400, 'trace-1')
      expect.unreachable()
    } catch (error) {
      expect(error).toMatchObject({ code: 1001, status: 400, message: '状态不允许', requestId: 'trace-1' })
    }
    expect(() => unwrapResult({ code: 0, msg: '', data: {} }, 500)).toThrow()
    expect(() => unwrapResult({ code: 1, msg: '业务失败', data: null }, 200)).toThrow('业务失败')
  })

  it.each([null, {}, { code: 0, message: '', data: null }, { code: '0', msg: '', data: null }, { code: 0, msg: '' }])(
    '拒绝非标准响应 %j',
    (body) => {
      expect(() => unwrapResult(body)).toThrow(FrameworkError)
    },
  )

  it('请求仅使用 page/size；分页范围与 Java Integer 一致', () => {
    expect(createPageQuery()).toEqual({ page: 1, size: 10 })
    expect(createPageQuery(2147483647, 200)).toEqual({ page: 2147483647, size: 200 })
    for (const value of [0, -1, 1.5, NaN, Infinity, 2147483648]) {
      expect(() => createPageQuery(value)).toThrow()
    }
    for (const value of [0, -1, 201, 1.5, NaN]) expect(() => createPageQuery(1, value)).toThrow()
  })

  it('响应使用 list/total/page/pageSize，拒绝旧 records 和字符串计数', () => {
    const page = { list: [], total: 0, page: 1, pageSize: 10 }
    expect(assertPageResult(page)).toBe(page)
    expect(() => assertPageResult({ records: [], total: 0, page: 1, pageSize: 10 })).toThrow()
    expect(() => assertPageResult({ ...page, total: '0' })).toThrow()
    expect(() => assertPageResult({ ...page, total: Number.MAX_SAFE_INTEGER + 1 })).toThrow()
    expect(() => assertPageResult(null)).toThrow()
  })
})
