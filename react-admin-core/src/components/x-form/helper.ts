import type { CSSProperties } from 'react'
import type { ColProps, FormSchema, FormValueType, PlaceholderMoelLike, Recordable } from './types'

/**
 * 自动 placeholder。
 * 文本类给「请输入+label」，选择类给「请选择+label」，范围类给起止占位。
 */
export const setTextPlaceholder = (schema: FormSchema): PlaceholderMoelLike => {
  const textMap = ['Input', 'Autocomplete', 'InputNumber', 'InputPassword']
  const selectMap = ['Select', 'TimePicker', 'DatePicker', 'TimeSelect']
  if (textMap.includes(schema?.component as string)) {
    return { placeholder: schema.placeholder ? schema.placeholder : `请输入${schema.label ?? ''}` }
  }
  if (selectMap.includes(schema?.component as string)) {
    const rangeTypes = ['datetimerange', 'daterange', 'monthrange']
    if (rangeTypes.includes(String(schema?.inputProps?.type || schema?.inputProps?.isRange || ''))) {
      return { placeholder: ['开始时间', '结束时间'] }
    }
    return { placeholder: schema.placeholder ? schema.placeholder : `请选择${schema.label ?? ''}` }
  }
  return {}
}

/** 栅格属性：用户给了 span 就完全按用户配置，否则默认整行。 */
export const setGridProp = (col: ColProps = {}): ColProps => {
  return {
    ...(col.span
      ? {}
      : {
          xs: 24,
          sm: 24,
          md: 24,
          lg: 24,
          xl: 24,
        }),
    ...col,
  }
}

/**
 * 组件通用属性：
 * - clearable 转 allowClear（antd 命名）
 * - DatePicker 默认值格式保持 YYYY-MM-DD
 * - 不把 slots 之类 Vue 专用字段透传给 DOM
 */
export const setComponentProps = (item: FormSchema): Recordable => {
  const props: Recordable = { ...(item.inputProps || {}) }
  delete props.slots
  delete props.optionsAlias
  delete props.renderOption
  delete props.options

  switch (item.component) {
    case 'ColorPicker':
      break
    case 'DatePicker':
      props.valueFormat = props.valueFormat || 'YYYY-MM-DD'
      break
    default:
      if (props.clearable !== undefined && props.allowClear === undefined) {
        props.allowClear = props.clearable !== false
      }
      delete props.clearable
      delete props.formatter
      break
  }
  return props
}

/**
 * 生成表单初始值。
 * 与 Vue 版一致：hidden 字段会被剔除；有 valueFormat 时对初始值做一次转换。
 */
export const initModel = (schema: FormSchema[], formModel: Recordable): Recordable => {
  const model: Recordable = { ...formModel }
  schema.forEach((item) => {
    const field = item.field
    if (!field) return

    if (item.hidden) {
      delete model[field]
      return
    }

    if (item.component && item.component !== 'Divider') {
      const hasField = Object.prototype.hasOwnProperty.call(model, field)
      let next = hasField ? model[field] : item.value !== undefined ? item.value : ''
      if (item.valueFormat) {
        next = item.valueFormat(next)
      }
      model[field] = next as FormValueType
    }
  })
  return model
}

/** 按 a.b.c 路径写入对象，供 setSchema 使用。 */
export const setByPath = (target: Record<string, unknown>, path: string, value: unknown) => {
  if (!path) return
  const keys = path.split('.')
  let cursor: Record<string, unknown> = target
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i]
    const next = cursor[key]
    if (typeof next !== 'object' || next === null) {
      cursor[key] = {}
    }
    cursor = cursor[key] as Record<string, unknown>
  }
  cursor[keys[keys.length - 1]] = value
}

/** label 宽度转 antd labelCol 样式。 */
export const resolveLabelCol = (labelWidth: string | number | undefined): { style?: CSSProperties } | undefined => {
  if (labelWidth === undefined || labelWidth === 'auto' || labelWidth === '') return undefined
  const width = typeof labelWidth === 'number' ? `${labelWidth}px` : labelWidth
  return { style: { width } }
}
