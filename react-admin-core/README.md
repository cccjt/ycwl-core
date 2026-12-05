# YCWL React 后台标准库

`@ycwlsoft/react-admin-core` 是 `@ycwlsoft/admin-core`（Vue 版）的 React 实现，统一后台的组件、布局、配置、请求协议和公共助手。
两端共用同一套后端契约：**`code`/`msg`/`data`、成功码 0、分页请求 `page`/`size`、分页响应 `list`/`total`/`page`/`pageSize`**。

当前版本 **0.1.0**，与 Vue 版（3.0.1）独立演进：协议层逐字对齐，UI 层按 React 习惯重写。

## 技术栈

| 能力 | Vue 版 | React 版 |
| --- | --- | --- |
| 运行时 | Vue 3.5 | React 19 |
| UI 基座 | Element Plus 2.13 | Ant Design 5 |
| 表格 | vxe-table | Ant Design Table + 自研查询状态机 |
| 路由 | vue-router 4 | react-router 7 |
| 状态 | Pinia | 组件内 state + `useSyncExternalStore`（主题） |
| 图标 | @iconify/vue | @iconify/react |
| 富文本 | wangeditor（Vue 适配层） | wangeditor（框架无关内核 + 自写 React 包装） |
| 样式 | UnoCSS + scss | 纯 CSS + CSS 变量 |

## 安装

```sh
pnpm add @ycwlsoft/react-admin-core
# peer 依赖（必须由业务项目安装）
pnpm add react react-dom antd react-router-dom axios
# 可选：只在使用 config/echarts 时需要
pnpm add echarts
```

`antd` 需要 `^5.20`，React 需要 `^19`。React 19 与 antd 5 的组合如遇兼容告警，按 antd 官方说明安装 `@ant-design/v5-patch-for-react-19`。

## 快速接入

### 1. 请求实例

```ts
// src/utils/http.ts
import { createAdminHttp } from '@ycwlsoft/react-admin-core/utils'

export const http = createAdminHttp({
  baseURL: '/api',
  // 认证头必须动态读取，退出或切换身份后不能继续使用初始化时的 token
  getHeaders: () => ({ Authorization: localStorage.getItem('Authorization') || '' }),
  onError: (error) => {
    // 统一错误提示只做一次，业务层 catch 后不再重复弹窗
    console.error(error.kind, error.code, error.requestId)
  },
})
```

`request<T>()` 解包 `data`；文件/文本等非 Result 响应使用 `raw<T>()`，保留状态与响应头。

### 2. 布局

```tsx
import { AdminLayout, type AdminLayoutThemeType } from '@ycwlsoft/react-admin-core'
import '@ycwlsoft/react-admin-core/style.css'

<AdminLayout
  themeConfig={{ layout: 'defaults', tagsStyle: 'tags-style-one', appName: '运营后台' }}
  menus={menus}                     // 与 vue-router 路由同构，也可直接传后端菜单
  userInfo={{ realName: '张三', roleTitle: '管理员' }}
  userOptions={[{ label: '个人信息', onClick: () => {} }, { label: '退出', divided: true, onClick: logout }]}
>
  <Outlet />
</AdminLayout>
```

`AdminLayout` 默认读取 react-router 的 `useLocation` / `useNavigate` / `useMatches`；
在测试或非路由环境可用 `router` 属性注入：

```tsx
<AdminLayout router={{ pathname: '/home', fullPath: '/home', navigate: () => {} }} menus={menus} />
```

面包屑优先取路由 `handle.title`（与路由定义紧邻），未配置时按 `menus` 层级推导：

```tsx
{ path: 'user', element: <UserPage />, handle: { title: '用户管理', icon: 'ep:user' } }
```

### 3. 表格

```tsx
import { useRef } from 'react'
import { XTable, type XTableRef } from '@ycwlsoft/react-admin-core'

const tableRef = useRef<XTableRef>(null)

<XTable
  ref={tableRef}
  options={{
    columns: [
      { field: 'name', title: '名称' },
      { field: 'status', title: '状态', render: ({ value }) => <Tag>{String(value)}</Tag> },
      { field: 'remark', title: '备注', renderer: 'text' },
      { field: 'cover', title: '封面', renderer: 'img' },
    ],
    getPageApi: (query) => getUserPageApi(query),   // 必须返回已解包的 PageResult
    params: { tenantId: '1' },                      // 固定条件
    height: 520,
    actionRender: (row) => <XTextButton title="编辑" onClick={() => edit(row)} />,  // 自动追加操作列
  }}
/>

// 查询：替换动态条件后回到第 1 页
tableRef.current?.setParams({ keyword })
await tableRef.current?.reload(true)
```

- 查询优先级：`setParams` → `options.params` → 分页；`setParams` 是**替换**而不是合并。
- `reload(false)` 保留当前页；`reload(true)` 回到第 1 页。
- `getSearchData()` 返回当前筛选条件快照。
- 内置渲染器：`text` / `html` / `img` / `preview` / `dataPicker` / `dataTimePicker` / `amount` / `bankcard`；
  可用 `registerTableRenderer(name, fn)` 注册业务自有渲染器。

### 4. 表单

