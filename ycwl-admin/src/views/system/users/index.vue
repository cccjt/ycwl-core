<template>
  <main class="users-page">
    <XContainer class="users-container">
      <!-- 页面标题与新增成员操作 -->
      <template #header>
        <div class="users-heading">
          <div>
            <p class="eyebrow">DIRECTORY / ACCESS</p>
            <h1>成员管理</h1>
            <p class="page-description">管理示例团队中的成员、角色与访问状态。</p>
          </div>
          <XButton type="primary" @click="handleCreate">新增成员</XButton>
        </div>
      </template>

      <!-- 筛选项通过 XTable.setParams 进入统一分页查询 -->
      <section class="filter-row">
        <el-input
          v-model="state.keyword"
          clearable
          class="keyword-input"
          placeholder="搜索姓名或邮箱"
          @keyup.enter="handleSearch"
        />
        <el-select v-model="state.status" clearable class="status-select" placeholder="全部状态">
          <el-option label="正常" value="active" />
          <el-option label="待激活" value="invited" />
          <el-option label="已停用" value="suspended" />
        </el-select>
        <XButton type="primary" @click="handleSearch">筛选</XButton>
        <XButton @click="handleReset">重置</XButton>
        <span class="mock-hint"><i></i>本地 mock 数据</span>
      </section>

      <!-- XTable 接收标准 PageResult，并负责分页与列表状态 -->
      <section class="table-panel">
        <div class="table-panel__heading">
          <div>
            <strong>团队成员</strong>
            <span>Members</span>
          </div>
          <span class="table-count">本地演示 · 每页 8 条</span>
        </div>
        <XTable ref="tableRef" :options="tableOptions" options-width="154">
          <template #name="{ row }">
            <div class="member-cell">
              <span class="member-avatar">{{ row.name.slice(0, 1) }}</span>
              <span>{{ row.name }}</span>
            </div>
          </template>
          <template #status="{ row }">
            <el-tag :type="getStatusTagType(row.status)" effect="light" round size="small">
              <span class="status-dot"></span>{{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
          <template #action_options="{ row }">
            <div class="row-actions">
              <XButton link type="primary" title="编辑" @click="handleEdit(row)" />
              <XButton
                link
                :type="row.status === 'suspended' ? 'success' : 'danger'"
                :title="row.status === 'suspended' ? '启用' : '停用'"
                @click="handleToggleStatus(row)"
              />
            </div>
          </template>
        </XTable>
      </section>
    </XContainer>

    <!-- XModal 演示库内弹窗和 Element Plus 表单组合 -->
    <XModal
      v-model="state.dialogVisible"
      id="ycwl-admin-user-editor"
      :title="state.editing ? '编辑成员' : '新增成员'"
      width="520px"
      min-width="360px"
      :show-footer="true"
      @close="handleClose"
    >
      <div class="editor-body">
        <p class="editor-note">此表单仅写入浏览器内的演示数据。</p>
        <el-form ref="formRef" :model="state.form" :rules="formRules" label-position="top">
          <el-form-item label="姓名" prop="name">
            <el-input v-model="state.form.name" maxlength="24" placeholder="请输入成员姓名" />
          </el-form-item>
          <el-form-item label="邮箱" prop="email">
            <el-input v-model="state.form.email" placeholder="name@example.com" />
          </el-form-item>
          <div class="form-pair">
            <el-form-item label="角色" prop="role">
              <el-select v-model="state.form.role" class="form-control">
                <el-option v-for="role in roleOptions" :key="role" :label="role" :value="role" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-select v-model="state.form.status" class="form-control">
                <el-option label="正常" value="active" />
                <el-option label="待激活" value="invited" />
                <el-option label="已停用" value="suspended" />
              </el-select>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <template #footer>
        <div class="editor-footer">
          <XButton @click="handleClose">取消</XButton>
          <XButton type="primary" @click="handleSubmit">{{ state.editing ? '保存修改' : '创建成员' }}</XButton>
        </div>
      </template>
    </XModal>
  </main>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import XButton from '@ycwlsoft/admin-core/components/x-button'
import XContainer from '@ycwlsoft/admin-core/components/x-container'
import XModal from '@ycwlsoft/admin-core/components/x-modal'
import XTable, { type XTableExpose, type XTableOptionsType } from '@ycwlsoft/admin-core/components/x-table'
import type { DemoUser, DemoUserFilters, DemoUserStatus } from '@/mocks/demo-users.mock'
import { getDemoUserPage, saveDemoUser, toggleDemoUserStatus } from '@/mocks/demo-users.mock'
import type { UserFormModel, UserPageState } from './index.d'

defineOptions({ name: 'AdminUsers' })

const tableRef = ref<XTableExpose>()
const formRef = ref<FormInstance>()
const roleOptions = ['系统管理员', '运营管理员', '内容编辑', '客服专员']
const statusLabels: Record<DemoUserStatus, string> = {
  active: '正常',
  invited: '待激活',
  suspended: '已停用',
}
const statusTagTypes: Record<DemoUserStatus, 'success' | 'warning' | 'info'> = {
  active: 'success',
  invited: 'warning',
  suspended: 'info',
}

function isDemoUserStatus(status: unknown): status is DemoUserStatus {
  return status === 'active' || status === 'invited' || status === 'suspended'
}

function getStatusLabel(status: unknown): string {
  return isDemoUserStatus(status) ? statusLabels[status] : '未知状态'
}

function getStatusTagType(status: unknown): 'success' | 'warning' | 'info' {
  return isDemoUserStatus(status) ? statusTagTypes[status] : 'info'
}

const state = reactive<UserPageState>({
  keyword: '',
  status: '',
  dialogVisible: false,
  editing: false,
  form: createEmptyForm(),
})

const formRules: FormRules<UserFormModel> = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' },
  ],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
}

