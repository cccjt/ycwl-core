/** 尺寸枚举：React 版统一使用 antd 的尺寸口径。 */
export enum AdminSize {
  default = 'middle',
  large = 'large',
  small = 'small',
}

/** 状态语义色。 */
export enum AdminStatus {
  success = 'success',
  info = 'info',
  warning = 'warning',
  danger = 'danger',
}

/** 兼容 Vue 版命名，便于双端共用同一份枚举导入路径；新代码请用 AdminSize。 */
export const ElementPlusSize = AdminSize
export const ElementPlusInfo = AdminStatus

/** 字典项；业务侧可声明合并扩展。 */
export interface DictType {
  label: string
  value: string | number | boolean
  color?: string
  [key: string]: unknown
}

/** 启用/禁用 */
export const status_dict: DictType[] = [
  { value: 0, label: '启用', color: 'var(--el-color-primary)' },
  { value: 1, label: '已禁用', color: '#d82c2c' },
]

/** 在线/离线 */
export const online_dict: DictType[] = [
  { value: true, label: '在线', color: 'var(--el-color-primary)' },
  { value: false, label: '离线', color: '#acacac' },
]

/** 是/否 */
export const bool_dict: DictType[] = [
  { value: 1, label: '是', color: 'var(--el-color-primary)' },
  { value: 0, label: '否', color: '#acacac' },
]

/** 收费类型 */
export const free_dict: DictType[] = [
  { value: 0, label: 'VIP使用', color: 'var(--el-color-primary)' },
  { value: 1, label: '免费试用', color: '#828282' },
]
