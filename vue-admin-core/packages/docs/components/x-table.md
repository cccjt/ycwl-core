# XTable

包装 VxeGrid，统一分页协议与插槽。业务请求、写操作和权限由消费项目负责。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { XTable } from '@ycwlsoft/admin-core'
import type { XTableExpose, XTableOptionsType } from '@ycwlsoft/admin-core'
import type { UserPageParams, UserVO } from '@/api/system/user.types'
import { getUserPageApi } from '@/api/system/user.api'

const tableRef = ref<XTableExpose>()
const options: XTableOptionsType<UserPageParams, UserVO> = {
  getPageApi: getUserPageApi,
  columns: [{ field: 'name', title: '姓名' }],
}

/** 搜索变化从第一页查询。 */
function handleSearch() {
  tableRef.value?.setParams({ searchWord: '示例' })
  return tableRef.value?.reload(true)
}
</script>

<template>
  <XTable ref="tableRef" :options="options" />
</template>
```

上面的业务模块是假定已按共同规范创建的消费项目文件，不是本库接口。

- getPageApi 接收 page/size 与筛选，返回已解包 PageResult，不能返回 Result 外壳或 records。
- setParams 替换全部动态条件；优先级为动态条件、VXE form、options.params、分页。
- reload(true) 重置页；reload() 保留当前页；返回 VXE 查询 Promise。
- expose 只有 Ref、reload、getSearchData、setParams。没有自动 CRUD。
- action_options 插槽自动生成右侧操作列；其他插槽可按 field 匹配。
- options.proxyConfig 不开放协议定制，统一 list/total/msg。传入 columns 不被修改。
