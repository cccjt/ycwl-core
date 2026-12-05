import { describe, expect, it } from 'vitest'
import { add, divide, formatTimestamp, isBlank, isNotBlank, multiply, parseHtml, subtract } from '../src/utils/helper'

describe('空值判定', () => {
  it('isBlank 与 isNotBlank 互为反向，任意输入不产生矛盾结论', () => {
    const samples: unknown[] = [
      '',
      'null',
      'undefined',
      ' ',
      'x',
      '0',
      0,
      1,
      -1,
      NaN,
      false,
      true,
      null,
      undefined,
      [],
      [1],
      {},
      { a: 1 },
      () => {},
    ]
    for (const value of samples) {
      expect(isBlank(value)).toBe(!isNotBlank(value))
    }
  })

  it('空字符串、空数组、空对象、null、undefined 判为空', () => {
    expect(isBlank('')).toBe(true)
    expect(isBlank('null')).toBe(true)
    expect(isBlank('undefined')).toBe(true)
    expect(isBlank([])).toBe(true)
    expect(isBlank({})).toBe(true)
    expect(isBlank(null)).toBe(true)
    expect(isBlank(undefined)).toBe(true)
    // 历史缺陷的表现：修复前这些断言全部失败
    expect(isBlank(false)).toBe(true)
  })

  it('有内容的值与非字符串原始值不判为空', () => {
    expect(isBlank('x')).toBe(false)
    expect(isBlank('0')).toBe(false)
    expect(isBlank(0)).toBe(false)
    expect(isBlank([0])).toBe(false)
    expect(isBlank({ a: undefined })).toBe(false)
    // 纯空白字符串不算空：避免把用户有意输入的空格当成未填写
    expect(isBlank(' ')).toBe(false)
  })
})

describe('数值与时间工具', () => {
  it('加减法消除浮点误差，乘法除法按位数取整', () => {
    expect(add(0.1, 0.2)).toBe(0.3)
    expect(subtract(1.1, 0.9)).toBe(0.2)
    // 1.005 本身在二进制下略小于 1.005，属于浮点边界，不作为断言样本；
    // 这里用远离边界的值验证四舍五入方向。
    expect(add(1.006, 0)).toBe(1.01)
    expect(add(1.004, 0)).toBe(1)
    expect(multiply(1.005, 100)).toBe(100.5)
    expect(divide(1, 3)).toBe(0.33)
  })

  it('秒级时间戳自动换算为毫秒，空值返回空串', () => {
    expect(formatTimestamp(0)).toBe('')
    expect(formatTimestamp(1700000000)).toMatch(/^2023-11-1[45] \d{2}:\d{2}:\d{2}$/)
    expect(formatTimestamp(1700000000000, 'yyyy/MM/dd')).toMatch(/^2023\/11\/1[45]$/)
  })
})

describe('Markdown 渲染', () => {
  it('补充详情页类名，并把【】包裹为强调节点', () => {
    const html = parseHtml('# 标题\n\n【重点】内容')
    expect(html).toContain('strong-node')
    expect(html).toContain('标题')
  })

  it('非法输入不抛错，原样返回', () => {
    expect(parseHtml('纯文本')).toContain('纯文本')
  })
})
