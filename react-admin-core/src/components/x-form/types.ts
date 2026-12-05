import type { CSSProperties, ReactNode } from 'react'
import type { FormInstance } from 'antd'

export type Recordable<T = unknown> = Record<string, T>

/** 表单可渲染的组件名；与 Vue 版 ComponentName 完全一致。 */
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

/** 自动 placeholder 的返回结构；范围选择器返回数组形式。 */
export interface PlaceholderMoel {
  placeholder?: string | string[]
}

export type PlaceholderMoelLike = PlaceholderMoel

export type FormValueType = string | number | string[] | number[] | boolean | undefined | null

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
  /** 自定义选项渲染，替代 Vue 版的 {field}-option 插槽 */
  renderOption?: (option: ComponentOptions) => ReactNode
  style?: CSSProperties
} & Recordable

export type FormSetPropsType = {
  field: string
  path: string
  value: unknown
}

export type FormItemProps = {
  labelWidth?: string | number
  required?: boolean
  rules?: unknown[]
  error?: string
  showMessage?: boolean
  inlineMessage?: boolean
  style?: CSSProperties
}

export type FormSchema = {
  /** 排序 */
  order?: number
  /** 唯一字段名 */
  field?: string
  /** 标题 */
  label?: string
  placeholder?: string
  /** 标题旁的提示（支持 HTML） */
  labelMessage?: string
  /** 栅格配置 */
  colProps?: ColProps
  /** Form.Item 配置 */
  formItemProps?: FormItemProps
  /** 渲染组件 */
  component?: ComponentName
  /** 组件属性 */
  inputProps?: ComponentProps
  /** 初始值 */
  value?: FormValueType
  /** 初始值转换 */
  valueFormat?: (value: unknown) => unknown
  /** 是否隐藏 */
  hidden?: boolean
}

/** 字典项沿用表单选项结构。 */
export interface DictType extends ComponentOptions {
  color?: string
  labelIcon?: string | ReactNode
  iconColor?: string
}

/**
 * 表单基础属性。
 * 刻意不声明字符串索引签名：索引签名会让属性读取退化为 unknown，
 * 同时也会把拼写错误静默放行。需要透传 antd Form 的配置请用 formProps。
 */
export type FormProps = {
  schema?: FormSchema[]
  isCol?: boolean
  model?: Recordable
  autoSetPlaceholder?: boolean
  isCustom?: boolean
  labelWidth?: string | number
  /** labelMessage 提示图标尺寸 */
  size?: number
  layout?: 'horizontal' | 'vertical'
  disabled?: boolean
  /** 透传给 antd Form 的其余属性 */
  formProps?: Record<string, unknown>
}

/**
 * 表单可调用方法，与 Vue 版 XFormExpose 一一对应；
 * 额外补充 antd 原生的 validate/resetFields 便于业务侧直接使用。
 */
export interface XFormRef {
  setValues: (data: Recordable) => void
  getFormData: () => Recordable
  setProps: (props: FormProps) => void
  delSchema: (field: string) => void
  addSchema: (formSchema: FormSchema, index?: number) => void
  setSchema: (schemaProps: FormSetPropsType[]) => void
  getElFormRef: () => FormInstance | undefined
  validate: () => Promise<Recordable>
  resetFields: (fields?: string[]) => void
  setFieldsValue: (values: Recordable) => void
  getFieldsValue: () => Recordable
}

/**
 * 表单组件 props。
 * 使用 type 交叉而非 interface extends：后者在继承带索引签名的类型时，
 * 属性读取会退化为 unknown，交叉类型能保留每个已知属性的真实类型。
 */
export type XFormProps = FormProps & {
  className?: string
  style?: CSSProperties
  children?: ReactNode
  /** 自定义整块表单内容（替代 Vue 的 isCustom + default 插槽） */
  renderCustom?: () => ReactNode
  /** 按字段自定义渲染，替代 Vue 的具名插槽 */
  renderField?: (schema: FormSchema, form: FormInstance) => ReactNode
  /** 注册回调，替代 Vue 的 @register */
  onRegister?: (form: FormInstance) => void
  /** 提交时回调（校验通过后） */
  onSubmit?: (values: Recordable) => void
}