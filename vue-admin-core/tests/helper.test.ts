import { computed, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { isBlank, isNotBlank } from '../packages/admin-core/utils/helper'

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
    // 旧实现恒返回 false，修复前这些断言全部失败
    expect(isBlank(false)).toBe(true)
  })

  it('有内容的值与非字符串原始值不判为空', () => {
    expect(isBlank('x')).toBe(false)
    expect(isBlank('0')).toBe(false)
    expect(isBlank(0)).toBe(false)
    expect(isBlank([0])).toBe(false)
    expect(isBlank({ a: undefined })).toBe(false)
    expect(isBlank(' ')).toBe(false)
  })

  it('响应式 Ref / computed 先解包再判断', () => {
    expect(isBlank(ref(''))).toBe(true)
    expect(isBlank(ref('x'))).toBe(false)
    expect(isBlank(ref(null))).toBe(true)
    expect(isNotBlank(ref('x'))).toBe(true)
    expect(isBlank(computed(() => ''))).toBe(true)
  })
})
