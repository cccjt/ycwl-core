# XContainer 容器

用于统一后台内容区域的背景、边框和间距。以下属性与插槽以 XContainer.vue 为准。

## 基础用法

<ClientOnly>
  <XContainer>
    <p>内容区域</p>
  </XContainer>
</ClientOnly>

```vue
<template>
  <XContainer>
    <p>内容区域</p>
  </XContainer>
</template>
```

## 返回标题与右侧操作

只有传入 back 监听器时才渲染默认页头；单独传 title 不显示页头。使用宿主项目的唯一路由实例：

```vue
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { XContainer, XButton } from '@ycwlsoft/admin-core'

const router = useRouter()

// 返回上一页；Nuxt 项目使用其内置路由入口。
const handleBack = () => router.back()
</script>

<template>
  <XContainer title="详情" @back="handleBack">
    <template #right>
      <XButton @click="handleBack">返回列表</XButton>
    </template>
    <p>详情内容</p>
  </XContainer>
</template>
```

## 属性与插槽

| 属性 | 类型 / 默认值 | 当前作用 |
| --- | --- | --- |
| title | string / 未设置 | 默认返回页头的内容 |
| noPadding | boolean / false | 去掉左右和底部 padding 及边框；顶部仍由页头逻辑设置 |
| noMargin | boolean / false | 应用 -20px 外边距 |
| full | boolean / false | 高度设为 calc(100vh - 60px) |

| 插槽 | 作用 |
| --- | --- |
| default | 主内容 |
| header | 替换整个页头 |
| right | 默认返回页头右侧操作，需同时传 back 监听器 |

自定义页头使用 header 插槽。组件没有 padding、border、shadow 属性或 title 插槽；不要复制旧示例中的这些参数。
