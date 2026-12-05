import type { OrderStatus } from '@/api/example/order.types'

/** 表格示例的筛选条件 */
export interface OrderPageFilter {
  keyword: string
  status: OrderStatus | ''
}

export {}
