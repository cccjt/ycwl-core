import type { Component, App, Plugin } from 'vue'

export interface XInputProps {
  /** 输入框值 */
  modelValue?: string | number
  /** 输入框类型 */
  type?: string
  /** 占位符 */
  placeholder?: string
  /** 是否禁用 */
  disabled?: boolean
  /** 是否只读 */
  readonly?: boolean
  /** 输入框大小 */
  size?: 'large' | 'default' | 'small'
  /** 清空按钮 */
  clearable?: boolean
  /** 显示密码 */
  showPassword?: boolean
}

export interface XInputEmits {
  (e: 'update:modelValue', value: string | number): void
  (e: 'input', value: string | number): void
  (e: 'change', value: string | number): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
  (e: 'clear'): void
}

export interface XInputKeywordProps {
  /** 关键词数组 */
  modelValue?: string[]
  /** 占位符 */
  placeholder?: string
  /** 是否验证事件 */
  validateEvent?: boolean
  /** 最大数量限制 */
  max?: number
}

export interface XInputKeywordEmits {
  (e: 'update:modelValue', value: string[]): void
}

export interface XInputKeywordInstance {
  clear: () => void
}

export interface XInputNumberProps {
  /** 输入值 */
  modelValue?: string | number
  /** 占位符 */
  placeholder?: string
  /** 输入类型：'number' | 'float' | 'price' */
  type?: 'number' | 'float' | 'price'
  /** 是否验证事件 */
  validateEvent?: boolean
  /** 最大值 */
  max?: number
  /** 最小值 */
  min?: number
}

export interface XInputNumberEmits {
  (e: 'update:modelValue', value: string | number | undefined): void
}

export interface XInputNumberInstance {
  clear: () => void
  focus: () => void
}

export interface XInputMailProps {
  /** 邮箱数组 */
  modelValue?: string[]
  /** 占位符 */
  placeholder?: string
  /** 是否验证事件 */
  validateEvent?: boolean
  /** 最大数量限制 */
  max?: number
}

export interface XInputMailEmits {
  (e: 'update:modelValue', value: string[]): void
}

export interface XInputMailInstance {
  clear: () => void
}

declare const XInputComponent: Component<XInputProps> & {
  install: (app: App) => App
}

declare const XInput: typeof XInputComponent

export default XInputComponent as typeof XInputComponent & Plugin
