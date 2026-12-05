import type { AdminLayoutTagItem } from './types'

type SerializableValue = string | number | boolean | null | undefined | SerializableValue[] | { [key: string]: SerializableValue }

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

const sortSerializableValue = (value: unknown): SerializableValue => {
  if (Array.isArray(value)) {
    return value.map((item) => sortSerializableValue(item))
  }
  if (isRecord(value)) {
    return Object.keys(value)
      .sort()
      .reduce<Record<string, SerializableValue>>((result, key) => {
        result[key] = sortSerializableValue(value[key])
        return result
      }, {})
  }
  if (value === undefined || value === null || ['string', 'number', 'boolean'].includes(typeof value)) {
    return value as SerializableValue
  }
  return String(value)
}

const stableStringify = (value: unknown) => JSON.stringify(sortSerializableValue(value))

const hashString = (value: string) => {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash).toString(36)
}

export const getTagRouteLocation = (tag: Pick<AdminLayoutTagItem, 'fullPath' | 'path'>) => tag.fullPath || tag.path

/** 标签唯一键：同名不同参数（query/params）视为不同标签。 */
export const getTagCacheKey = (tag: Pick<AdminLayoutTagItem, 'name' | 'path' | 'fullPath' | 'query' | 'params' | 'cacheKey'>) => {
  if (tag.cacheKey) {
    return tag.cacheKey
  }
  const routeName = tag.name ? String(tag.name) : ''
  const fullPath = getTagRouteLocation(tag)
  const query = stableStringify(tag.query || {})
  const params = stableStringify(tag.params || {})
  return [routeName, fullPath, query, params].join('|')
}

export const getKeepAliveNameByCacheKey = (cacheKey: string) => {
  const normalized = cacheKey
    .replace(/[^a-zA-Z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 48)
  return `AdminLayoutTagCache_${normalized}_${hashString(cacheKey)}`
}

export const getTagKeepAliveName = (
  tag: Pick<AdminLayoutTagItem, 'name' | 'path' | 'fullPath' | 'query' | 'params' | 'cacheKey' | 'keepAliveName'>,
) => {
  if (tag.keepAliveName) {
    return tag.keepAliveName
  }
  return getKeepAliveNameByCacheKey(getTagCacheKey(tag))
}
