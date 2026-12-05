# 后台前端开发规范

适用 Vue 3 + TypeScript；后台 UI 沿用 Element Plus、VXE、UnoCSS、Pinia 和 admin-core。Nuxt 使用其文件路由，普通 Vue 使用 Vue Router；这是宿主差异，不允许在同一项目并存两套路由来源。

## 1. 目录与文件命名

新普通 Vue 后台模块使用以下结构。system/user 是命名示例，不是必须新增的业务：

```text
src/
  api/system/user.api.ts
  api/system/user.types.d.ts
  router/modules/system.routes.ts
  types/router.d.ts
  utils/http.ts
  views/system/user/
    index.vue
    index.d.ts
    detail.vue
    detail.d.ts
    edit.vue
    edit.d.ts
    user.constants.ts
    user.schema.ts
    components/
      UserEditModal.vue
      UserEditModal.d.ts
    composables/
      useUserForm.ts
```

| 对象 | 命名规则 | 示例 |
| --- | --- | --- |
| 模块/资源目录 | 小写 kebab-case；资源用单数领域名 | system/user、report/login-log |
| 列表入口 | index.vue + index.d.ts | views/system/user/index.vue |
| 独立详情/编辑页 | detail.vue/detail.d.ts、edit.vue/edit.d.ts | 不用 Info1、newPage、index2 |
| 页面私有组件 | PascalCase，以领域 + 用途命名 | UserEditModal.vue、UserStatusTag.vue |
| 私有组件类型 | 与组件同名 .d.ts | UserEditModal.d.ts |
| API 实现 | 资源.api.ts | user.api.ts |
| API 类型 | 资源.types.d.ts | user.types.d.ts |
| 路由模块 | 模块.routes.ts | system.routes.ts |
| 运行时常量 | 资源.constants.ts | user.constants.ts |
| 表单/列配置 | 资源.schema.ts | user.schema.ts |
| 组合函数 | use + 领域/能力，camelCase 文件名 | useUserForm.ts |
| 应用共享组件 | PascalCase 目录/组件，按项目既有规则 | UserSelect；不能冒用库保留组件名 |
| 库组件 | x-* 目录 + Xxx.vue + index.ts + index.d.ts | x-table/XTable.vue |

每个新路由页面都必须有同名 .d.ts：普通 Vue 的 index.vue 对应 index.d.ts；已有 Nuxt users.vue 对应 users.d.ts。仅含布局且没有页面专用类型时，文件可写中文用途注释及 export {}，不得创造无用类型来凑规范。

API 实现与类型刻意使用不同后缀：不要建 user.api.ts + user.api.d.ts，避免同名模块解析混淆。导入使用 `import type ... from './user.types'`，不要把 .d.ts 当运行时代码导入。

不要为单页面建立 components/index.ts、utils/index.ts 等无用途的转发链。类型能就近放置就不放全局 types；只有确实跨模块共享的类型才进入共享目录。

### Nuxt 既有规则必须保留

ycwl-home-nuxt 继续使用 app/pages/member/admin，现有 users.vue、plugin-report.vue、website/dashboard.vue 等文件和中文业务语义不批量重命名。新页沿用同层文件路由命名，sidecar 与页同名；动态页 [id].vue 对应 [id].d.ts。共享业务组件位于既有 components/admin/<resource>，不要另建一套 src/views。API 放项目现有 app 下统一 API 目录；若尚无则固定 app/api/<module>/<resource>.api.ts，并以 ~/api 引用。

Nuxt 禁止再注册同一页面的 Vue Router 模块；用 definePageMeta 声明项目需要的元信息，参数通过 useRoute 获取。浏览器 API 仅在客户端生命周期或插件使用，不能在 SSR 模块顶层访问 window/localStorage。后端接口仍由 Java 提供，不重新引入 Node/Mongoose 业务服务。

## 2. .d.ts、DTO 与运行时类型

- .d.ts 仅含 interface、type、declare 或 import type/export type；必须是模块（至少 export {}），禁止向全局注入 Recordable、API、Entity 命名空间。
- 页面 .d.ts 只放 UI 状态、Props、Emits、Expose、视图模型，不复制请求/响应 DTO。
- 传输类型只在资源.types.d.ts 定义，与对应后端 Params / VO 一对一。接口包装 ApiResult、PageQuery、PageResult 直接从库导入。
- 运行时枚举、常量数组、校验规则、函数实现在 .ts；禁止把 const 值或函数实现写进 .d.ts。
- interface 用于对象，type 用于联合、映射和别名。公共类型 PascalCase，不加 I 前缀；不使用 Data/Info/Item 等脱离领域的泛称。
- 命名：UserVO、UserPageParams、UserCreateParams、UserUpdateParams、UserFormModel、UserPageState、UserEditModalProps/Emits/Expose。
- 更新请求不能简单 Partial<UserVO>：明确白名单可写字段，禁止提交 id/createTime/审计字段等只读内容。
- 不用 any、双重断言 as unknown as、全局 ts-ignore 隐藏不匹配；未知外部数据用 unknown 后验证。确需第三方类型适配时集中封装并说明。
- Props 使用 withDefaults；Emits 显式事件名和载荷；Expose 仅列实际公开的方法。类型不能声明不存在的 CRUD 方法或事件。
- 跨组件传值不直接修改 props；表单打开时从 DTO 显式创建编辑副本，取消不能改表格行。

