<template>
  <div class="home-page">
    <!-- 页头：问候语与当前身份 -->
    <header class="home-head">
      <div>
        <p class="home-eyebrow">YCWL / WORKBENCH</p>
        <h1>工作台</h1>
        <p class="home-subtitle">这是一个空白示意项目，只保留可复用的框架能力，业务页面从这里开始生长。</p>
      </div>
      <div class="home-head__meta">
        <span class="home-date">{{ todayLabel }}</span>
        <span class="home-role">{{ userStore.getUser.role?.title || '未分配角色' }}</span>
      </div>
    </header>

    <!-- 欢迎横幅 -->
    <section class="home-banner">
      <div class="home-banner__copy">
        <p class="home-banner__kicker">GET STARTED</p>
        <h2>你好，{{ userStore.getUser.realName || '管理员' }}</h2>
        <p>当前菜单与按钮权限均由登录身份动态生成，可直接替换 mock 接口接入真实后端。</p>
        <div class="home-banner__actions">
          <XButton type="primary" title="查看用户管理" @click="go('SystemUserList')" />
          <XButton v-auth="'/admin/role/page'" title="查看角色管理" @click="go('SystemRoleList')" />
        </div>
      </div>
      <div class="home-banner__mark" aria-hidden="true">
        <span>VUE 3</span>
        <strong>YC</strong>
        <span>ADMIN-CORE</span>
      </div>
    </section>

    <!-- 指标卡片：仅示意布局密度，数值为静态占位 -->
    <section class="home-metrics">
      <article v-for="metric in metrics" :key="metric.label" class="home-metric">
        <div class="home-metric__top">
          <span class="home-metric__icon">
            <XIcon :name="metric.icon" size="17" />
          </span>
          <span class="home-metric__label">{{ metric.label }}</span>
        </div>
        <strong class="home-metric__value">{{ metric.value }}</strong>
        <p class="home-metric__foot">
          <span>{{ metric.trend }}</span>
          {{ metric.note }}
        </p>
      </article>
    </section>

    <div class="home-grid">
      <!-- 快捷入口 -->
      <section class="home-panel">
        <div class="home-panel__head">
          <h3>快捷入口</h3>
          <span>按角色过滤后的可用菜单</span>
        </div>
        <div class="home-links">
          <button v-for="entry in visibleQuickEntries" :key="entry.name" type="button" class="home-link" @click="go(entry.name)">
            <span class="home-link__icon"><XIcon :name="entry.icon" size="18" /></span>
            <span class="home-link__text">
              <strong>{{ entry.label }}</strong>
              <small>{{ entry.description }}</small>
            </span>
            <XIcon name="ep:arrow-right" size="14" class="home-link__arrow" />
          </button>
        </div>
      </section>

      <!-- 接入指引：新项目四步 -->
      <section class="home-panel">
        <div class="home-panel__head">
          <h3>接入指引</h3>
          <span>从示意项目到真实业务</span>
        </div>
        <ol class="home-steps">
          <li v-for="(step, index) in steps" :key="step.title">
            <span class="home-steps__index">{{ String(index + 1).padStart(2, '0') }}</span>
            <div>
              <strong>{{ step.title }}</strong>
              <p>{{ step.description }}</p>
            </div>
          </li>
        </ol>
      </section>
    </div>

    <!-- 当前权限点：用于确认 v-auth 与菜单过滤的数据来源 -->
    <section class="home-panel home-permissions">
      <div class="home-panel__head">
        <h3>当前权限点</h3>
        <span>由登录接口返回的 permissions 决定</span>
      </div>
      <div class="home-permissions__list">
        <el-tag v-for="permission in permissions" :key="permission" type="info" effect="plain" size="small">
          {{ permission }}
        </el-tag>
        <span v-if="permissions.length === 0" class="home-permissions__empty">当前身份没有声明权限点</span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { hasAuth } from '@ycwlsoft/admin-core'
import { useUserStore } from '@/store/modules/user'
import { router } from '@/router'
import type { QuickEntry, WorkbenchMetric, WorkbenchStep } from './index.d'

defineOptions({ name: 'Home' })

