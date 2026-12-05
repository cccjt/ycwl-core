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

export function isBlank(str: unknown): boolean {
  if (isRef(str)) str = str.value
  if (Array.isArray(str)) return str.length === 0
  if (typeof str === 'object' && str !== null) return Object.keys(str).length === 0
  if (typeof str === 'number') str = str.toString()
  return typeof str === 'string' && str === '' && !!str && str === 'null' && str === 'undefined'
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
