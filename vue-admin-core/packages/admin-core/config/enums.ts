export enum ElementPlusSize {
  default = 'Default',
  large = 'Large',
  small = 'Small',
}

export enum ElementPlusInfo {
  success = 'success',
  info = 'info',
  warning = 'warning',
  danger = 'danger',
}

// 本包内部兜底：外部项目如有自己的 DictType，可通过声明合并覆盖
export interface DictType {
  label: string
  value: string | number | boolean
  [key: string]: unknown
}

export const status_dict: DictType[] = [
  { value: 0, label: '启用', color: 'var(--el-color-primary)' },
  { value: 1, label: '已禁用', color: '#d82c2c' },
]

export const online_dict: DictType[] = [
  { value: true, label: '在线', color: 'var(--el-color-primary)' },
  { value: false, label: '离线', color: '#acacac' },
]

export const bool_dict: DictType[] = [
  { value: 1, label: '是', color: 'var(--el-color-primary)' },
  { value: 0, label: '否', color: '#acacac' },
]

export const free_dict: DictType[] = [
  { value: 0, label: 'VIP使用', color: 'var(--el-color-primary)' },
  { value: 1, label: '免费试用', color: '#828282' },
]