```tsx
import { useRef } from 'react'
import { XForm, type XFormRef, type FormSchema } from '@ycwlsoft/react-admin-core'

const formRef = useRef<XFormRef>(null)

const schema: FormSchema[] = [
  { field: 'name', label: '名称', component: 'Input', formItemProps: { rules: [{ required: true, message: '请输入名称' }] } },
  { field: 'type', label: '类型', component: 'Select', inputProps: { options: typeOptions } },
  { field: 'enabled', label: '启用', component: 'Switch' },
  { field: 'cover', label: '封面', component: 'Input', inputProps: { renderOption: undefined } },
]

<XForm ref={formRef} schema={schema} model={{}} onSubmit={handleSubmit} />

// 常用能力
formRef.current?.validate()          // 校验通过返回 values，失败抛错
formRef.current?.setValues({ name: 'x' })
formRef.current?.addSchema({ field: 'age', label: '年龄', component: 'InputNumber' })
formRef.current?.delSchema('age')
formRef.current?.setSchema([{ field: 'name', path: 'formItemProps.rules', value: [] }])
```

字段自定义渲染用 `renderField={(schema, form) => ...}`，整块自定义用 `isCustom + renderCustom`。

## 子路径导出

```ts
import { AdminLayout, XTable, XForm, XButton, createAdminHttp } from '@ycwlsoft/react-admin-core'
import { XTable } from '@ycwlsoft/react-admin-core/components/x-table'
import { createAdminHttp, pageStart, pageDone } from '@ycwlsoft/react-admin-core/utils'
import { XTableConfig } from '@ycwlsoft/react-admin-core/config'
```

`package.json` 的 `exports` 提供 `.`、`./components`、`./components/*`、`./layout`、`./config`、`./config/*`、
`./utils`、`./utils/*`、`./style.css` 九条通道。

## 与 Vue 版的能力对照

| Vue 版 | React 版 | 说明 |
| --- | --- | --- |
| `XButton` / `XIconButton` / `XTextButton` | 同名 | `type` 语义保留；`success`/`warning`/`info` 用类名着色 |
| `XIcon` | 同名 | 支持 `svg:` / `i-svg:` / `iconfont:` / iconify |
| `XContainer` / `XContentWrap` | 同名 | `onBack` 存在即显示返回按钮 |
| `XModal` | 同名 | 支持 `open`/`modelValue`、全屏、`resize`、尺寸记忆 |
| `XTable` | 同名 | `reload` / `setParams` / `getSearchData` 一致 |
| `XForm` | 同名 | `setValues` / `addSchema` / `delSchema` / `setSchema` 一致 |
| `XInputKeyword` / `XInputMail` / `XInputNumber` | 同名 | 暴露 `clear()` / `focus()` |
| `XUpload` / `XImageViewer` / `XCityCascader` | 同名 | 省市区仍以「名称数组」为契约 |
| `XEditor` | 同名 | wangeditor 内核，AI 按钮改抛 `onAiBtnEvent` |
| `AdminLayout` | 同名 | 四种布局、主题面板、标签页、面包屑齐备 |
| `v-auth` / `v-role` | `useAuth` / `<Auth>` | 指令在 React 不适用，改为组件与 hook |
| `v-copy` / `v-debounce` / `v-longpress` | 见 `utils` | 用事件与工具函数替代 |

## 与 Vue 版的刻意差异

1. **无页面级 keep-alive**。React 没有等价原语，AdminLayout 的标签页负责「已访问页面 + 快速返回」，
   切换标签会重新挂载页面；`refreshViewKey` 用于强制重新挂载（刷新当前页）。
   `keepAliveList` 仍然导出，供业务侧接入 `react-activation` 等方案时复用同一套 key 规则。
2. **插槽改为 props**。Vue 具名插槽对应 `renderField` / `renderCustom` / `headerSlot` / `renderLogo` / `footer`。
3. **`v-model` 改为 `value` + `onChange`**，同时保留 `modelValue` 作为别名，便于存量配置迁移。
4. **主题写入 antd token**。`primaryColor` 同时作用于 antd `ConfigProvider` 与 `--el-color-primary*` CSS 变量，
   库内样式继续复用 Vue 版的变量名，避免两套色板。

## 已修正的历史缺陷（Vue 版与 React 版同步）

- **`isBlank`**：旧实现最后一行是
  `str === '' && !!str && str === 'null' && str === 'undefined'`，条件互斥，逻辑上恒为 `false`。
  两端现已统一为 `!isNotBlank(v)`：`''` / `'null'` / `'undefined'` / 空数组 / 空对象 /
  `null` / `undefined` / `false` 均判为空，数字转字符串后判断（`0` 不算空），纯空格不算空。
  该函数在两端库内均无调用点，但属于对外行为修正——消费项目若曾用它表达「已填写」，
  升级后需自查相关分支。两端各有一份对称性测试（`tests/helper.test.ts`）守护。

## 开发与验证

```sh
pnpm install
pnpm typecheck      # tsc --noEmit（含测试）
pnpm lint           # eslint（0 error）
pnpm test           # vitest：协议、HTTP、表格、菜单、渲染
pnpm build          # tsc + vite lib 多入口，产物 dist/
pnpm verify         # 以上四步串行执行
```

构建产物：

- `dist/index.js` + `dist/**/index.js`：按源码目录结构保留模块（`preserveModules`）；
- `dist/style.css`：库内样式与 wangeditor 编辑器样式合并；
- `dist/**/*.d.ts`：与源码一一对应的类型声明。

## 协议与安全取舍

- HTTP 失败只通知一次；取消（`CanceledError`）原样抛出，不重试有副作用的请求。
- 分页范围与 Java `Integer` / `BasePageParam` 一致：页码 1～2147483647，每页 1～200。
- 拒绝 `records`、字符串计数等旧协议；不符合 `list/total/page/pageSize` 直接抛 `FrameworkError`。
- 前端校验只做友好提示，权限与数据范围必须由后端校验。