示例类型（字段仅为演示，实际以 VO 为准）：

```ts
// api/system/user.types.d.ts
import type { PageQuery } from '@ycwlsoft/admin-core'

export type UserStatus = 'enabled' | 'disabled'

/** 用户展示数据，长 ID 在传输时保持字符串。 */
export interface UserVO {
  id: string
  name: string
  status: UserStatus
  createdAt: string
}

/** 查询条件；分页字段继承公共约定。 */
export interface UserPageParams extends PageQuery {
  status?: UserStatus
}

export interface UserCreateParams {
  name: string
  status: UserStatus
}

export interface UserUpdateParams extends UserCreateParams {
  id: string
}
```

```ts
// views/system/user/index.d.ts
import type { UserStatus } from '@/api/system/user.types'

export interface UserPageState {
  searchWord: string
  status?: UserStatus
  submitting: boolean
}
```

## 3. 路由、菜单与权限

- 普通 Vue 路由集中 src/router/modules/<module>.routes.ts，导出 <module>Routes: RouteRecordRaw[]，由唯一 router 入口注册。
- URL 段用 kebab-case；示例 /system/user、/system/user/:id、/system/user/:id/edit。列表/详情/编辑 route.name 分别 SystemUserList、SystemUserDetail、SystemUserEdit。
- route.name 全项目唯一、稳定、PascalCase；页面 defineOptions({ name: 'SystemUserList' }) 与路由 name 一致，便于 keep-alive、标签页定位。
- 页面懒加载用显式 import 路径，不用后端返回字符串直接拼任意组件路径。
- meta 的 title/icon/auth/role 等必须匹配实际布局类型与权限实现；在 types/router.d.ts 模块增强 RouteMeta，只声明项目实际支持字段。不能凭文档新增布局并不读取的 hidden/keepAlive 字段。
- 菜单从同一路由/菜单配置源生成，不维护第二份独立 URL、标题、权限数组。动态菜单需经过受控组件映射与路径校验。
- 权限字符串以实际后端授权点为准，不从中文按钮名或 URL 猜。v-auth 负责 UI 可见性，后端必须执行权限与数据范围检查。
- 当前库 generateMenus 对 auth 和 role 使用“任一满足”逻辑，并会处理子菜单；不要把它当成 AND 权限策略。需要 AND 时在统一权限层改造并测试，禁止页面私自叠加猜测。
- 参数通过 router params/query 传递并在入口验证类型。id 保持 string；对象筛选需确定序列化规则；不要把敏感数据放 URL。
- 菜单跳转优先使用 route.name；详情返回保留必要筛选与分页状态，不把浏览器返回历史当固定列表地址。

```ts
// src/router/modules/system.routes.ts
import type { RouteRecordRaw } from 'vue-router'

export const systemRoutes: RouteRecordRaw[] = [
  {
    path: '/system/user',
    name: 'SystemUserList',
    component: () => import('@/views/system/user/index.vue'),
    meta: { title: '用户管理' },
  },
]
```

这里省略 auth 是因为示例没有真实后端授权点；正式业务页必须按项目已有授权机制补全，不能直接复制为无权限页面。

## 4. 网络请求

唯一链路：页面 → 资源.api.ts → 应用 utils/http.ts → createAdminHttp → 后端。组件库不硬编码业务接口，页面不直接 axios/fetch/$fetch，不安装页面级拦截器。

应用只创建一个浏览器后台请求实例；地址来自环境配置，认证头由 getHeaders 动态读取当前状态，退出/切换身份后不能继续使用初始化时的 token。Nuxt SSR 请求若确有需要，实例必须按请求隔离身份，禁止服务端全局保存用户 token。

```ts
// src/utils/http.ts
import { createAdminHttp } from '@ycwlsoft/admin-core/utils'

/** 实际项目在此接入环境地址、动态认证头和唯一错误提示。 */
export const http = createAdminHttp({ baseURL: '/api' })
```

以上最小实例不包含项目认证；不能凭空规定 Authorization/Bearer 或 Sa-Token header。按实际后端项目接入 getHeaders/onError 后，各 API 模块复用它。

