<template>
  <div class="page-shell">
    <XContainer no-padding class="page-card">
      <!-- 页头：角色管理说明与新增入口 -->
      <template #header>
        <div class="page-head">
          <div>
            <p class="page-eyebrow">SYSTEM / ROLE</p>
            <h1>角色管理</h1>
            <p class="page-desc">示例页面：演示角色维护、状态展示与内置角色保护。</p>
          </div>
          <XButton v-auth="'/admin/role/create'" type="primary" pre-icon="ep:plus" title="新增角色" @click="openCreate" />
        </div>
      </template>

      <!-- 查询区 -->
      <div class="page-toolbar">
        <el-input v-model="filter.keyword" class="toolbar-input" placeholder="搜索角色名称或标识" clearable @keyup.enter="handleSearch" />
        <XButton type="primary" title="查询" @click="handleSearch" />
        <XButton title="重置" @click="handleReset" />
        <span class="toolbar-tip"><i></i>角色标识需与后端 roleKey 一致</span>
      </div>

      <!-- 角色列表 -->
      <div class="page-table">
        <XTable ref="tableRef" :options="tableOptions" options-width="140">
          <template #status="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'info'" effect="light" size="small">
              {{ row.status === 0 ? '启用' : '禁用' }}
            </el-tag>
          </template>
          <template #action_options="{ row }">
            <div class="row-actions">
              <XButton v-auth="'/admin/role/update'" link type="primary" title="编辑" @click="openEdit(row)" />
              <XButton v-auth="'/admin/role/delete'" link type="danger" title="删除" @click="handleDelete(row)" />
            </div>
          </template>
        </XTable>
      </div>
    </XContainer>

    <!-- 新增 / 编辑弹窗 -->
    <XModal
      v-model="dialogVisible"
      id="ycwl-admin-role-editor"
      :title="editing ? '编辑角色' : '新增角色'"
      width="520px"
      min-width="340px"
      :show-footer="true"
      @close="closeDialog"
    >
      <div class="dialog-body">
        <p class="dialog-note">角色标识用于路由 meta.role 与后端授权判断，建议使用小写短横线命名。</p>
        <el-form ref="formRef" :model="form" :rules="formRules" label-position="top">
          <el-form-item label="角色名称" prop="roleName">
            <el-input v-model.trim="form.roleName" maxlength="20" placeholder="例如：运营管理员" />
          </el-form-item>
          <el-form-item label="角色标识" prop="roleKey">
            <el-input v-model.trim="form.roleKey" :disabled="builtInRole" maxlength="24" placeholder="例如：system-admin" />
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input v-model="form.remark" type="textarea" :rows="3" maxlength="120" show-word-limit placeholder="说明该角色的职责范围" />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="form.status">
              <el-radio :value="0">启用</el-radio>
              <el-radio :value="1">禁用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <XButton title="取消" @click="closeDialog" />
          <XButton type="primary" :loading="submitting" :title="editing ? '保存修改' : '创建角色'" @click="handleSubmit" />
        </div>
      </template>
    </XModal>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import type { XTableExpose, XTableOptionsType } from '@ycwlsoft/admin-core/components/x-table'
import { message, validateForm } from '@ycwlsoft/admin-core'
import { createRoleApi, deleteRoleApi, getRolePageApi, updateRoleApi } from '@/api/system/role.api'
import type { RolePageParams, RoleVO } from '@/api/system/role.types'
import type { RoleFormModel, RolePageFilter } from './index.d'

defineOptions({ name: 'SystemRoleList' })

const tableRef = ref<XTableExpose>()
const formRef = ref<FormInstance>()
const dialogVisible = ref(false)
const editing = ref(false)
const submitting = ref(false)

const filter = reactive<RolePageFilter>({ keyword: '' })
const form = reactive<RoleFormModel>(createEmptyForm())

/** 内置角色不允许修改标识，避免破坏演示登录的 roleKey */
const builtInRole = computed(() => editing.value && ['super-admin', 'system-admin', 'system-user'].includes(form.roleKey))

const formRules: FormRules<RoleFormModel> = {
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  roleKey: [
    { required: true, message: '请输入角色标识', trigger: 'blur' },
    { pattern: /^[a-z][a-z0-9-]{2,23}$/, message: '角色标识为 3-24 位小写字母、数字或短横线', trigger: 'blur' },
  ],
}

const tableOptions: XTableOptionsType<RolePageParams, RoleVO> = {
  getPageApi: getRolePageApi,
  border: false,
  stripe: true,
  showOverflow: 'tooltip',
  columns: [
    { field: 'roleName', title: '角色名称', minWidth: 140 },
    { field: 'roleKey', title: '角色标识', minWidth: 150 },
    { field: 'remark', title: '备注', minWidth: 240 },
    { field: 'status', title: '状态', width: 100 },
    { field: 'createTime', title: '创建时间', minWidth: 170 },
  ],
  pagerConfig: { pageSize: 10, pageSizes: [10, 20, 50] },
}

/** 创建空表单 */
function createEmptyForm(): RoleFormModel {
  return { roleName: '', roleKey: '', remark: '', status: 0 }
}

/** 查询角色 */
function handleSearch() {
  tableRef.value?.setParams({ keyword: filter.keyword.trim() || undefined })
  void tableRef.value?.reload(true)
}

/** 重置查询条件 */
function handleReset() {
  filter.keyword = ''
  handleSearch()
}

/** 打开新增弹窗 */
function openCreate() {
  editing.value = false
  Object.assign(form, createEmptyForm())
  dialogVisible.value = true
}

/** 打开编辑弹窗 */
function openEdit(row: RoleVO) {
  editing.value = true
  Object.assign(form, {
    id: row.id,
    roleName: row.roleName,
    roleKey: row.roleKey,
    remark: row.remark,
    status: row.status,
  })
  dialogVisible.value = true
}

/** 关闭弹窗并清理校验提示 */
function closeDialog() {
  dialogVisible.value = false
  formRef.value?.clearValidate()
}

/** 提交角色表单 */
async function handleSubmit() {
  if (submitting.value) return
  const valid = await validateForm(formRef)
  if (!valid) return

  submitting.value = true
  try {
    if (editing.value && form.id) {
      await updateRoleApi({
        id: form.id,
        roleName: form.roleName,
        roleKey: form.roleKey,
        remark: form.remark,
        status: form.status,
      })
      message.success('保存成功')
      dialogVisible.value = false
      await tableRef.value?.reload()
    } else {
      await createRoleApi({
        roleName: form.roleName,
        roleKey: form.roleKey,
        remark: form.remark,
        status: form.status,
      })
      message.success('创建成功')
      dialogVisible.value = false
      // 新增角色追加在末尾，回到第一页确认最新数据
      await tableRef.value?.reload(true)
    }
  } catch (error) {
    message.error(error instanceof Error ? error.message : '保存失败')
  } finally {
    submitting.value = false
  }
}

/** 删除角色：内置角色由 mock 接口拒绝，这里统一提示 */
async function handleDelete(row: RoleVO) {
  try {
    await message.delConfirm(`确定删除角色“${row.roleName}”吗？`)
  } catch {
    return
  }
  try {
    await deleteRoleApi(row.id)
    message.success('删除成功')
    await tableRef.value?.reload()
  } catch (error) {
    message.error(error instanceof Error ? error.message : '删除失败')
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

  .toolbar-tip {
    display: none;
  }

  .page-table {
    padding: 12px 10px;
  }
}
</style>
