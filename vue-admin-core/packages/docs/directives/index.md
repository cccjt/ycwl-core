# 指令

通过 @ycwlsoft/admin-core/directives 的 installDirective(app, authContext) 注册，authContext 提供 getPermissions/getRoleKey。

| 名称        | 当前行为                                             |
| ----------- | ---------------------------------------------------- |
| v-auth      | 权限字符串或数组，数组任一满足；挂载时移除无权限元素 |
| v-role      | 角色字符串或数组；挂载时判断                         |
| v-copy      | 复制绑定文本                                         |
| v-debounce  | keyup 后固定 1000ms 调用绑定函数，不支持 :300 配置   |
| v-longpress | 长按固定 2000ms，不支持自定义延迟参数                |

没有 v-hasAuth 注册名。权限指令不是响应式服务端授权方案；身份变化后的页面更新与后端权限校验必须由应用处理。旧防抖/长按实现尚未统一生命周期治理，新能力不得按文档猜参数。

## v-auth / v-role

真实注册名是 v-auth 和 v-role。

```vue
<template>
  <button v-auth="'actual-backend-permission'">操作</button>
</template>
```

权限标识必须来自实际后端。先 installDirective(app, authContext)，getPermissions/getRoleKey 动态读取项目状态。当前指令挂载时判断并移除元素，不提供自动恢复已移除元素的能力；后端仍须授权。数组条件是任一满足。

## v-copy 复制指令

点击复制文本到剪贴板的指令。

### 基础用法

```vue
<template>
  <button v-copy="'要复制的文本'">点击复制</button>
</template>
```

### 复制动态数据

```vue
<script setup lang="ts">
import { ref } from 'vue'

const text = ref('动态复制的文本')
</script>

<template>
  <button v-copy="text">点击复制</button>
</template>
```

### 复制输入框内容

```vue
<script setup lang="ts">
import { ref } from 'vue'

const inputText = ref('')
</script>

<template>
  <input v-model="inputText" placeholder="输入内容">
  <button v-copy="inputText">复制输入框内容</button>
</template>
```

复制由指令的点击监听器执行；不要另加 click 回调直接宣称复制成功，完成与失败以指令实现为准。

## v-debounce

当前实现监听 keyup，并在最后一次触发后 1000ms 调用绑定函数：

```vue
<template>
  <input v-debounce="handleSearch" />
</template>
```

不支持 v-debounce:300，也不是按钮 click 防重方案。表单提交使用 submitting 状态与后端业务幂等。当前历史实现不具备完善的定时器销毁管理，本次不将它扩展为新搜索方案。

## v-longpress

当前实现支持鼠标/触摸长按，固定 2000ms 后调用绑定函数：

```vue
<template>
  <button v-longpress="handleLongPress">长按</button>
</template>
```

不支持自定义时长参数。历史实现的监听器销毁仍需专项治理，不能从旧说明推断它具备完整生命周期保障。
