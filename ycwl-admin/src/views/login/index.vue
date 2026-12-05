<template>
  <div class="login-page">
    <!-- 背景装饰：柔光、细网格与描边圆环，保持单列居中构图 -->
    <span class="login-glow login-glow--mint" aria-hidden="true"></span>
    <span class="login-glow login-glow--sand" aria-hidden="true"></span>
    <span class="login-ring login-ring--outer" aria-hidden="true"></span>
    <span class="login-ring login-ring--inner" aria-hidden="true"></span>
    <span class="login-watermark" aria-hidden="true">YC</span>

    <main class="login-card">
      <!-- 品牌区 -->
      <header class="login-brand">
        <div class="login-logo">Y</div>
        <div>
          <h1>YCWL Admin</h1>
          <p>云创未来 · 后台管理示意项目</p>
        </div>
      </header>

      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" size="large" @keyup.enter="handleSubmit">
        <el-form-item label="登录账号" prop="username">
          <el-input v-model.trim="form.username" placeholder="请输入登录账号" clearable autocomplete="username">
            <template #prefix>
              <XIcon name="ep:user" size="16" class="login-input-icon" />
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="登录密码" prop="password">
          <el-input v-model.trim="form.password" type="password" placeholder="请输入登录密码" show-password autocomplete="current-password">
            <template #prefix>
              <XIcon name="ep:lock" size="16" class="login-input-icon" />
            </template>
          </el-input>
        </el-form-item>

        <div class="login-options">
          <el-checkbox v-model="form.rememberMe">记住账号</el-checkbox>
          <span class="login-help">忘记密码请联系系统管理员</span>
        </div>

        <XButton class="login-submit" type="primary" size="large" :loading="loading" title="登 录" @click="handleSubmit" />
      </el-form>

      <!-- 演示账号：点击直接填充，便于快速体验不同权限 -->
      <section class="login-demo">
        <div class="login-demo__title">
          <span>演示账号</span>
          <span class="login-demo__tag">本地 mock</span>
        </div>
        <button
          v-for="account in demoAccountTips"
          :key="account.username"
          type="button"
          class="login-demo__item"
          @click="fillAccount(account.username, account.password)"
        >
          <span class="login-demo__account">{{ account.username }}</span>
          <span class="login-demo__role">{{ account.role }}</span>
          <span class="login-demo__password">{{ account.password }}</span>
        </button>
      </section>
      <footer class="login-footer">Vue 3 · Vite · Element Plus · @ycwlsoft/admin-core 3.0.1</footer>
    </main>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { message, validateForm } from '@ycwlsoft/admin-core'
import { useUserStore } from '@/store/modules/user'
import { demoAccountTips } from '@/mocks/account.mock'
import { router } from '@/router'
import type { LoginFormModel } from './index.d'

defineOptions({ name: 'LoginPage' })

/** 记住账号使用的本地存储键，不保存密码 */
const REMEMBER_KEY = 'ycwl-admin:last-username'

const userStore = useUserStore()
const route = useRoute()
const formRef = ref<FormInstance>()
const loading = ref(false)
const redirect = computed(() => {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') && target !== '/login' ? target : '/'
})

const form = reactive<LoginFormModel>({
  username: 'admin',
  password: 'demo123',
  rememberMe: true,
})

