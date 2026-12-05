import { AutoComplete, Cascader, Checkbox, ColorPicker, DatePicker, Radio, Select, TimePicker, Transfer, TreeSelect } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import type { ReactNode } from 'react'
import { XEditor } from '../x-editor'
import { XInputNumber } from '../x-input'
import { OPTIONS_COMPONENTS, componentMap, isComponentName, type FieldComponent } from './componentMap'
import { setComponentProps, setTextPlaceholder } from './helper'
import type { ComponentOptions, FormSchema, Recordable } from './types'

type ControlValue = unknown

interface ControlProps {
  value?: ControlValue
  onChange?: (value: ControlValue) => void
  [key: string]: unknown
}

const toOptions = (item: FormSchema): ComponentOptions[] => (item.inputProps?.options || []) as ComponentOptions[]

/** 选项别名：兼容 labelField/valueField 配置。 */
const resolveOptionFields = (item: FormSchema) => {
  const alias = item.inputProps?.optionsAlias
  return { labelField: alias?.labelField || 'label', valueField: alias?.valueField || 'value' }
}

/** 选项转 antd 结构；带 children 的项自动成为分组。 */
const mapOptions = (item: FormSchema, keepGroup = false): Record<string, unknown>[] => {
  const { labelField, valueField } = resolveOptionFields(item)
  return toOptions(item).map((option) => {
    const label = (option[labelField] as string) ?? option.label
    const value = (option[valueField] as string | number | boolean) ?? option.value
    const renderOption = item.inputProps?.renderOption
    const base: Record<string, unknown> = {
      label: renderOption ? renderOption(option) : label,
      value,
      disabled: option.disabled,
    }
    if (keepGroup && Array.isArray(option.options) && option.options.length > 0) {
      return {
        label,
        options: option.options.map((child) => ({
          label: (child[labelField] as string) ?? child.label,
          value: (child[valueField] as string | number | boolean) ?? child.value,
          disabled: child.disabled,
        })),
      }
    }
    return base
  })
}

/** 日期/时间：字符串 ⇄ dayjs，支持范围。 */
const DATE_RANGE_TYPES = new Set(['daterange', 'datetimerange', 'monthrange'])

function DateField(props: ControlProps) {
  const { value, onChange, type = 'date', valueFormat = 'YYYY-MM-DD', placeholder, ...rest } = props
  const stringFormat = String(valueFormat)

  const parse = (input: unknown): Dayjs | undefined => {
    if (!input) return undefined
    return dayjs.isDayjs(input) ? (input as Dayjs) : dayjs(String(input))
  }

  if (DATE_RANGE_TYPES.has(String(type))) {
    const rangeValue = Array.isArray(value) ? (value as unknown[]).map(parse) : undefined
    return (
      <DatePicker.RangePicker
        {...(rest as Record<string, unknown>)}
        value={rangeValue as [Dayjs, Dayjs] | undefined}
        placeholder={(placeholder as [string, string]) || ['开始日期', '结束日期']}
        onChange={(dates) => {
          if (!dates || !dates[0] || !dates[1]) {
            onChange?.(undefined)
            return
          }
          onChange?.([dates[0].format(stringFormat), dates[1].format(stringFormat)])
        }}
      />
    )
  }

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
      {...(rest as Record<string, unknown>)}
      picker={pickerMap[String(type)] || 'date'}
      showTime={String(type) === 'datetime'}
      value={parse(value)}
      placeholder={(placeholder as string) || '请选择日期'}
      onChange={(date) => onChange?.(date ? date.format(stringFormat) : undefined)}
      style={{ width: '100%' }}
    />
  )
}

/** 时间选择：字符串 ⇄ dayjs。 */
function TimeField(props: ControlProps) {
  const { value, onChange, valueFormat = 'HH:mm:ss', placeholder, ...rest } = props
  const stringFormat = String(valueFormat)
  return (
    <TimePicker
      {...(rest as Record<string, unknown>)}
      value={value ? dayjs(String(value), 'HH:mm:ss') : undefined}
      placeholder={(placeholder as string) || '请选择时间'}
      onChange={(time) => onChange?.(time ? time.format(stringFormat) : undefined)}
      style={{ width: '100%' }}
    />
  )
}

