import axios, { AxiosHeaders, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { FrameworkError, isApiResult, unwrapResult } from './framework'

/** 项目只提供地址、时限、动态认证信息和统一错误提示，不替换返回协议。 */
export interface AdminHttpOptions {
  baseURL?: string
  timeout?: number
  getHeaders?: () => Record<string, string> | Promise<Record<string, string>>
  onError?: (error: FrameworkError) => void
}

export type AdminRequestConfig = Omit<
  AxiosRequestConfig,
  'headers' | 'responseType' | 'validateStatus' | 'transformResponse' | 'adapter'
> & {
  headers?: Record<string, string>
}
export type AdminRawRequestConfig = AdminRequestConfig & Pick<AxiosRequestConfig, 'responseType'>

/** 从响应提取服务端日志关联号；不生成身份凭证或业务幂等键。 */
function getRequestId(response?: AxiosResponse): string | undefined {
  const value = response ? Object.entries(response.headers).find(([name]) => name.toLowerCase() === 'x-request-id')?.[1] : undefined
  return typeof value === 'string' ? value : undefined
}

/** 所有后台统一从此工厂创建请求实例，业务层不自行安装 Axios 拦截器。 */
export function createAdminHttp(options: AdminHttpOptions = {}) {
  const client = axios.create({ baseURL: options.baseURL, timeout: options.timeout ?? 30000 })

  /** 一次请求只处理一次错误；取消原样抛出，不自动重试有副作用的操作。 */
  async function execute<T>(config: AdminRawRequestConfig, raw: boolean): Promise<T | null | AxiosResponse<T>> {
    try {
      const headers = AxiosHeaders.from(config.headers)
      headers.set(await options.getHeaders?.())
      const response = await client.request({
        ...config,
        headers,
        responseType: raw ? config.responseType : 'json',
        validateStatus: (status) => status >= 200 && status < 300,
      })
      if (raw) {
        // 即使自定义传输层返回失败状态，也不能把它当作成功下载。
        if (response.status < 200 || response.status >= 300) unwrapResult(response.data, response.status, getRequestId(response))
        return response as AxiosResponse<T>
      }
      return unwrapResult<T>(response.data, response.status, getRequestId(response))
    } catch (error) {
      if (axios.isCancel(error)) throw error
      let normalized: FrameworkError
      if (error instanceof FrameworkError) normalized = error
      else if (axios.isAxiosError(error)) {
        const response = error.response
        const body: unknown = response?.data
        normalized = new FrameworkError(
          isApiResult(body) && body.msg ? body.msg : response ? `请求失败（HTTP ${response.status}）` : '网络连接失败或请求超时',
          response ? 'http' : 'network',
          response?.status,
          isApiResult(body) ? body.code : undefined,
          getRequestId(response),
        )
      } else {
        normalized = new FrameworkError('请求准备或处理失败', 'network')
      }
      // 展示层错误不能覆盖原始请求异常及其请求号。
      // 这里刻意在 finally 中抛出：即使 onError 自身抛错，也保证调用方拿到规范化后的错误。
      try {
        options.onError?.(normalized)
      } finally {
        // eslint-disable-next-line no-unsafe-finally
        throw normalized
      }
    }
  }

  return {
    /** JSON API 统一返回 data；无数据时保留 null，业务层按接口类型判断。 */
    request: <T>(config: AdminRequestConfig) => execute<T>(config, false) as Promise<T | null>,
    /** 文件、文本等非 Result 响应保留状态与响应头，不进行 JSON 解包。 */
    raw: <T>(config: AdminRawRequestConfig) => execute<T>(config, true) as Promise<AxiosResponse<T>>,
  }
}

export type AdminHttp = ReturnType<typeof createAdminHttp>
