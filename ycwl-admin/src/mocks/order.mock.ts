import type { PageResult } from '@ycwlsoft/admin-core/utils/framework'
import type { OrderPageParams, OrderStatus, OrderVO } from '@/api/example/order.types'

const channels = ['小程序', '公众号', 'PC 后台', '线下扫码']
const statuses: OrderStatus[] = ['paid', 'pending', 'refunded', 'closed']
const customers = ['林知夏', '陈予安', '许闻溪', '周屿白', '沈星遥', '顾南乔', '宋清越', '温以宁']

/** 生成演示订单数据，金额与时间保持稳定，便于截图对比 */
const demoOrders: OrderVO[] = Array.from({ length: 16 }, (_, index) => {
  const date = new Date(2026, 10, 24 + (index % 10), 9 + (index % 12), 12 + index, 30)
  const pad = (value: number) => String(value).padStart(2, '0')
  return {
    id: index + 1,
    orderNo: `YC2026${String(112400 + index).padStart(6, '0')}`,
    customer: customers[index % customers.length],
    channel: channels[index % channels.length],
    amount: Number((128 + ((index * 137) % 2400) + index * 3.6).toFixed(2)),
    status: statuses[index % statuses.length],
    createdAt: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`,
  }
})

const delay = (ms = 160) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** 模拟订单分页查询 */
export async function mockGetOrderPage(params: OrderPageParams): Promise<PageResult<OrderVO>> {
  await delay()
  const keyword = params.keyword?.trim().toLowerCase() || ''
  const list = demoOrders.filter((order) => {
    const matchKeyword = !keyword || order.orderNo.toLowerCase().includes(keyword) || order.customer.toLowerCase().includes(keyword)
    const matchStatus = !params.status || order.status === params.status
    return matchKeyword && matchStatus
  })
  const start = (params.page - 1) * params.size
  return {
    list: list.slice(start, start + params.size).map((order) => ({ ...order })),
    total: list.length,
    page: params.page,
    pageSize: params.size,
  }
}

/** 模拟删除单条订单 */
export async function mockDeleteOrder(id: number): Promise<void> {
  await delay(120)
  const index = demoOrders.findIndex((order) => order.id === id)
  if (index < 0) throw new Error('订单不存在或已被删除')
  demoOrders.splice(index, 1)
}

/** 模拟批量删除订单 */
export async function mockDeleteOrders(ids: number[]): Promise<void> {
  await delay(200)
  ids.forEach((id) => {
    const index = demoOrders.findIndex((order) => order.id === id)
    if (index >= 0) demoOrders.splice(index, 1)
  })
}