/** 颜色选择：antd 返回 Color 对象，这里统一成 hex 字符串。 */
function ColorField(props: ControlProps) {
  const { value, onChange, ...rest } = props
  return (
    <ColorPicker
      {...(rest as Record<string, unknown>)}
      value={typeof value === 'string' ? value : undefined}
      onChange={(color) => onChange?.(color.toHexString())}
    />
  )
}

/** 穿梭框：options → dataSource，value 即 targetKeys。 */
function TransferField(props: ControlProps) {
  const { value, onChange, options, ...rest } = props
  const dataSource = ((options as ComponentOptions[]) || []).map((option) => ({
    key: String(option.value),
    title: option.label,
  }))
  return (
    <Transfer
      {...(rest as Record<string, unknown>)}
      dataSource={dataSource}
      targetKeys={(Array.isArray(value) ? value : []).map(String)}
      onChange={(nextKeys) => onChange?.(nextKeys)}
      render={(item) => String(item.title)}
    />
  )
}

/** 树选择：把嵌套 options 转成 treeData。 */
function TreeSelectField(props: ControlProps) {
  const { value, onChange, options, ...rest } = props
  return (
    <TreeSelect
      {...(rest as Record<string, unknown>)}
      value={value as string}
      onChange={onChange}
      treeData={options as unknown as never}
      allowClear
    />
  )
}

/** 选项类：Select / Radio / Checkbox / Autocomplete。 */
function OptionsField({ schema, ...rest }: ControlProps & { schema: FormSchema }) {
  const { value, onChange } = rest
  const extra = { ...rest } as Record<string, unknown>
  delete extra.schema

  switch (schema.component) {
    case 'Radio':
      return <Radio.Group {...extra} value={value} onChange={(event) => onChange?.(event.target.value)} options={mapOptions(schema, false) as never} />
    case 'RadioButton':
      return (
        <Radio.Group
          {...extra}
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          optionType="button"
          options={mapOptions(schema, false) as never}
        />
      )
    case 'Checkbox':
      return <Checkbox.Group {...extra} value={value as never} onChange={onChange} options={mapOptions(schema, false) as never} />
    case 'CheckboxButton':
      return (
        <Checkbox.Group
          {...extra}
          value={value as never}
          onChange={onChange}
          options={(mapOptions(schema, false) as { label: string; value: unknown }[]).map((option) => ({
            ...option,
            className: 'x-checkbox-button',
          })) as never}
        />
      )
    case 'Autocomplete':
      return <AutoComplete {...extra} value={value as string} onChange={onChange} options={mapOptions(schema, false) as never} />
    default:
      return <Select {...extra} value={value as never} onChange={onChange} options={mapOptions(schema, true) as never} />
  }
}

/**
 * 渲染单个字段控件。
 * Form.Item 通过 name 注入 value/onChange，这里只负责把 schema 翻译成具体组件。
 */
export function renderFieldControl(
  schema: FormSchema,
  override?: (schema: FormSchema) => ReactNode,
  autoSetPlaceholder = true,
): ReactNode {
  if (override) return override(schema)

  const name = schema.component
  if (!name) return null

  const placeholderProps = autoSetPlaceholder ? setTextPlaceholder(schema) : {}
  const controlProps = { ...placeholderProps, ...setComponentProps(schema) } as Recordable

  if (OPTIONS_COMPONENTS.includes(name)) {
    return <OptionsField schema={schema} {...controlProps} />
  }

  switch (name) {
    case 'DatePicker':
      return <DateField {...controlProps} />
    case 'TimePicker':
    case 'TimeSelect':
      return <TimeField {...controlProps} />
    case 'ColorPicker':
      return <ColorField {...controlProps} />
    case 'Transfer':
      return <TransferField options={schema.inputProps?.options} {...controlProps} />
    case 'TreeSelect':
      return <TreeSelectField options={schema.inputProps?.options} {...controlProps} />
    case 'Cascader':
      return <Cascader {...(controlProps as Record<string, unknown>)} options={schema.inputProps?.options as unknown as never} allowClear />
    case 'Editor':
      return <XEditor {...(controlProps as Record<string, unknown>)} />
    case 'InputNumber':
      return <XInputNumber {...(controlProps as Record<string, unknown>)} />
    default: {
      if (!isComponentName(name)) return null
      const Component = componentMap[name] as FieldComponent
      return <Component {...(controlProps as Record<string, unknown>)} />
    }
  }
}

export { DateField, TimeField, ColorField, TransferField, TreeSelectField, OptionsField }
