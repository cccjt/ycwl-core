import type { DemoUserStatus } from '@/mocks/demo-users.mock'

export interface UserFormModel {
  id?: string
  name: string
  email: string
  role: string
  status: DemoUserStatus
}

export interface UserPageState {
  keyword: string
  status: DemoUserStatus | ''
  dialogVisible: boolean
  editing: boolean
  form: UserFormModel
}
