<template>
  <div class="page-shell">
    <!-- 页头：保存与重置操作 -->
    <header class="page-head">
      <div>
        <p class="page-eyebrow">EXAMPLE / EDIT</p>
        <h1>编辑示例</h1>
        <p class="page-desc">演示表单校验、日期与多选、富文本编辑器以及提交状态管理。</p>
      </div>
      <div class="page-head__actions">
        <XButton title="重置" @click="handleReset" />
        <XButton type="primary" :loading="saving" title="保存并发布" @click="handleSubmit" />
      </div>
    </header>

    <div class="edit-layout">
      <!-- 主表单 -->
      <section class="edit-card">
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
          <div class="section-head">
            <h2>基础信息</h2>
            <span>标题、栏目与发布时间</span>
          </div>

          <el-form-item label="文章标题" prop="title">
            <el-input v-model.trim="form.title" maxlength="60" show-word-limit placeholder="请输入文章标题" />
          </el-form-item>

          <div class="form-grid">
            <el-form-item label="所属栏目" prop="category">
              <el-select v-model="form.category" placeholder="请选择栏目">
                <el-option v-for="item in categoryOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
            <el-form-item label="作者" prop="author">
              <el-input v-model.trim="form.author" maxlength="20" placeholder="请输入作者" />
            </el-form-item>
            <el-form-item label="发布时间" prop="publishTime">
              <el-date-picker v-model="form.publishTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" placeholder="选择发布时间" />
            </el-form-item>
            <el-form-item label="标签" prop="tags">
              <el-select v-model="form.tags" multiple collapse-tags placeholder="选择标签">
                <el-option v-for="tag in tagOptions" :key="tag" :label="tag" :value="tag" />
              </el-select>
            </el-form-item>
          </div>

          <div class="section-head">
            <h2>正文内容</h2>
            <span>已输入 {{ wordCount }} 字</span>
          </div>

          <el-form-item prop="content" class="editor-form-item">
            <div class="editor-shell">
              <Editor v-model="form.content" />
            </div>
          </el-form-item>

          <div class="section-head">
            <h2>发布设置</h2>
            <span>摘要与置顶</span>
          </div>

          <div class="form-grid">
            <el-form-item label="发布状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio value="draft">存为草稿</el-radio>
                <el-radio value="published">立即发布</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="是否置顶">
              <el-switch v-model="form.pinned" />
            </el-form-item>
          </div>

          <el-form-item label="摘要" prop="summary">
            <el-input
              v-model="form.summary"
              type="textarea"
              :rows="3"
              maxlength="160"
              show-word-limit
              placeholder="用于列表页展示的一句话摘要"
            />
          </el-form-item>
        </el-form>
      </section>

      <!-- 右侧说明栏 -->
      <aside class="edit-side">
        <section class="side-card">
          <h3>编辑须知</h3>
          <ul>
            <li>标题与栏目为必填项，正文不能为空。</li>
            <li>富文本内容以 HTML 形式保存，提交前请确认样式。</li>
            <li>示例仅在浏览器内保存，刷新后恢复初始内容。</li>
          </ul>
        </section>

        <section class="side-card side-card--tips">
          <h3>接入建议</h3>
          <p>把提交函数换成 <code>createArticleApi</code> / <code>updateArticleApi</code>，并在 API 层校验富文本长度与图片地址即可。</p>
        </section>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { message, validateForm } from '@ycwlsoft/admin-core'
// 组件库当前以 Editor 名称导出富文本组件，改为显式导入避免 resolver 解析成不存在的 XEditor
import { Editor } from '@ycwlsoft/admin-core'
import type { ArticleFormModel } from './index.d'

defineOptions({ name: 'ExampleEdit' })

const formRef = ref<FormInstance>()
const saving = ref(false)

const categoryOptions = ['产品动态', '使用教程', '团队公告', '行业观察']
const tagOptions = ['新功能', '权限', '表格', 'AI', '移动端', '接入指南']

