export { XForm, default } from './XForm'
export { default as XDatePicker } from './XDatePicker'
// 类型逐个列出：Recordable 与 XTable 中的同名类型重复，避免聚合导出时产生歧义。
export type {
  ColProps,
  ComponentName,
  ComponentOptions,
  ComponentOptionsAlias,
  ComponentProps,
  DictType,
  FormItemProps,
  FormProps,
  FormSchema,
  FormSetPropsType,
  FormValueType,
  PlaceholderMoel,
  XFormProps,
  XFormRef,
} from './types'
export { componentMap, isComponentName, OPTIONS_COMPONENTS, SELF_OPTIONS_COMPONENTS } from './componentMap'
export { setTextPlaceholder, setGridProp, setComponentProps, initModel, setByPath, resolveLabelCol } from './helper'
export { renderFieldControl } from './fields'
