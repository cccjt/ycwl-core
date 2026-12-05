import {
  AutoComplete,
  Cascader,
  Checkbox,
  ColorPicker,
  DatePicker,
  Divider,
  Input,
  Radio,
  Rate,
  Select,
  Slider,
  Switch,
  TimePicker,
  Transfer,
  TreeSelect,
} from 'antd'
import type { ComponentType } from 'react'
import { XEditor } from '../x-editor'
import { XInputNumber } from '../x-input'
import type { ComponentName } from './types'

/** 日期/时间控件：把字符串值与 dayjs 对象互转，保持 Vue 版的 valueFormat 契约。 */
export type FieldComponent = ComponentType<Record<string, unknown>>

/**
 * 字段组件映射。
 * 与 Vue 版一一对应，只是基座从 element-plus 换成 antd。
 */
export const componentMap: Record<ComponentName, FieldComponent> = {
  Input: Input as unknown as FieldComponent,
  InputPassword: Input.Password as unknown as FieldComponent,
  InputNumber: XInputNumber as unknown as FieldComponent,
  Autocomplete: AutoComplete as unknown as FieldComponent,
  Select: Select as unknown as FieldComponent,
  Radio: Radio.Group as unknown as FieldComponent,
  RadioButton: Radio.Group as unknown as FieldComponent,
  Checkbox: Checkbox.Group as unknown as FieldComponent,
  CheckboxButton: Checkbox.Group as unknown as FieldComponent,
  Cascader: Cascader as unknown as FieldComponent,
  Switch: Switch as unknown as FieldComponent,
  Slider: Slider as unknown as FieldComponent,
  Rate: Rate as unknown as FieldComponent,
  ColorPicker: ColorPicker as unknown as FieldComponent,
  DatePicker: DatePicker as unknown as FieldComponent,
  TimePicker: TimePicker as unknown as FieldComponent,
  TimeSelect: TimePicker as unknown as FieldComponent,
  TreeSelect: TreeSelect as unknown as FieldComponent,
  Transfer: Transfer as unknown as FieldComponent,
  Divider: Divider as unknown as FieldComponent,
  Editor: XEditor as unknown as FieldComponent,
}

/** 只渲染选项、不走 options 属性的组件（Cascader/Transfer 需自行组织数据结构）。 */
export const SELF_OPTIONS_COMPONENTS: ComponentName[] = ['Cascader', 'Transfer', 'TreeSelect']

/** 选项类组件：把 ComponentOptions 转成 antd 的 {label, value} 结构。 */
export const OPTIONS_COMPONENTS: ComponentName[] = [
  'Select',
  'Radio',
  'RadioButton',
  'Checkbox',
  'CheckboxButton',
  'Autocomplete',
  'TreeSelect',
]

export const isComponentName = (value: unknown): value is ComponentName =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(componentMap, value)
