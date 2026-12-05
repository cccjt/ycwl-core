import XEUtils from 'xe-utils'

export type RegexpConfig = Readonly<Record<string, RegExp>>

export const regexp_config = {
  six_number: new RegExp('^\\d{6}$'),
  mobile: new RegExp('^1[3456789]\\d{9}$'),
  email: new RegExp('^[a-zA-Z0-9_.-]+@[a-zA-Z0-9-]+(\\.[a-zA-Z0-9-]+)*\\.[a-zA-Z0-9]{2,6}$'),
  id_card: new RegExp('(^\\d{15}$)|(^\\d{18}$)|(^\\d{17}(\\d|X|x)$)'),
  number: new RegExp('^[0-9]*$'),
  url: new RegExp(
    '(((^https?:(?:\\/\\/)?)(?:[-;:&=\\+\\$,\\w]+@)?[A-Za-z0-9.-]+(?::\\d+)?|(?:www.|[-;:&=\\+\\$,\\w]+@)[A-Za-z0-9.-]+)((?:\\/[\\+~%\\/\\.\\w-_]*)?\\??(?:[-\\+=&;%@\\.\\w_]*)#?(?:[\\w]*))?)$',
  ),
  pwd: new RegExp(
    '^(?![0-9]+$)(?![a-z]+$)(?![A-Z]+$)(?!([^(0-9a-zA-Z)]|[()])+$)(?!^.*[\\u4E00-\\u9FA5].*$)([^(0-9a-zA-Z)]|[()]|[a-z]|[A-Z]|[0-9]){6,18}$',
  ),
} as const satisfies RegexpConfig

export function num_range(max = 99999999.99, min = 0) {
  return {
    validator: (rule: any, val: any, cb: any) => {
      val = +val
      if (!(val >= min && val <= max)) {
        cb(new Error(rule.message))
      }
      cb()
    },
    message: `数字范围在 ${min} 到 ${max}`,
    trigger: 'blur',
  }
}

export function isNumber(val: any): val is number {
  return typeof val === 'number' && !isNaN(val)
}

export function showNumber(val: any, fixed = 2) {
  return isNumber(val) ? parseFloat(val as any).toFixed(fixed) : ''
}