```ts
// src/api/system/user.api.ts
import { assertPageResult } from '@ycwlsoft/admin-core/utils'
import type { PageResult } from '@ycwlsoft/admin-core/utils'
import { http } from '@/utils/http'
import type { UserPageParams, UserVO } from './user.types'

/** 路径仅为结构示例，正式编码必须先核对后端 Controller。 */
export async function getUserPageApi(params: UserPageParams): Promise<PageResult<UserVO>> {
  const data = await http.request<PageResult<UserVO>>({
    method: 'GET',
    url: '/admin/user/page',
    params,
  })
  return assertPageResult<UserVO>(data)
}
```

| 用途 | 函数命名 |
| --- | --- |
| 分页列表 | getUserPageApi |
| 无分页选项列表 | getUserOptionsApi |
| 单条详情 | getUserDetailApi |
| 新建/更新/删除 | createUserApi / updateUserApi / deleteUserApi |
| 领域动作 | enableUserApi / resetUserPasswordApi |
| 导入/导出 | importUserApi / exportUserApi |

- 每个函数显式参数和 Promise 返回类型。GET 使用 params，写操作使用 data，但 HTTP 方法、路径、参数绑定必须以 Controller 为准；不要强行把旧 POST 查询改 GET。
- 必须返回实体的接口在 API 层检查 null；允许不存在的详情明确 Promise<UserVO | null>，页面显示对应空态。
- data 已解包，禁止 response.data.data；无数据写操作使用 request<void>，不要编造 response.success。
- 查询取消用 signal；快速搜索要处理旧请求覆盖新结果的问题；取消不报“系统错误”。
- 禁止自动重试创建、付款、删除等有副作用请求；真正业务幂等由后端和数据库实现。
- 不做全局大小写字段转换、下划线转驼峰、string 转 number 或日期对象自动替换。
- 公共错误提示一次，按钮提交用 try/finally 恢复状态；失败不关闭弹窗，不刷新为成功状态。
- 业务 API 不包含 UI 弹窗、路由跳转、DOM、Pinia 的任意状态修改；这些由页面/应用接入层控制。

## 5. 列表、搜索、表单和弹窗

- 标准页面复用 AdminLayout、XContainer/XContentWrap、XTable、XForm、XModal、XTopSearch 和已存在的输入组件；基础控件用 Element Plus，不再引入另一套 UI/CRUD 框架。
- XTable 的 options.getPageApi 返回已解包 PageResult；只支持 list。固定查询放 options.params；动态筛选调用 setParams，再 reload(true)。
- 参数优先级：setParams → VXE form → options.params → 分页。setParams 替换旧条件，不能假定累积合并。
- 表格公开 reload、Ref、getSearchData、setParams；不存在内置 deleteData/createData 的 CRUD。删除调用 API 成功后 reload。
- 列配置不要在渲染/请求时 push；共享列应视为只读。操作列插槽名 action_options，由 XTable 添加一次。
- XForm 使用 schema/model；不是 formItems/formData，也没有自动 submit API。通过实际 form ref 校验后调用业务 API。
- 规则同时做客户端友好校验与服务端可信校验；后端不能信任禁用字段、隐藏字段或前端下拉选项。
- 页面使用 script setup lang="ts"，顺序为 imports → 类型/常量 → 状态 → 配置 → 计算属性 → 命名处理函数 → 生命周期 → expose。
- 模板事件用命名函数（handleSearch、handleReset、handleCreate、handleEdit、handleSubmit、handleDelete），不要在模板堆多步骤表达式或匿名业务函数。
- 每个新增方法、关键逻辑、复杂模板块写简洁中文注释；不重复描述显而易见的赋值。
- loading/submitting/disabled/empty/error 分开表达；提交按钮防重复点击，成功后统一消息、关闭并刷新；危险操作先确认。
- 页面私有 composable 只提取真正共享或复杂的逻辑，不为两行赋值增加包装层；跨项目共性提升到标准库，不在项目间复制。
- 页面级状态本地 ref/reactive；跨页且有明确生命周期的状态才进 Pinia。持久化字段白名单，不把全部表单/权限/敏感凭据无差别缓存。
- 样式优先 UnoCSS，复杂动画/伪元素/第三方覆盖才用 scss；不另建颜色体系或重复主题工具。

## 6. 新页面交付清单

1. 确认模块归属、页面名、route.name、权限、Controller/Params/VO。
2. 建页面与同名 .d.ts；API 实现与 types.d.ts 分离；仅按需求建私有组件/schema。
3. 接入唯一请求实例，使用标准协议和分页类型，确认 ID/金额/时间/null。
4. 注册唯一的路由和菜单来源；核对组件 name、懒加载、权限和导航。
5. 验证初始加载、搜索、重置、翻页、空态、异常、取消、编辑校验、重复提交、删除末页和返回页面状态。
6. 运行项目类型检查、受影响测试和构建；文档示例必须与真实导出一致。
7. 更新 CHANGELOG，列出新增文件及公共库版本；不得只交页面而漏类型、API、路由。
