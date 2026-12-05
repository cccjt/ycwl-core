import { DatePicker } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'

export interface XDatePickerProps {
  value?: string
  modelValue?: string
  /** 日期类型 */
  type?: 'date' | 'month' | 'year' | 'week' | 'quarter' | 'datetime'
  /** 输出格式 */
  valueFormat?: string
  placeholder?: string
  disabled?: boolean
  onChange?: (value: string) => void
}

/**
 * 日期选择器（表单内置）。
 * Vue 版用的是 vxe 的日期输入；React 版统一到 antd DatePicker，
 * 对外仍是「字符串进、字符串出」，不把 dayjs 暴露给业务。
 */
export default function XDatePicker(props: XDatePickerProps) {
  const { type = 'date', valueFormat = 'YYYY-MM-DD', placeholder = '请选择日期', disabled, onChange } = props
  const value = props.value ?? props.modelValue
  const pickerMap: Record<string, 'date' | 'month' | 'year' | 'week' | 'quarter'> = {
    date: 'date',
    datetime: 'date',
    month: 'month',
    year: 'year',
    week: 'week',
    quarter: 'quarter',
  }

  return (
    <DatePicker
      picker={pickerMap[type] || 'date'}
      showTime={type === 'datetime'}
      disabled={disabled}
      placeholder={placeholder}
      style={{ width: '100%' }}
      value={value ? dayjs(value) : undefined}
      onChange={(date: Dayjs | null) => onChange?.(date ? date.format(valueFormat) : '')}
    />
  )
}
