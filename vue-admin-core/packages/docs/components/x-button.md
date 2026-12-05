# XButton 按钮

按钮组件，提供多种样式和交互方式。

## 基础预览

<ClientOnly>
  <div style="display: flex; flex-wrap: wrap; gap: 12px; margin: 16px 0;">
    <XButton>默认按钮</XButton>
    <XButton type="primary">主要按钮</XButton>
    <XButton type="success">成功按钮</XButton>
    <XIconButton name="ep:plus" type="primary" />
    <XTextButton href="#基础用法">查看用法</XTextButton>
  </div>
</ClientOnly>

XIconButton 用 name 指定图标，size 为像素数值或字符串（默认 18），点击回调不传递事件参数。XTextButton 是链接包装，需提供 href 或 click 回调；其类型和行为不能与 XButton 混用。

## 基础用法

```vue
<template>
  <div class="button-demo">
    <XButton>默认按钮</XButton>
    <XButton type="primary">主要按钮</XButton>
    <XButton type="success">成功按钮</XButton>
    <XButton type="warning">警告按钮</XButton>
    <XButton type="danger">危险按钮</XButton>
  </div>
</template>

<style scoped>
.button-demo {
  display: flex;
  gap: 12px;
}
</style>
```

## 图标按钮

```vue
<template>
  <div class="button-demo">
    <XIconButton name="ep:plus" />
    <XIconButton name="ep:edit" type="primary" />
    <XIconButton name="ep:delete" type="danger" />
    <XIconButton name="ep:search" type="success" />
    <XIconButton name="ep:download" type="warning" />
  </div>
</template>

<style scoped>
.button-demo {
  display: flex;
  gap: 12px;
}
</style>
```

## 文本按钮

```vue
<template>
  <div class="button-demo">
    <XTextButton href="#props">文本按钮</XTextButton>
    <XTextButton href="#props" type="primary">主要文本按钮</XTextButton>
    <XTextButton href="#props" type="danger">危险文本按钮</XTextButton>
    <XTextButton href="#props" type="warning">警告文本按钮</XTextButton>
  </div>
</template>

<style scoped>
.button-demo {
  display: flex;
  gap: 12px;
}
</style>
```

## 不同尺寸

```vue
<template>
  <div class="button-demo">
    <XButton size="large">大号按钮</XButton>
    <XButton size="default">默认按钮</XButton>
    <XButton size="small">小号按钮</XButton>
  </div>
</template>

<style scoped>
.button-demo {
  display: flex;
  gap: 12px;
  align-items: center;
}
</style>
```

## 加载状态

```vue
<template>
  <div class="button-demo">
    <XButton type="primary" :loading="loading" @click="handleClick">
      点击加载
    </XButton>
    <XButton type="success" loading>默认加载中</XButton>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const loading = ref(false)

// 演示异步任务期间的加载状态。
const handleClick = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 2000)
}
</script>

<style scoped>
.button-demo {
  display: flex;
  gap: 12px;
}
</style>
```

## 禁用状态

```vue
<template>
  <div class="button-demo">
    <XButton type="primary" disabled>禁用按钮</XButton>
    <XButton type="success" disabled>禁用按钮</XButton>
    <XButton type="danger" disabled>禁用按钮</XButton>
  </div>
</template>

<style scoped>
.button-demo {
  display: flex;
  gap: 12px;
}
</style>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| type | 按钮类型 | `'primary' \| 'success' \| 'warning' \| 'danger' \| 'info'` | - |
| size | 按钮尺寸 | `'large' \| 'default' \| 'small'` | - |
| disabled | 是否禁用 | `boolean` | `false` |
| loading | 是否加载中 | `boolean` | `false` |
| preIcon / postIcon | 前置 / 后置图标名 | `string` | 空字符串 |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| click | 点击事件 | `(e: MouseEvent) => void` |