const userStore = useUserStore()

/** 今日日期，使用中文长格式 */
const todayLabel = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long' }).format(new Date())

const permissions = computed(() => userStore.permissions.slice(0, 8))

const metrics: WorkbenchMetric[] = [
  { label: '今日访问', value: '2,480', trend: '+8.2%', note: '较昨日', icon: 'ep:data-line' },
  { label: '活跃用户', value: '1,286', trend: '+4.6%', note: '较上周', icon: 'ep:user' },
  { label: '待办事项', value: '18', trend: '3 项', note: '需要关注', icon: 'ep:bell' },
  { label: '接口成功率', value: '99.2%', trend: '+0.4%', note: '近 24 小时', icon: 'ep:connection' },
]

const quickEntries: QuickEntry[] = [
  { name: 'ExampleChart', label: '图表页', description: '折线、柱状与环形图接入示例', icon: 'ep:trend-charts' },
  { name: 'ExampleTable', label: '表格示例', description: '多选、排序与批量删除', icon: 'ep:grid' },
  { name: 'ExampleEdit', label: '编辑示例', description: '表单校验与富文本编辑器', icon: 'ep:edit-pen' },
  { name: 'ExampleAiChat', label: 'AI 对话', description: '对话气泡、Markdown 与打字状态', icon: 'ep:chat-dot-round' },
  { name: 'SystemUserList', label: '用户管理', description: '表格、分页、弹窗与权限按钮示例', icon: 'ep:user', auth: '/admin/user/page' },
  { name: 'SystemRoleList', label: '角色管理', description: '角色维护与菜单可见性示例', icon: 'ep:key', auth: '/admin/role/page' },
]

/** 仅展示当前身份有权访问的快捷入口，避免点击后进入 404 */
const visibleQuickEntries = computed(() => quickEntries.filter((entry) => !entry.auth || hasAuth(entry.auth)))

const steps: WorkbenchStep[] = [
  { title: '替换 mock 接口', description: '在 src/api 下按资源拆分接口文件，改用 src/utils/http.ts 的实例。' },
  { title: '新增业务页面', description: '页面与同名 .d.ts 放在 src/views，路由模块放在 src/router/modules。' },
  { title: '声明权限点', description: '路由 meta.auth / meta.role 控制菜单，页面内用 v-auth 控制按钮。' },
  { title: '统一协议', description: '接口沿用 code/msg/data，分页沿用 page/size 与 list/total/page/pageSize。' },
]

/** 按路由 name 跳转，避免在页面内散落 URL 字符串 */
function go(name: string) {
  void router.push({ name })
}
</script>

<style scoped lang="scss">
.home-page {
  display: grid;
  gap: 12px;
  padding: 12px clamp(8px, 1.2vw, 16px) 24px;
  color: #24382f;
}

.home-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;

  h1 {
    margin: 0 0 6px;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.03em;
  }
}

.home-eyebrow {
  margin: 0 0 6px;
  color: #93a29a;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.home-subtitle {
  margin: 0;
  color: #8b9a92;
  font-size: 12px;
}

.home-head__meta {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
  color: #8b9a92;
  font-size: 11px;
}

.home-date {
  padding: 6px 10px;
  border: 1px solid #e5ebe7;
  border-radius: 8px;
  background: #fff;
}

.home-role {
  padding: 6px 10px;
  border-radius: 8px;
  background: #e9f2ee;
  color: #3f7d68;
  font-weight: 600;
}

