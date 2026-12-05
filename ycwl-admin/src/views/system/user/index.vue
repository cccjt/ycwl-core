<template>
  <div class="page-shell">
    <XContainer no-padding class="page-card">
      <!-- 页头：标题 + 新增按钮（按钮受权限指令控制） -->
      <template #header>
        <div class="page-head">
          <div>
            <p class="page-eyebrow">SYSTEM / USER</p>
            <h1>用户管理</h1>
            <p class="page-desc">示例页面：演示分页表格、筛选、弹窗表单、删除确认与按钮级权限。</p>
          </div>
          <XButton v-auth="'/admin/user/create'" type="primary" pre-icon="ep:plus" title="新增用户" @click="openCreate" />
        </div>
      </template>

      <!-- 查询区：条件交给 XTable.setParams，不直接拼分页参数 -->
      <div class="page-toolbar">
        <el-input v-model="filter.keyword" class="toolbar-input" placeholder="搜索登录账号或姓名" clearable @keyup.enter="handleSearch" />
        <el-select v-model="filter.status" class="toolbar-select" placeholder="全部状态" clearable>
          <el-option label="启用" :value="0" />
          <el-option label="禁用" :value="1" />
        </el-select>
        <XButton type="primary" title="查询" @click="handleSearch" />
        <XButton title="重置" @click="handleReset" />
        <span class="toolbar-tip"><i></i>本地 mock 数据</span>
      </div>

      <!-- 表格区：getPageApi 返回标准 PageResult -->
      <div class="page-table">
        <XTable ref="tableRef" :options="tableOptions" options-width="150">
          <template #status="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="0"
              :inactive-value="1"
              :disabled="!hasAuth('/admin/user/update')"
              @change="handleStatusChange(row)"
            />
          </template>
          <template #action_options="{ row }">
            <div class="row-actions">
              <XButton v-auth="'/admin/user/update'" link type="primary" title="编辑" @click="openEdit(row)" />
              <XButton v-auth="'/admin/user/delete'" link type="danger" title="删除" @click="handleDelete(row)" />
            </div>
          </template>
        </XTable>
      </div>
    </XContainer>

    <!-- 新增 / 编辑弹窗：同一表单复用，编辑时账号不可修改 -->
    <XModal
      v-model="dialogVisible"
      id="ycwl-admin-user-editor"
      :title="editing ? '编辑用户' : '新增用户'"
      width="540px"
      min-width="360px"
      :show-footer="true"
      @close="closeDialog"
    >
      <div class="dialog-body">
        <p class="dialog-note">此表单只写入浏览器内存中的演示数据，刷新页面后恢复初始状态。</p>
        <el-form ref="formRef" :model="form" :rules="formRules" label-position="top">
          <el-form-item label="登录账号" prop="username">
            <el-input v-model.trim="form.username" :disabled="editing" maxlength="24" placeholder="请输入登录账号" />
          </el-form-item>
          <el-form-item label="姓名" prop="realName">
            <el-input v-model.trim="form.realName" maxlength="24" placeholder="请输入姓名" />
          </el-form-item>
          <div class="form-grid">
            <el-form-item label="角色" prop="roleKey">
              <el-select v-model="form.roleKey" placeholder="请选择角色">
                <el-option v-for="role in roleOptions" :key="role.roleKey" :label="role.roleName" :value="role.roleKey" />
              </el-select>
            </el-form-item>
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio :value="0">启用</el-radio>
                <el-radio :value="1">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <XButton title="取消" @click="closeDialog" />
          <XButton type="primary" :loading="submitting" :title="editing ? '保存修改' : '创建用户'" @click="handleSubmit" />
        </div>
      </template>
    </XModal>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import type { XTableExpose, XTableOptionsType } from '@ycwlsoft/admin-core/components/x-table'
import { hasAuth, message, validateForm } from '@ycwlsoft/admin-core'
import { createUserApi, deleteUserApi, getUserPageApi, toggleUserStatusApi, updateUserApi } from '@/api/system/user.api'
import { getRoleOptionsApi } from '@/api/system/role.api'
import type { RoleOptionVO } from '@/api/system/role.types'
import type { UserPageParams, UserStatus, UserVO } from '@/api/system/user.types'
import type { UserFormModel, UserPageFilter } from './index.d'

defineOptions({ name: 'SystemUserList' })

const tableRef = ref<XTableExpose>()
const formRef = ref<FormInstance>()
const roleOptions = ref<RoleOptionVO[]>([])
const dialogVisible = ref(false)
const editing = ref(false)
const submitting = ref(false)

const filter = reactive<UserPageFilter>({ keyword: '', status: '' })
const form = reactive<UserFormModel>(createEmptyForm())

