export interface OverviewMetric {
  label: string
  value: string
  change: string
  note: string
  tone: 'forest' | 'amber' | 'blue' | 'rose'
}

export interface OverviewBar {
  label: string
  value: number
}

export interface OverviewActivity {
  initials: string
  title: string
  detail: string
  time: string
  tone: 'forest' | 'amber' | 'blue'
}