const tableOptions: XTableOptionsType<DemoUserFilters, DemoUser> = {
  getPageApi: getDemoUserPage,
  border: false,
  stripe: true,
  showOverflow: 'tooltip',
  columns: [
    { field: 'name', title: '成员', minWidth: 170 },
    { field: 'email', title: '邮箱', minWidth: 220 },
    { field: 'role', title: '角色', minWidth: 130 },
    { field: 'status', title: '状态', width: 118 },
    { field: 'lastActive', title: '最近活跃', minWidth: 130 },
    { field: 'action_options', title: '操作', width: 154, fixed: 'right' },
  ],
  pagerConfig: { pageSize: 8, pageSizes: [8, 16, 24] },
}

/** 创建一份互不共享引用的空表单模型。 */
function createEmptyForm(): UserFormModel {
  return { name: '', email: '', role: '运营管理员', status: 'active' }
}

/** 将当前筛选条件交给 XTable，并从第一页重新查询。 */
function handleSearch() {
  tableRef.value?.setParams({
    keyword: state.keyword.trim(),
    status: state.status || undefined,
  })
  void tableRef.value?.reload(true)
}

/** 清空筛选条件后复用统一查询处理。 */
function handleReset() {
  state.keyword = ''
  state.status = ''
  handleSearch()
}

/** 打开新增表单，避免复用上一次编辑的对象。 */
function handleCreate() {
  state.editing = false
  state.form = createEmptyForm()
  state.dialogVisible = true
}

/** 将表格行复制到表单，取消编辑不会改动原始行。 */
function handleEdit(user: DemoUser) {
  state.editing = true
  state.form = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
  }
  state.dialogVisible = true
}

/** 校验通过后写入本地 mock，并刷新表格显示结果。 */
function handleSubmit() {
  const form = formRef.value
  if (!form) return

  form.validate((valid) => {
    if (!valid) return

    const savedUser = saveDemoUser({ ...state.form })
    state.dialogVisible = false
    void tableRef.value?.reload(true)
    ElMessage.success(`已保存成员：${savedUser.name}`)
  })
}

