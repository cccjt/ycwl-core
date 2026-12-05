# XIcon 图标

图标组件，基于 Iconify 提供。

## 基础预览

<ClientOnly>
  <div style="display: flex; gap: 16px; margin: 16px 0;">
    <XIcon name="ep:user" :size="24" />
    <XIcon name="ep:setting" :size="24" />
    <XIcon name="ep:search" :size="24" />
  </div>
</ClientOnly>

## 基础用法

```vue
<template>
  <div class="icon-demo">
    <XIcon name="ep:home" />
    <XIcon name="ep:user" />
    <XIcon name="ep:setting" />
    <XIcon name="ep:search" />
    <XIcon name="ep:edit" />
    <XIcon name="ep:delete" />
  </div>
</template>

<style scoped>
.icon-demo {
  display: flex;
  gap: 16px;
}
</style>
```

## 自定义样式

```vue
<template>
  <div class="icon-demo">
    <XIcon name="ep:home" :size="16" color="#409eff" />
    <XIcon name="ep:user" :size="24" color="#67c23a" />
    <XIcon name="ep:setting" :size="32" color="#e6a23c" />
    <XIcon name="ep:search" :size="40" color="#f56c6c" />
    <XIcon name="ep:edit" :size="48" color="#909399" />
  </div>
</template>

<style scoped>
.icon-demo {
  display: flex;
  gap: 16px;
  align-items: center;
}
</style>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| name | 图标名称 | `string` | - |
| size | 图标大小 | `number \| string` | `16` |
| color | 图标颜色 | `string` | `currentColor` |
| button | 是否可点击 | `boolean` | `false` |

## 图标格式

Admin Core 支持多种图标格式：

### Iconify 图标
```vue
<XIcon name="ep:home" />
<XIcon name="mdi:account" />
```

### 本地 SVG 图标
```vue
<XIcon name="svg:home" />
<XIcon name="i-svg:home" />
```

### IconFont 图标
```vue
<XIcon name="iconfont:home" />
```

## 图标集合

Iconify 图标使用对应集合前缀，例如 `ep:`；本地 SVG 类和 iconfont symbol 需由宿主项目提供。

常用图标：

```vue
<template>
  <div class="icon-grid">
    <div v-for="icon in commonIcons" :key="icon" class="icon-item">
      <XIcon :name="icon" :size="24" />
      <span>{{ icon.replace('ep:', '') }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const commonIcons = [
  'ep:home',
  'ep:user',
  'ep:setting',
  'ep:search',
  'ep:edit',
  'ep:delete',
  'ep:plus',
  'ep:download',
  'ep:upload',
  'ep:refresh',
  'ep:close',
  'ep:check',
  'ep:star',
  'ep:star-filled',
]
</script>

<style scoped>
.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 16px;
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

.icon-item span {
  font-size: 12px;
  color: #606266;
}
</style>
```