const formRules: FormRules<UserFormModel> = {
  username: [
    { required: true, message: '请输入登录账号', trigger: 'blur' },
    { pattern: /^[a-zA-Z][a-zA-Z0-9_]{2,23}$/, message: '账号以字母开头，3-24 位字母、数字或下划线', trigger: 'blur' },
  ],
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  roleKey: [{ required: true, message: '请选择角色', trigger: 'change' }],
}

/** 表格配置：列插槽与 action_options 由 XTable 统一处理 */
const tableOptions: XTableOptionsType<UserPageParams, UserVO> = {
  getPageApi: getUserPageApi,
  border: false,
  stripe: true,
  showOverflow: 'tooltip',
  columns: [
    { field: 'username', title: '登录账号', minWidth: 150 },
    { field: 'realName', title: '姓名', minWidth: 120 },
    { field: 'roleTitle', title: '角色', minWidth: 130 },
    { field: 'status', title: '状态', width: 110 },
    { field: 'createTime', title: '创建时间', minWidth: 170 },
  ],
  pagerConfig: { pageSize: 10, pageSizes: [10, 20, 50] },
}

/** 创建一份互不共享引用的空表单 */
function createEmptyForm(): UserFormModel {
  return { username: '', realName: '', roleKey: 'system-user', status: 0 }
}

/** 查询：将筛选条件交给表格，并从第一页重新加载 */
function handleSearch() {
  tableRef.value?.setParams({
    keyword: filter.keyword.trim() || undefined,
    status: filter.status === '' ? undefined : filter.status,
  })
  void tableRef.value?.reload(true)
}

/** 重置筛选条件后复用查询逻辑 */
function handleReset() {
  filter.keyword = ''
  filter.status = ''
  handleSearch()
}

/** 打开新增弹窗 */
function openCreate() {
  editing.value = false
  Object.assign(form, createEmptyForm())
  dialogVisible.value = true
}

/** 打开编辑弹窗：从表格行复制字段，取消不会修改原始行 */
function openEdit(row: UserVO) {
  editing.value = true
  Object.assign(form, {
    id: row.id,
    username: row.username,
    realName: row.realName,
    roleKey: row.roleKey,
    status: row.status,
  })
  dialogVisible.value = true
}

/** 关闭弹窗并清理校验状态 */
function closeDialog() {
  dialogVisible.value = false
  formRef.value?.clearValidate()
}

/** 提交表单：创建后关闭弹窗并刷新列表 */
async function handleSubmit() {
  if (submitting.value) return
  const valid = await validateForm(formRef)
  if (!valid) return

  submitting.value = true
  try {
    if (editing.value && form.id) {
      await updateUserApi({
        id: form.id,
        username: form.username,
        realName: form.realName,
        roleKey: form.roleKey,
        status: form.status,
      })
      message.success('保存成功')
      dialogVisible.value = false
      await tableRef.value?.reload()
    } else {
      await createUserApi({
        username: form.username,
        realName: form.realName,
        roleKey: form.roleKey,
        status: form.status,
      })
      message.success('创建成功')
      dialogVisible.value = false
      // 新增记录默认排在最前，回到第一页确保用户能看到结果
      await tableRef.value?.reload(true)
    }
  } catch (error) {
    message.error(error instanceof Error ? error.message : '保存失败')
  } finally {
    submitting.value = false
  }
}

/** 删除前二次确认，成功后刷新当前页 */
async function handleDelete(row: UserVO) {
  try {
    await message.delConfirm(`确定删除用户“${row.realName}”吗？删除后不可恢复。`)
  } catch {
    return
  }
  try {
    await deleteUserApi(row.id)
    message.success('删除成功')
    await tableRef.value?.reload()
  } catch (error) {
    message.error(error instanceof Error ? error.message : '删除失败')
  }
}

/** 切换启用状态：接口失败时回滚开关显示 */
async function handleStatusChange(row: UserVO) {
  const nextStatus = row.status
  const previousStatus: UserStatus = nextStatus === 0 ? 1 : 0
  try {
    await toggleUserStatusApi(row.id, nextStatus)
    message.success(nextStatus === 0 ? '已启用' : '已禁用')
  } catch (error) {
    row.status = previousStatus
    message.error(error instanceof Error ? error.message : '状态更新失败')
  }
}

onMounted(async () => {
  try {
    roleOptions.value = await getRoleOptionsApi()
  } catch {
    roleOptions.value = []
  }
})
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

.row-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.dialog-body {
  padding: 20px 22px 4px;
}

.dialog-note {
  margin: 0 0 16px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #f5f8f6;
  color: #7d8c83;
  font-size: 11px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  padding: 0 2px;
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

  .form-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }
}
</style>