/** 表单默认值，重置时复用 */
const createDefaultForm = (): ArticleFormModel => ({
  title: '后台骨架接入说明',
  category: '使用教程',
  author: '演示管理员',
  publishTime: '2026-12-05 10:00:00',
  tags: ['接入指南'],
  status: 'draft',
  pinned: false,
  summary: '从空白示意项目出发，替换 mock 接口并补充业务页面。',
  content: '<p>这是一个<strong>富文本编辑器</strong>示例，内容以 HTML 保存。</p><p>接入后端时，请在提交前校验正文长度与图片地址。</p>',
})

const form = reactive<ArticleFormModel>(createDefaultForm())

/** 统计正文字数（去掉 HTML 标签） */
const wordCount = computed(() => form.content.replace(/<[^>]+>/g, '').replace(/\s/g, '').length)

const rules: FormRules<ArticleFormModel> = {
  title: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
  category: [{ required: true, message: '请选择所属栏目', trigger: 'change' }],
  content: [
    {
      validator: (_rule, _value, callback) => {
        if (wordCount.value === 0) {
          callback(new Error('正文内容不能为空'))
          return
        }
        callback()
      },
      trigger: 'change',
    },
  ],
}

/** 重置为初始内容并清理校验状态 */
function handleReset() {
  Object.assign(form, createDefaultForm())
  formRef.value?.clearValidate()
  message.info('已恢复初始内容')
}

/** 提交：本地模拟保存，真实项目替换为 API 调用 */
async function handleSubmit() {
  if (saving.value) return
  const valid = await validateForm(formRef)
  if (!valid) return

  saving.value = true
  try {
    await new Promise<void>((resolve) => setTimeout(resolve, 500))
    form.status = 'published'
    message.success('保存成功（本地模拟）')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped lang="scss">
.page-shell {
  padding: 12px clamp(8px, 1.2vw, 16px) 24px;
}

.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.page-head__actions {
  display: flex;
  gap: 9px;
}

.page-eyebrow {
  margin: 0 0 5px;
  color: #94a29a;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.page-head h1 {
  margin: 0 0 5px;
  color: #263a32;
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.page-desc {
  margin: 0;
  color: #8d9a93;
  font-size: 11px;
}

.edit-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  align-items: start;
  gap: 12px;
}

.edit-card,
.side-card {
  border: 1px solid #e6ebe7;
  border-radius: 13px;
  background: #fff;
  box-shadow: 0 4px 16px rgba(37, 63, 48, 0.03);
}

.edit-card {
  padding: 20px 22px 8px;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin: 4px 0 12px;
  padding-top: 14px;
  border-top: 1px solid #f0f3f0;

  &:first-child {
    margin-top: 0;
    padding-top: 0;
    border-top: 0;
  }

  h2 {
    margin: 0;
    color: #2b3d35;
    font-size: 13px;
    font-weight: 680;
  }

  span {
    color: #9ca8a0;
    font-size: 10px;
  }
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}

.editor-form-item {
  margin-bottom: 12px;
}

.editor-shell {
  width: 100%;
  height: 320px;
  overflow: hidden;
  border: 1px solid #e2e8e4;
  border-radius: 8px;
  background: #fff;
}

.edit-side {
  display: grid;
  gap: 12px;
}

.side-card {
  padding: 16px 18px;

  h3 {
    margin: 0 0 10px;
    color: #2b3d35;
    font-size: 12px;
    font-weight: 680;
  }

  ul {
    margin: 0;
    padding-left: 16px;
    color: #8b9a92;
    font-size: 11px;
    line-height: 1.9;
  }

  p {
    margin: 0;
    color: #8b9a92;
    font-size: 11px;
    line-height: 1.9;
  }

  code {
    padding: 1px 4px;
    border-radius: 4px;
    background: #f1f5f2;
    color: #3f7d68;
    font-size: 10px;
  }
}

.side-card--tips {
  background: #f8fbf9;
}

@media (max-width: 1080px) {
  .edit-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .edit-side {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .page-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .form-grid,
  .edit-side {
    grid-template-columns: minmax(0, 1fr);
  }

  .edit-card {
    padding: 16px 16px 4px;
  }

  .editor-shell {
    height: 280px;
  }
}
</style>
