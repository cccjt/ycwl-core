<script setup lang="ts">
import { ref, createApp } from 'vue'
import { XTable } from '@ycwlsoft/admin-core'
import XTablePlugin from '@ycwlsoft/admin-core/components/x-table'
import { createAdminHttp, assertPageResult } from '@ycwlsoft/admin-core/utils'
import type { PageQuery, PageResult } from '@ycwlsoft/admin-core/utils'
import type { XTableExpose, XTableOptionsType } from '@ycwlsoft/admin-core'

/** 消费方使用普通 interface，不应被迫声明任意字符串索引。 */
interface UserPageParams extends PageQuery {
  status?: 'enabled' | 'disabled'
}
interface UserVO {
  id: string
  name: string
}

const http = createAdminHttp()
const tableRef = ref<XTableExpose>()

/** 用公开包入口验证 API 到泛型表格的类型链路。 */
async function getUserPageApi(params: UserPageParams): Promise<PageResult<UserVO>> {
  return assertPageResult(await http.request<PageResult<UserVO>>({ url: '/type-fixture', params }))
}

const options: XTableOptionsType<UserPageParams, UserVO> = {
  getPageApi: getUserPageApi,
  columns: [{ field: 'name', title: '姓名' }],
}

// 仅做类型验证，不执行浏览器挂载。
createApp({}).use(XTablePlugin)
XTablePlugin.install(createApp({}))
</script>

<template>
  <XTable ref="tableRef" :options="options" />
</template>
