import { assertPageResult } from '@ycwlsoft/admin-core'
import type { PageResult } from '@ycwlsoft/admin-core'
import type { OrderPageParams, OrderVO } from './order.types'
import { mockDeleteOrder, mockDeleteOrders, mockGetOrderPage } from '@/mocks/order.mock'

/**
 * 订单示例接口（本地 mock）。
 * 接入真实后端时替换为 http.request，参数与返回结构以实际 Controller 为准。
 */
export async function getOrderPageApi(params: OrderPageParams): Promise<PageResult<OrderVO>> {
  return assertPageResult<OrderVO>(await mockGetOrderPage(params))
}

/** 删除单条订单 */
export function deleteOrderApi(id: number): Promise<void> {
  return mockDeleteOrder(id)
}

/** 批量删除订单 */
export function deleteOrdersApi(ids: number[]): Promise<void> {
  return mockDeleteOrders(ids)
}
