<template>
  <div class="page-shell">
    <XContainer no-padding class="page-card">
      <!-- 页头：批量操作与新增说明 -->
      <template #header>
        <div class="page-head">
          <div>
            <p class="page-eyebrow">EXAMPLE / TABLE</p>
            <h1>表格示例</h1>
            <p class="page-desc">演示 XTable 的多选、排序、筛选、分页、状态标签与批量删除。</p>
          </div>
          <div class="page-head__actions">
            <span v-if="selectedIds.length > 0" class="selection-tip">已选 {{ selectedIds.length }} 项</span>
            <XButton type="danger" :disabled="selectedIds.length === 0" title="批量删除" @click="handleBatchDelete" />
          </div>
        </div>
      </template>

      <!-- 查询区 -->
      <div class="page-toolbar">
        <el-input v-model="filter.keyword" class="toolbar-input" placeholder="搜索订单号或客户" clearable @keyup.enter="handleSearch" />
        <el-select v-model="filter.status" class="toolbar-select" placeholder="全部状态" clearable>
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <XButton type="primary" title="查询" @click="handleSearch" />
        <XButton title="重置" @click="handleReset" />
        <span class="toolbar-tip"><i></i>金额列支持排序</span>
      </div>

      <!-- 表格区：checkbox 列 + action_options 插槽 -->
      <div class="page-table">
        <XTable
          ref="tableRef"
          :options="tableOptions"
          options-width="100"
          @checkbox-change="handleSelectionChange"
          @checkbox-all="handleSelectionChange"
        >
          <template #amount="{ row }">
            <span class="amount">¥ {{ row.amount.toFixed(2) }}</span>
          </template>
          <template #status="{ row }">
            <el-tag :type="statusMeta[row.status].type" effect="light" size="small" round>
              {{ statusMeta[row.status].label }}
            </el-tag>
          </template>
          <template #action_options="{ row }">
            <XButton link type="danger" title="删除" @click="handleDelete(row)" />
          </template>
        </XTable>
      </div>
    </XContainer>
  </div>
</template>

<script setup lang="ts">
import type { XTableExpose, XTableOptionsType } from '@ycwlsoft/admin-core/components/x-table'
import { message } from '@ycwlsoft/admin-core'
import { deleteOrderApi, deleteOrdersApi, getOrderPageApi } from '@/api/example/order.api'
import type { OrderPageParams, OrderStatus, OrderVO } from '@/api/example/order.types'
import type { OrderPageFilter } from './index.d'

defineOptions({ name: 'ExampleTable' })

const tableRef = ref<XTableExpose>()
const filter = reactive<OrderPageFilter>({ keyword: '', status: '' })
const selectedIds = ref<number[]>([])

/** 状态展示映射 */
const statusMeta: Record<OrderStatus, { label: string; type: 'success' | 'warning' | 'danger' | 'info' }> = {
  paid: { label: '已支付', type: 'success' },
  pending: { label: '待支付', type: 'warning' },
  refunded: { label: '已退款', type: 'danger' },
  closed: { label: '已关闭', type: 'info' },
}

const statusOptions = (Object.keys(statusMeta) as OrderStatus[]).map((value) => ({ value, label: statusMeta[value].label }))

const tableOptions: XTableOptionsType<OrderPageParams, OrderVO> = {
  getPageApi: getOrderPageApi,
  border: false,
  stripe: true,
  showOverflow: 'tooltip',
  rowConfig: { isHover: true },
  checkboxConfig: { highlight: true },
  columns: [
    { type: 'checkbox', width: 46 },
    { field: 'orderNo', title: '订单号', minWidth: 180 },
    { field: 'customer', title: '客户', minWidth: 110 },
    { field: 'channel', title: '渠道', minWidth: 110 },
    { field: 'amount', title: '金额', width: 130, sortable: true },
    { field: 'status', title: '状态', width: 100 },
    { field: 'createdAt', title: '创建时间', minWidth: 170 },
  ],
  pagerConfig: { pageSize: 10, pageSizes: [10, 20, 50] },
}

/** 查询：条件交给表格并回到第一页 */
function handleSearch() {
  tableRef.value?.setParams({
    keyword: filter.keyword.trim() || undefined,
    status: filter.status === '' ? undefined : filter.status,
  })
  void tableRef.value?.reload(true)
  clearSelection()
}

/** 重置查询条件 */
function handleReset() {
  filter.keyword = ''
  filter.status = ''
  handleSearch()
}

/** 同步勾选行 */
function handleSelectionChange() {
  selectedIds.value = (tableRef.value?.Ref?.getCheckboxRecords() ?? []).map((row) => Number(row.id))
}

/** 清空选择 */
function clearSelection() {
  selectedIds.value = []
  tableRef.value?.Ref?.clearCheckboxRow()
}

/** 删除单条订单 */
async function handleDelete(row: OrderVO) {
  try {
    await message.delConfirm(`确定删除订单“${row.orderNo}”吗？`)
  } catch {
    return
  }
  try {
    await deleteOrderApi(row.id)
    message.success('删除成功')
    clearSelection()
    await tableRef.value?.reload()
  } catch (error) {
    message.error(error instanceof Error ? error.message : '删除失败')
  }
}

/** 批量删除已勾选订单 */
async function handleBatchDelete() {
  if (selectedIds.value.length === 0) return
  try {
    await message.delConfirm(`确定删除选中的 ${selectedIds.value.length} 条订单吗？`)
  } catch {
    return
  }
  try {
    await deleteOrdersApi(selectedIds.value)
    message.success('批量删除成功')
    clearSelection()
    await tableRef.value?.reload(true)
  } catch (error) {
    message.error(error instanceof Error ? error.message : '批量删除失败')
  }
}
</script>

<style scoped lang="scss">
.page-shell {
  padding: 10px;
}

.page-card {
  overflow: hidden;
  border-color: #e4eae5;
  border-radius: 14px;
  box-shadow: 0 6px 22px rgba(36, 60, 45, 0.04);
}

.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 20px 22px;
}

.page-head__actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.selection-tip {
  color: #8b9a92;
  font-size: 11px;
}

.page-eyebrow {
  margin: 0 0 6px;
  color: #94a29a;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.page-head h1 {
  margin: 0 0 5px;
  color: #263a32;
  font-size: 21px;
  font-weight: 680;
  letter-spacing: -0.03em;
}

.page-desc {
  margin: 0;
  color: #8d9a93;
  font-size: 11px;
}

.page-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  padding: 14px 22px;
  border-top: 1px solid #eef2ee;
  border-bottom: 1px solid #eef2ee;
  background: #fafcfb;
}

.toolbar-input {
  width: min(280px, 36vw);
}

.toolbar-select {
  width: 150px;
}

.toolbar-tip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  color: #9aa79f;
  font-size: 10px;

  i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #c6a45c;
  }
}

.page-table {
  padding: 16px 18px 18px;
}

.amount {
  color: #2f4a3f;
  font-family: 'Bahnschrift', 'Aptos Display', sans-serif;
  font-weight: 650;
}

:deep(.vxe-table) {
  font-size: 12px;
}

:deep(.vxe-header--column) {
  color: #7c8b83;
  font-size: 11px;
  font-weight: 650;
}

@media (max-width: 700px) {
  .page-head {
    flex-direction: column;
    align-items: flex-start;
    padding: 16px 18px;
  }

  .page-toolbar {
    padding: 12px 18px;
  }

  .toolbar-input {
    width: 100%;
  }

  .toolbar-select {
    flex: 1;
  }

  .toolbar-tip {
    display: none;
  }

  .page-table {
    padding: 12px 10px;
  }
}
</style>