.home-banner {
  position: relative;
  display: flex;
  min-height: 172px;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  overflow: hidden;
  padding: 26px clamp(20px, 3vw, 40px);
  border-radius: 16px;
  background:
    radial-gradient(circle at 84% 34%, rgba(164, 205, 173, 0.24), transparent 32%),
    linear-gradient(110deg, #163c33 0%, #22574a 60%, #357460 100%);
  color: #f3f6ee;
  box-shadow: 0 14px 34px rgba(31, 72, 59, 0.16);
}

.home-banner__kicker {
  margin: 0 0 9px;
  color: #bdd5c5;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.home-banner__copy {
  position: relative;
  z-index: 1;

  h2 {
    margin: 0 0 7px;
    font-size: clamp(20px, 2.4vw, 28px);
    font-weight: 600;
  }

  p {
    max-width: 520px;
    margin: 0;
    color: #c3d5c9;
    font-size: 12px;
    line-height: 1.8;
  }
}

.home-banner__actions {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}

.home-banner__mark {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: rgba(243, 246, 238, 0.32);
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.22em;

  strong {
    color: rgba(243, 246, 238, 0.14);
    font-family: Georgia, serif;
    font-size: 88px;
    font-weight: 700;
    letter-spacing: -0.08em;
    line-height: 1;
  }
}

.home-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.home-metric {
  padding: 16px 17px;
  border: 1px solid #e6ebe7;
  border-radius: 13px;
  background: #fff;
  box-shadow: 0 4px 16px rgba(37, 63, 48, 0.03);

  &__top {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__icon {
    display: grid;
    width: 30px;
    height: 30px;
    place-items: center;
    border-radius: 9px;
    background: #edf4ef;
    color: #4b8067;
  }

  &__label {
    color: #7e8d84;
    font-size: 11px;
  }

  &__value {
    display: block;
    margin: 12px 0 7px;
    font-family: 'Bahnschrift', 'Aptos Display', sans-serif;
    font-size: 24px;
    font-weight: 650;
    letter-spacing: -0.03em;
  }

  &__foot {
    margin: 0;
    color: #9aa79f;
    font-size: 10px;

    span {
      margin-right: 5px;
      color: #4b8f6b;
      font-weight: 700;
    }
  }
}

.home-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 12px;
}

.home-panel {
  padding: 18px 20px;
  border: 1px solid #e6ebe7;
  border-radius: 13px;
  background: #fff;
  box-shadow: 0 4px 16px rgba(37, 63, 48, 0.03);

  &__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 10px;

    h3 {
      margin: 0;
      font-size: 13px;
      font-weight: 680;
    }

    span {
      color: #a2ada6;
      font-size: 10px;
    }
  }
}

.home-links {
  display: flex;
  flex-direction: column;
}

.home-link {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 11px;
  padding: 11px 8px;
  border: 0;
  border-top: 1px solid #f0f3f0;
  background: transparent;
  cursor: pointer;
  text-align: left;

  &:first-child {
    border-top: 0;
  }

  &:hover .home-link__arrow {
    color: var(--el-color-primary);
    transform: translateX(3px);
  }

  &__icon {
    display: grid;
    width: 34px;
    height: 34px;
    flex: 0 0 34px;
    place-items: center;
    border-radius: 10px;
    background: #f1f6f3;
    color: #4b8067;
  }

  &__text {
    display: flex;
    min-width: 0;
    flex: 1;
    flex-direction: column;
    gap: 3px;

    strong {
      font-size: 12px;
      font-weight: 620;
    }

    small {
      color: #96a29b;
      font-size: 10px;
    }
  }

  &__arrow {
    color: #b9c4bd;
    transition:
      color 0.16s ease,
      transform 0.16s ease;
  }
}

.home-steps {
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    gap: 11px;
    padding: 9px 0;
    border-top: 1px solid #f0f3f0;

    &:first-child {
      border-top: 0;
      padding-top: 2px;
    }
  }

  &__index {
    color: #b4c0b8;
    font-family: Georgia, serif;
    font-size: 11px;
    font-style: italic;
    line-height: 1.7;
  }

  strong {
    display: block;
    margin-bottom: 3px;
    font-size: 11px;
    font-weight: 650;
  }

  p {
    margin: 0;
    color: #94a099;
    font-size: 10px;
    line-height: 1.7;
  }
}

.home-permissions__list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.home-permissions__empty {
  color: #a0aba4;
  font-size: 11px;
}

@media (max-width: 1080px) {
  .home-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .home-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 680px) {
  .home-head {
    flex-direction: column;
  }

  .home-head__meta {
    flex-wrap: wrap;
  }

  .home-banner__mark {
    display: none;
  }

  .home-banner__actions {
    flex-wrap: wrap;
  }
}
</style>
