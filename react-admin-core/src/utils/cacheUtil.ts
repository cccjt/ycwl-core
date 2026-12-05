export const CACHE_KEY = {
  USER: 'user',
  THEME: 'theme',
  TOKEN: 'Authorization',
  CLIENT_ID: 'ClientId',
  USER_TYPE: 'user_type',
  VERSION: 'version',
  PUBLIC_KEY: 'public_key',
  isCollapse: 'isCollapse',
}

// key 是否过期 true:过期 false:未过期
const keyIsExpire = (expTime: number) => {
  if (expTime === -1 || expTime === 0) return false
  if (expTime > 0 && expTime < new Date().getTime()) {
    return true
  }
  return false
}

type CachePayload<T> = {
  value: T
  exp: number
}

const isCachePayload = (v: unknown): v is CachePayload<unknown> => {
  if (typeof v !== 'object' || v === null) return false
  const o = v as Record<string, unknown>
  return 'value' in o && 'exp' in o && typeof o.exp === 'number'
}

/** 本地缓存：统一 `{ value, exp }` 结构，exp 为秒级有效期，-1/0 表示不过期。 */
export const cache = {
  get: <T = unknown>(key: string, def: T | null = null): T | null => {
    const data = localStorage.getItem(key)
    if (data) {
      const parsed: unknown = JSON.parse(data)
      if (!isCachePayload(parsed)) {
        return def
      }
      const { value, exp } = parsed
      if (keyIsExpire(exp)) {
        localStorage.removeItem(key)
        return def
      }
      return value as T
    }
    return def
  },
  set: <T = unknown>(key: string, value: T | null | undefined, exp: number = -1): void => {
    if (value === null || value === undefined) {
      localStorage.removeItem(key)
    } else {
      const payload: CachePayload<T> = { value, exp: exp > 0 ? new Date().getTime() + exp * 1000 : exp }
      localStorage.setItem(key, JSON.stringify(payload))
    }
  },
  has: (key: string): boolean => {
    const data = localStorage.getItem(key)
    if (!data) return false
    const parsed: unknown = JSON.parse(data)
    if (!isCachePayload(parsed)) {
      return false
    }
    const { exp } = parsed
    if (keyIsExpire(exp)) {
      localStorage.removeItem(key)
      return false
    }
    return true
  },
  expire: (key: string, exp: number): void => {
    const data = localStorage.getItem(key)
    if (data) {
      const parsed: unknown = JSON.parse(data)
      if (!isCachePayload(parsed)) {
        return
      }
      const { value } = parsed
      const payload: CachePayload<unknown> = { value, exp: exp > 0 ? new Date().getTime() + exp * 1000 : exp }
      localStorage.setItem(key, JSON.stringify(payload))
    }
  },
  delete: (key: string): void => {
    localStorage.removeItem(key)
  },
  clear: (): void => {
    localStorage.clear()
    sessionStorage.clear()
  },
}
