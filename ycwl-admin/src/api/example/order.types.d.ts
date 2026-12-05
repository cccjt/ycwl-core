import type { PageQuery } from '@ycwlsoft/admin-core/utils/framework'

/** 订单状态 */
export type OrderStatus = 'paid' | 'pending' | 'refunded' | 'closed'

/** 示例订单行 */
export interface OrderVO {
  id: number
  orderNo: string
  customer: string
  channel: string
  amount: number
  status: OrderStatus
  createdAt: string
}

/** 订单分页查询条件 */
export interface OrderPageParams extends PageQuery {
  keyword?: string
  status?: OrderStatus | ''
}

export {}
