/** 工作台指标卡片 */
export interface WorkbenchMetric {
  label: string
  value: string
  trend: string
  note: string
  icon: string
}

/** 工作台快捷入口 */
export interface QuickEntry {
  name: string
  label: string
  description: string
  icon: string
  /** 访问该入口需要的权限点，不填表示所有登录用户可见 */
  auth?: string
}

/** 工作台接入步骤 */
export interface WorkbenchStep {
  title: string
  description: string
}

export {}
