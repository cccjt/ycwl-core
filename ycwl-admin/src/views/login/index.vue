<template>
  <div class="login-page">
    <!-- 背景装饰光斑，仅用于视觉层次 -->
    <span class="login-orbit login-orbit--one" aria-hidden="true"></span>
    <span class="login-orbit login-orbit--two" aria-hidden="true"></span>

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
.login-page {
  position: relative;
  display: flex;
  min-height: 100dvh;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  overflow-x: hidden;
  overflow-y: auto;
  background:
    radial-gradient(circle at 18% 20%, rgba(120, 190, 155, 0.22), transparent 42%),
    linear-gradient(135deg, #10352f 0%, #1d5348 48%, #2f7563 100%);
}

.login-orbit {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 50%;
  pointer-events: none;

  &--one {
    top: -180px;
    right: -120px;
    width: 520px;
    height: 520px;
  }

  &--two {
    bottom: -220px;
    left: -140px;
    width: 460px;
    height: 460px;
    border-color: rgba(255, 255, 255, 0.08);
  }
}

.login-card {
  position: relative;
  z-index: 1;
  width: min(100%, 430px);
  padding: 34px 34px 22px;
  border: 1px solid rgba(255, 255, 255, 0.65);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.97);
  box-shadow:
    0 28px 70px rgba(5, 26, 22, 0.35),
    0 0 0 1px rgba(255, 255, 255, 0.16) inset;
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 26px;

  h1 {
    margin: 0 0 4px;
    color: #183a32;
    font-size: 23px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  p {
    margin: 0;
    color: #8b9a93;
    font-size: 12px;
  }
}

.login-logo {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  border-radius: 13px;
  background: linear-gradient(145deg, #2b7f68, #184a3e);
  color: #f2e3ac;
  font-family: Georgia, serif;
  font-size: 24px;
  font-weight: 700;
  box-shadow: 0 8px 18px rgba(24, 74, 62, 0.28);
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
  color: #b3beb7;
  font-size: 10px;
  text-align: center;
}

@media (max-width: 480px) {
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
