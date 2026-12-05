import type { Component, App, Plugin, CSSProperties, Ref, VNode } from 'vue'
import type { FormItemRule, FormInstance } from 'element-plus'

// 类型在当前文件自包含，消费项目不依赖隐式全局声明。
type Recordable<T = unknown> = Record<string, T>
type Arrayable<T> = T | T[]
type ValueFormatter = (value: unknown) => unknown

export type ComponentName =
  | 'Radio'
  | 'RadioButton'
  | 'Checkbox'
  | 'CheckboxButton'
  | 'Input'
  | 'Autocomplete'
  | 'InputNumber'
  | 'Select'
  | 'Cascader'
  | 'Switch'
  | 'Slider'
  | 'TimePicker'
  | 'DatePicker'
  | 'Rate'
  | 'ColorPicker'
  | 'Transfer'
  | 'Divider'
  | 'TimeSelect'
  | 'TreeSelect'
  | 'InputPassword'
  | 'Editor'

export type ColProps = {
  span?: number
  xs?: number
  sm?: number
  md?: number
  lg?: number
  xl?: number
  tag?: string
}

export type ComponentOptions = {
  id?: number | string
  label: string
  value: FormValueType
  disabled?: boolean
  key?: string | number
  children?: ComponentOptions[]
  options?: ComponentOptions[]
} & Recordable

export type ComponentOptionsAlias = {
  labelField?: string
  valueField?: string
}

export type ComponentProps = {
  optionsAlias?: ComponentOptionsAlias
  options?: ComponentOptions[]
  optionsSlot?: boolean // option 插槽名规则，{field}-option
  style?: CSSProperties
} & Recordable

export interface XFormExpose {
  setValues: (data: Recordable) => void
  setProps: (props: FormProps) => void
  delSchema: (field: string) => void
  addSchema: (formSchema: FormSchema, index?: number) => void
  setSchema: (schemaProps: FormSetPropsType[]) => void
  getElFormRef: () => Ref<FormInstance | undefined>
  getFormData: () => Recordable
  // 模板 ref 获取组件实例时，Vue 会解包顶层 ref。
  formModel: Recordable
}

export type FormSetPropsType = {
  field: string
  path: string
  value: unknown
}

export type FormValueType = string | number | string[] | number[] | boolean | undefined | null

export type FormItemProps = {
  labelWidth?: string | number
  required?: boolean
  rules?: Arrayable<FormItemRule>
  error?: string
  showMessage?: boolean
  inlineMessage?: boolean
  style?: CSSProperties
}

export type FormSchema = {
  //排序
  order?: number
  // 唯一值
  field?: string
  // 标题
  label?: string
  placeholder?: string
  // 提示
  labelMessage?: string
  // col组件属性 <el-col>
  colProps?: ColProps
  // formItem组件属性 <el-form-item>
  formItemProps?: FormItemProps
  // 渲染的组件
  component?: ComponentName
  // 表单组件属性，slots对应的是表单组件的插槽
  inputProps?: { slots?: Recordable } & ComponentProps
  // 初始值
  value?: FormValueType
  valueFormat?: ValueFormatter
  // 是否隐藏
  hidden?: boolean
}

/** 字典选项沿用表单选项结构；数据来源由 API 层加载。 */
export interface DictType extends ComponentOptions {
  color?: string
  labelIcon?: string | VNode
  iconColor?: string
}

export interface PlaceholderMoel {
  placeholder?: string
  startPlaceholder?: string
  endPlaceholder?: string
  rangeSeparator?: string
}

export type FormProps = {
  schema?: FormSchema[]
  isCol?: boolean
  model?: Recordable
  autoSetPlaceholder?: boolean
  isCustom?: boolean
  labelWidth?: string | number
  // 当前 size 控制 labelMessage 提示图标尺寸。
  size?: number
} & Recordable

export interface XFormEmits {
  (e: 'register', parentInstance: unknown, formInstance: FormInstance | undefined): void
}

declare const XFormComponent: Component<FormProps> & {
  install: (app: App) => App
}

declare const XForm: typeof XFormComponent

export default XFormComponent