const rules: FormRules<LoginFormModel> = {
  username: [{ required: true, message: '请输入登录账号', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入登录密码', trigger: 'blur' },
    { min: 6, message: '密码长度不少于 6 位', trigger: 'blur' },
  ],
}

/** 点击演示账号填充表单 */
function fillAccount(username: string, password: string) {
  form.username = username
  form.password = password
}

/** 提交登录：校验通过后写入 token、加载用户信息，再按回跳地址进入系统 */
async function handleSubmit() {
  if (loading.value) return
  const valid = await validateForm(formRef)
  if (!valid) return

  loading.value = true
  try {
    await userStore.login({ username: form.username, password: form.password })
    if (form.rememberMe) {
      localStorage.setItem(REMEMBER_KEY, form.username)
    } else {
      localStorage.removeItem(REMEMBER_KEY)
    }
    await router.replace(redirect.value)
  } catch (error) {
    message.error(error instanceof Error ? error.message : '登录失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  const remembered = localStorage.getItem(REMEMBER_KEY)
  if (remembered) {
    form.username = remembered
    form.password = ''
  }
})
</script>

<style scoped lang="scss">
/* 单列居中：浅色网格背景 + 白色登录卡片 */
.login-page {
  position: relative;
  display: flex;
  min-height: 100dvh;
  align-items: center;
  justify-content: center;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 40px 20px;
  background-color: #f3f8f5;
  background-image:
    radial-gradient(760px 520px at 6% 2%, rgba(104, 181, 148, 0.34), transparent 62%),
    radial-gradient(680px 520px at 96% 8%, rgba(204, 185, 130, 0.2), transparent 60%),
    radial-gradient(820px 640px at 88% 98%, rgba(88, 154, 143, 0.24), transparent 62%),
    radial-gradient(560px 420px at 20% 100%, rgba(196, 217, 205, 0.55), transparent 66%),
    linear-gradient(155deg, #fbfdfb 0%, #edf5f0 48%, #e2eee7 100%);
}

/* 细网格：中心清晰，四周淡出 */
.login-page::before {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(36, 117, 101, 0.055) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(36, 117, 101, 0.055) 1px, transparent 1px);
  background-size: 46px 46px;
  content: '';
  pointer-events: none;
  mask-image: radial-gradient(circle at 50% 46%, #000 0%, transparent 72%);
  -webkit-mask-image: radial-gradient(circle at 50% 46%, #000 0%, transparent 72%);
}

/* 顶部高光，避免大面积背景显得平 */
.login-page::after {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.95), transparent);
  content: '';
  pointer-events: none;
}

.login-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(72px);
  opacity: 0.85;
  pointer-events: none;

  &--mint {
    top: -160px;
    left: -120px;
    width: 460px;
    height: 460px;
    background: rgba(95, 176, 141, 0.4);
  }

  &--sand {
    right: -140px;
    bottom: -130px;
    width: 420px;
    height: 420px;
    background: rgba(212, 189, 130, 0.3);
  }
}

.login-ring {
  position: absolute;
  top: 50%;
  border: 1px solid rgba(36, 117, 101, 0.14);
  border-radius: 50%;
  pointer-events: none;
  transform: translateY(-50%);

  &--outer {
    right: -250px;
    width: 720px;
    height: 720px;
  }

  &--inner {
    right: -120px;
    width: 470px;
    height: 470px;
    border-color: rgba(36, 117, 101, 0.08);
  }
}

/* 右下巨型水印，填充留白但不抢视线 */
.login-watermark {
  position: absolute;
  right: 18px;
  bottom: -46px;
  color: rgba(31, 92, 76, 0.05);
  font-family: Georgia, serif;
  font-size: clamp(180px, 22vw, 300px);
  font-weight: 700;
  letter-spacing: -0.08em;
  line-height: 0.8;
  pointer-events: none;
  user-select: none;
}

.login-card {
  position: relative;
  z-index: 1;
  width: min(100%, 430px);
  padding: 34px 34px 22px;
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 18px;
  background: #fff;
  box-shadow:
    0 30px 70px rgba(20, 60, 48, 0.14),
    0 3px 12px rgba(20, 60, 48, 0.05);
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 26px;

  h1 {
    margin: 0 0 4px;
    color: #183a32;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  p {
    margin: 0;
    color: #8b9a93;
    font-size: 11px;
  }
}

.login-logo {
  display: grid;
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  place-items: center;
  border-radius: 12px;
  background: linear-gradient(145deg, #2b7f68, #184a3e);
  color: #f2e3ac;
  font-family: Georgia, serif;
  font-size: 23px;
  font-weight: 700;
  box-shadow: 0 8px 18px rgba(24, 74, 62, 0.24);
}

.login-input-icon {
  color: #a5b3ac;
}

.login-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: -4px 0 20px;
  font-size: 12px;
}

.login-help {
  color: #9aa69f;
}

.login-submit {
  width: 100%;
  height: 46px;
  border-radius: 9px;
}

.login-demo {
  margin-top: 26px;
  padding: 14px 14px 8px;
  border: 1px dashed #dbe5df;
  border-radius: 11px;
  background: #f8faf8;
}

.login-demo__title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  color: #6d7f76;
  font-size: 11px;
  font-weight: 600;
}

.login-demo__tag {
  padding: 2px 7px;
  border-radius: 99px;
  background: #e8f1ec;
  color: #4c8068;
  font-size: 10px;
  font-weight: 500;
}

.login-demo__item {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 8px;
  padding: 7px 6px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  text-align: left;
  transition: background-color 0.16s ease;

  &:hover {
    background: #eef4f0;
  }
}

.login-demo__account {
  min-width: 64px;
  color: #2c4a3f;
  font-family: 'Bahnschrift', 'Aptos Display', sans-serif;
  font-size: 12px;
  font-weight: 650;
}

.login-demo__role {
  flex: 1;
  color: #89978f;
  font-size: 11px;
}

.login-demo__password {
  color: #a4b0a9;
  font-size: 10px;
  letter-spacing: 0.04em;
}

.login-footer {
  margin-top: 16px;
  color: #a9b5ad;
  font-size: 10px;
  text-align: center;
}

@media (max-width: 1280px) {
  .login-ring {
    display: none;
  }
}

@media (max-width: 720px) {
  .login-page::before {
    background-size: 36px 36px;
  }

  .login-watermark {
    display: none;
  }

  .login-glow {
    filter: blur(56px);

    &--mint {
      top: -120px;
      left: -140px;
      width: 320px;
      height: 320px;
    }

    &--sand {
      right: -150px;
      bottom: -110px;
      width: 300px;
      height: 300px;
    }
  }
}

@media (max-width: 480px) {
  .login-page {
    padding: 24px 14px;
  }

  .login-card {
    padding: 26px 20px 18px;
  }

  .login-brand h1 {
    font-size: 20px;
  }

  .login-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
}
</style>
