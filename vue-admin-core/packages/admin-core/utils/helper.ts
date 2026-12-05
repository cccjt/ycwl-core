import { Ref, Slots, unref, isRef } from 'vue'
import { FormInstance } from 'element-plus'
import { marked } from 'marked'
import XEUtils from 'xe-utils'

export const getSlot = (slots: Slots, slot = 'default', data?: Record<string, unknown>) => {
  if (!slots || !Reflect.has(slots, slot)) {
    return null
  }
  const fn = slots[slot]
  if (!XEUtils.isFunction(fn)) {
    console.error(`${slot} is not a function!`)
    return null
  }
  return fn(data)
}

// NOTE:
// Use an internal unique binding name to avoid "Identifier has already been declared"
// in downstream bundlers that aggressively scope-hoist multiple entry modules.
const __yc_admin_core_getImage = (imgName: string): string => {
  return new URL(`../assets/images/${imgName}`, import.meta.url).href
}
export { __yc_admin_core_getImage as getImage }

export const validateForm = async (form: Ref<FormInstance | undefined> | FormInstance | undefined) => {
  if (!unref(form)) return
  return await unref(form)
    ?.validate()
    .catch(() => {})
}

export const require = (imgPath: string): string | undefined => {
  try {
    const handlePath = imgPath.replace('@', '..')
    return new URL(handlePath, import.meta.url).href
  } catch (error: unknown) {
    console.warn(error)
  }
}

export const add = (val1: number, val2: number, val3 = 2): number => {
  return Number((XEUtils as unknown as { add: (a: number, b: number) => number }).add(val1, val2).toFixed(val3))
}

export const subtract = (val1: number, val2: number, val3 = 2): number => {
  return Number((XEUtils as unknown as { subtract: (a: number, b: number) => number }).subtract(val1, val2).toFixed(val3))
}

export const multiply = (val1: number, val2: number, val3 = 2): number => {
  return Number((XEUtils as unknown as { multiply: (a: number, b: number) => number }).multiply(val1, val2).toFixed(val3))
}

export const divide = (val1: number, val2: number, val3 = 2): number => {
  return Number((XEUtils as unknown as { divide: (a: number, b: number) => number }).divide(val1, val2).toFixed(val3))
}

export const formatTimestamp = (timestamp: number, format = 'yyyy-MM-dd HH:mm:ss') => {
  if (!timestamp) return ''
  if (String(timestamp).length < 13) {
    timestamp *= 1000
  }
  return XEUtils.toDateString(timestamp, format)
}

export function isNotBlank(str: unknown): boolean {
  if (isRef(str)) str = str.value
  if (Array.isArray(str)) return str.length > 0
  if (typeof str === 'object' && str !== null) return Object.keys(str).length > 0
  if (typeof str === 'number') str = str.toString()
  return typeof str === 'string' && str !== '' && str !== 'null' && str !== 'undefined'
}

/**
 * 空值判定：与 isNotBlank 互为反向，任意输入下两者结论不会矛盾。
 *
 * 判定口径（与 isNotBlank 完全对称）：
 * - `''`、`'null'`、`'undefined'` 视为空；
 * - 空数组、空对象视为空；
 * - `null`、`undefined`、非字符串的原始值（false、Symbol 等）视为空；
 * - 数字先转字符串再判断（`0` 不算空）；
 * - 纯空白字符串（`' '`）不算空，避免误清理用户有意输入的空格；
 * - 响应式 Ref 会先解包再判断。
 *
 * 历史说明：旧实现最后一行是
 * `str === '' && !!str && str === 'null' && str === 'undefined'`，
 * 条件互斥，逻辑上恒返回 false。该缺陷已修正，不要改回旧写法。
 */
export function isBlank(str: unknown): boolean {
  return !isNotBlank(str)
}

const regex = new RegExp(`<p class="p-node">`, 'g')
export function parseHtml(content: string): string {
  try {
    let res = marked.parse(content, { breaks: true, gfm: true }) as string
    res = res?.replaceAll(/【(.*)】/g, '<span class="strong-node">【\$1】</span>')
    res = res.replaceAll('<p>', '<p class="p-node">')
    res = res.replaceAll('<li>', '<li class="li-node">')
    res = res.replaceAll('<ul>', '<ul class="ul-node">')
    res = res.replaceAll('<ol>', '<ol class="ol-node">')

    const matches = res.match(regex)
    if (matches && (XEUtils as unknown as { isArray: (v: unknown) => v is unknown[] }).isArray(matches) && matches.length === 1) {
      res = res.replaceAll('class="p-node"', '')
    }
    return res
  } catch {
    return content
  }
}
