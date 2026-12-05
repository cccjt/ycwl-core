import { marked } from 'marked'
import dayjs from 'dayjs'

/** 判断一个数字的小数位数。 */
const precision = (value: number): number => {
  const text = String(value)
  const index = text.indexOf('.')
  return index < 0 ? 0 : text.length - index - 1
}

/** 精确加减：按最大小数位放大成整数运算，再按 keep 位四舍五入，避免 0.1+0.2 误差。 */
const calcAddOrSub = (val1: number, val2: number, keep: number, op: (a: number, b: number) => number): number => {
  const factor = Math.pow(10, Math.max(precision(val1), precision(val2), keep))
  return Number((op(Math.round(val1 * factor), Math.round(val2 * factor)) / factor).toFixed(keep))
}

export const add = (val1: number, val2: number, val3 = 2): number => calcAddOrSub(val1, val2, val3, (a, b) => a + b)

export const subtract = (val1: number, val2: number, val3 = 2): number => calcAddOrSub(val1, val2, val3, (a, b) => a - b)

export const multiply = (val1: number, val2: number, val3 = 2): number => Number((val1 * val2).toFixed(val3))

export const divide = (val1: number, val2: number, val3 = 2): number => Number((val1 / val2).toFixed(val3))

/** 把 xe-utils 的 yyyy-MM-dd 风格格式串转换成 dayjs 的 YYYY-MM-DD。 */
const toDayjsFormat = (format: string) => format.replace(/yyyy/g, 'YYYY').replace(/dd/g, 'DD')

/**
 * 时间戳格式化：秒级自动补成毫秒，空值返回空串（与 Vue 版一致）。
 */
export const formatTimestamp = (timestamp: number, format = 'yyyy-MM-dd HH:mm:ss'): string => {
  if (!timestamp) return ''
  const value = String(timestamp).length < 13 ? timestamp * 1000 : timestamp
  return dayjs(value).format(toDayjsFormat(format))
}

export function isNotBlank(str: unknown): boolean {
  if (Array.isArray(str)) return str.length > 0
  if (typeof str === 'object' && str !== null) return Object.keys(str).length > 0
  if (typeof str === 'number') str = str.toString()
  return typeof str === 'string' && str !== '' && str !== 'null' && str !== 'undefined'
}

/**
 * 空值判定：与 isNotBlank 互为反向，保证任意输入下两者结论不会矛盾。
 *
 * 判定口径（与 isNotBlank 完全对称）：
 * - `''`、`'null'`、`'undefined'` 视为空；
 * - 空数组、空对象视为空；
 * - `null`、`undefined`、非字符串的原始值（false、Symbol 等）视为空；
 * - 数字先转字符串再判断（`0` 不算空）；
 * - 纯空白字符串（`' '`）不算空，避免误清理用户有意输入的空格。
 *
 * 说明：Vue 版同名函数最后一行恒为 false（历史实现缺陷），React 版已修正；
 * 如后续要在 Vue 版同步该修正，属于对外行为变更，需单独立项并评估存量调用方。
 */
export function isBlank(str: unknown): boolean {
  return !isNotBlank(str)
}

const pNodeRegex = new RegExp(`<p class="p-node">`, 'g')

/**
 * Markdown → 富文本 HTML，并补充后台详情页的排版类名。
 * 与 Vue 版输出结构一致，便于两端共用详情页样式。
 */
export function parseHtml(content: string): string {
  try {
    let res = marked.parse(content, { breaks: true, gfm: true }) as string
    res = res?.replaceAll(/【(.*)】/g, '<span class="strong-node">【$1】</span>')
    res = res.replaceAll('<p>', '<p class="p-node">')
    res = res.replaceAll('<li>', '<li class="li-node">')
    res = res.replaceAll('<ul>', '<ul class="ul-node">')
    res = res.replaceAll('<ol>', '<ol class="ol-node">')

    const matches = res.match(pNodeRegex)
    if (matches && matches.length === 1) {
      res = res.replaceAll('class="p-node"', '')
    }
    return res
  } catch {
    return content
  }
}

/** 资源路径转 URL；失败时返回 undefined 并按 Vue 版口径输出警告。 */
export const requireAsset = (assetPath: string): string | undefined => {
  try {
    const handlePath = assetPath.replace('@', '..')
    return new URL(handlePath, import.meta.url).href
  } catch (error: unknown) {
    console.warn(error)
    return undefined
  }
}