/** 在本地切换成员启用状态并保留当前筛选条件。 */
function handleToggleStatus(user: DemoUser) {
  const status = toggleDemoUserStatus(user.id)
  void tableRef.value?.reload()
  ElMessage.success(`${user.name}已${status === 'suspended' ? '停用' : '启用'}`)
}

/** 统一关闭新增与编辑弹窗。 */
function handleClose() {
  state.dialogVisible = false
}
</script>

<style scoped>
.users-page {
  padding: 28px clamp(14px, 2.5vw, 34px) 40px;
}

.users-container {
  border: 1px solid #e3e9e3;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 8px 26px rgb(36 57 43 / 4%);
}

.users-heading {
  display: flex;
  min-height: 104px;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 20px 24px;
}

.eyebrow {
  margin: 0 0 7px;
  color: #88968e;
  font-size: 9px;
  font-weight: 750;
  letter-spacing: 0.18em;
}

.users-heading h1 {
  margin: 0 0 5px;
  color: #263a32;
  font-size: 22px;
  font-weight: 680;
  letter-spacing: -0.035em;
}

.page-description {
  margin: 0;
  color: #8a9790;
  font-size: 11px;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 15px 24px;
  border-top: 1px solid #eef1ed;
  border-bottom: 1px solid #eef1ed;
  background: #fbfcfa;
}

.keyword-input {
  width: min(280px, 34vw);
}

.status-select {
  width: 150px;
}

.mock-hint {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-left: auto;
  color: #99a49d;
  font-size: 10px;
  white-space: nowrap;
}

.mock-hint i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #c6a45c;
}

.table-panel {
  padding: 19px 24px 18px;
}

.table-panel__heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 7px;
}

.table-panel__heading div {
  display: flex;
  align-items: baseline;
  gap: 9px;
}

.table-panel__heading strong {
  color: #34473d;
  font-size: 12px;
}

.table-panel__heading div span {
  color: #a2ada5;
  font-size: 9px;
  letter-spacing: 0.08em;
}

.table-count {
  color: #9ba69e;
  font-size: 10px;
}

.member-cell {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #40544a;
  font-weight: 600;
}

.member-avatar {
  display: grid;
  width: 27px;
  height: 27px;
  place-items: center;
  border: 1px solid #dce9df;
  border-radius: 9px;
  background: #edf4ee;
  color: #4e8060;
  font-size: 10px;
}

.status-dot {
  display: inline-block;
  width: 5px;
  height: 5px;
  margin-right: 5px;
  border-radius: 50%;
  background: currentColor;
  vertical-align: 2px;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.editor-body {
  padding: 22px 25px 6px;
}

.editor-note {
  margin: 0 0 18px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #f5f7f2;
  color: #7e8d82;
  font-size: 11px;
}

.form-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-control {
  width: 100%;
}

.editor-footer {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  padding: 0 2px;
}

:deep(.x-container) {
  overflow: visible;
  box-shadow: none;
}

:deep(.x-container__header) {
  height: auto;
  padding: 0;
  border-bottom: 0;
}

:deep(.x-container .vxe-grid) {
  color: #4b5e53;
  font-size: 11px;
}

:deep(.x-container .vxe-header--column) {
  color: #77877c;
  font-size: 10px;
  font-weight: 650;
}

:deep(.x-container .vxe-body--column) {
  height: 48px;
}

@media (max-width: 700px) {
  .users-heading {
    min-height: auto;
    align-items: flex-start;
    padding: 18px;
  }

  .filter-row {
    flex-wrap: wrap;
    padding: 13px 18px;
  }

  .keyword-input {
    width: 100%;
  }

  .status-select {
    flex: 1;
  }

  .mock-hint {
    display: none;
  }

  .table-panel {
    padding: 16px 12px;
  }

  .editor-body {
    padding: 18px 16px 4px;
  }
}

@media (max-width: 460px) {
  .users-heading {
    flex-direction: column;
  }

  .form-pair {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }
}
</style>
