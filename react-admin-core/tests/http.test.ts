import axios, { AxiosError, AxiosHeaders, CanceledError, type AxiosAdapter } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createAdminHttp } from '../src/utils/http'

// 使用真实 Axios 管线和隔离传输层，验证解包、状态与取消行为。
function mockTransport(adapter: AxiosAdapter) {
  const client = axios.create({ adapter })
  vi.spyOn(axios, 'create').mockReturnValue(client)
  return client
}

afterEach(() => vi.restoreAllMocks())

describe('统一 HTTP 入口', () => {
  it('读取动态认证头并返回 data，保留服务端数据类型', async () => {
    let token = 'first'
    mockTransport(async (config) => ({
      config,
      status: 200,
      statusText: 'OK',
      headers: {},
      data: { code: 0, msg: '', data: config.headers.get('Authorization') },
    }))
    const http = createAdminHttp({ getHeaders: () => ({ Authorization: token }) })
    expect(await http.request({ url: '/items' })).toBe('first')
    token = 'second'
    expect(await http.request({ url: '/items' })).toBe('second')
  })

  it('HTTP 异常保留业务码和请求号，每次失败只通知一次', async () => {
    const onError = vi.fn()
    mockTransport(async (config) => {
      throw new AxiosError('Bad request', 'ERR_BAD_REQUEST', config, undefined, {
        config,
        status: 400,
        statusText: 'Bad request',
        headers: new AxiosHeaders({ 'X-Request-Id': 'trace-2' }),
        data: { code: 1001, msg: '状态不允许', data: null },
      })
    })
    const http = createAdminHttp({ onError })
    await expect(http.request({ url: '/items' })).rejects.toMatchObject({ code: 1001, status: 400, requestId: 'trace-2' })
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it('业务错误拒绝；成功码不能掩盖 HTTP 失败', async () => {
    mockTransport(async (config) => ({
      config,
      status: 503,
      statusText: '',
      headers: {},
      data: { code: 0, msg: '', data: null },
    }))
    await expect(createAdminHttp().request({ url: '/items' })).rejects.toMatchObject({ status: 503 })
  })

  it('取消原样传播，不提示失败或重试', async () => {
    const onError = vi.fn()
    const adapter = vi.fn(async () => {
      throw new CanceledError('cancelled')
    })
    mockTransport(adapter)
    await expect(createAdminHttp({ onError }).request({ url: '/items' })).rejects.toBeInstanceOf(CanceledError)
    expect(onError).not.toHaveBeenCalled()
    expect(adapter).toHaveBeenCalledTimes(1)
  })

  it('文本和文件使用 raw，标准 request 不允许跳过解包', async () => {
    mockTransport(async (config) => ({ config, status: 200, statusText: 'OK', headers: {}, data: 'plain text' }))
    const http = createAdminHttp()
    expect((await http.raw<string>({ url: '/file', responseType: 'text' })).data).toBe('plain text')
    await expect(http.request({ url: '/file' })).rejects.toMatchObject({ kind: 'protocol' })
  })
})
