# YCWL Admin 空白示意后台

基于 `divona_admin_v1` 的工程骨架精简而来，保留可复用的后台基础设施（布局、动态路由、权限、请求层、主题），并提供工作台、图表、表格、编辑与 AI 对话示例，去掉全部业务代码，作为新后台项目的起点。

- 技术栈：Vue 3.5 + TypeScript + Vite 7 + Element Plus 2.13 + vxe-table 4.x + Pinia 3 + UnoCSS
- 组件库：`@ycwlsoft/admin-core` 3.0.1（本仓库 `../vue-admin-core` 本地链接）
- 数据模式：内置本地 mock，开箱即跑，不依赖后端

## 目录结构

```text
ycwl-admin/
├─ public/
│  ├─ index.html              # 入口模板，标题/描述由环境变量注入
│  └─ favicon.ico             # 站点图标
├─ src/
│  ├─ api/                    # 接口实现与传输类型（*.api.ts / *.types.d.ts）
│  ├─ assets/style/           # 全局样式与主题变量
│  ├─ components/EChart.vue   # ECharts 通用封装（自动导入）
│  ├─ config/enums.ts         # 角色、状态等运行时常量
│  ├─ mocks/                  # 本地演示数据（接入后端后可整体删除）
│  ├─ router/
│  │  ├─ baseRoutes.ts        # 基础路由 + 动态路由装配
│  │  ├─ index.ts             # 唯一 router 实例与登录守卫
│  │  ├─ layout.vue           # AdminLayout 容器
│  │  └─ modules/             # 按模块拆分的路由
│  ├─ store/modules/          # app（主题）、user（登录态/菜单）
│  ├─ utils/http.ts           # 全局唯一请求实例（createAdminHttp）
│  └─ views/
│     ├─ login/               # 登录页
│     ├─ index/               # 工作台
│     ├─ example/             # 图表、表格、编辑、AI 对话示例
│     └─ system/              # 用户管理、角色管理示例
├─ types/                     # 全局类型与自动生成的 auto-imports
└─ vite.config.ts             # 自动导入、组件解析、HTML 注入、分包
```

## 快速开始

```sh
# 组件库源码有更新时先构建（本机为 link: 依赖）
pnpm build:core

pnpm install
pnpm dev
```

访问 Vite 输出的地址（默认 `http://127.0.0.1:5173/`，端口被占用时自动顺延）。

## 演示账号

| 账号 | 密码 | 权限 |
| --- | --- | --- |
| `admin` | `demo123` | 超级管理员，全部菜单与按钮 |
| `operator` | `demo123` | 系统用户，仅用户列表与编辑，无角色菜单、无新增/删除 |

两个账号用于验证动态菜单过滤与 `v-auth` 按钮级权限：

- `operator` 登录后侧边栏不出现「角色管理」，直接访问 `/system/role` 会进入 404；
- 「新增用户」「删除」按钮在 `operator` 下不渲染；
- 工作台快捷入口同样按权限过滤。

## 页面一览

| 页面 | 路由 | 说明 |
| --- | --- | --- |
| 工作台 | `/home` | 指标卡、快捷入口、接入指引、当前权限点 |
| 图表页 | `/example/chart` | ECharts 折线图、柱状图与环形图，支持周期切换 |
| 表格示例 | `/example/table` | XTable 多选、金额排序、状态筛选、批量删除 |
| 编辑示例 | `/example/edit` | 表单校验、日期/多选、富文本编辑器、提交状态 |
| AI 对话 | `/example/ai-chat` | 会话列表、Markdown 回复、打字状态、快捷提问（本地模拟） |
| 用户管理 | `/system/user` | 分页、弹窗表单与按钮级权限 |
| 角色管理 | `/system/role` | 角色维护与菜单可见性 |

## 数据与接口

当前 `src/api/**` 全部指向 `src/mocks/**`，页面数据仅保存在浏览器内存中，刷新即恢复初始状态。

接入真实后端的标准步骤：

1. 在 `src/api/<module>/<resource>.api.ts` 中把 mock 调用换成 `http.request`，路径、方法、参数以实际 Controller 为准。
2. 分页响应统一用 `assertPageResult` 校验 `list/total/page/pageSize`。
3. 认证头在 `src/utils/http.ts` 的 `getHeaders` 中维护；当前示例读取缓存中的 `Authorization`，对应后端使用 Sa-Token 时改为实际 header 名称。
4. 删除不再需要的 `src/mocks/**`，并同步更新 `src/mocks/account.mock.ts` 的使用点（登录页演示账号提示）。

示例：

```ts
// src/api/system/user.api.ts
import { assertPageResult } from '@ycwlsoft/admin-core'
import { http } from '@/utils/http'

export async function getUserPageApi(params: UserPageParams) {
  return assertPageResult<UserVO>(await http.request({ method: 'GET', url: '/admin/user/page', params }))
}
```

## 新增页面

1. `src/api/<module>/<resource>.api.ts` + `<resource>.types.d.ts`：接口与传输类型分离。
2. `src/views/<module>/<resource>/index.vue` + `index.d.ts`：页面与页面私有类型同名。
3. `src/router/modules/<module>.routes.ts`：声明 `path/name/meta.title/meta.auth`，并加入 `baseRoutes.ts` 的 `dynamicRoutes`。
4. 页面内用 `v-auth="'权限点'"` 控制按钮，路由 `meta.auth` / `meta.role` 控制菜单；后端仍需做最终权限校验。

## 组件使用注意

- 富文本组件在 `@ycwlsoft/admin-core` 中的导出名为 `Editor`，请显式导入：`import { Editor } from '@ycwlsoft/admin-core'`。不要写 `<XEditor>`，当前组件解析器会解析为不存在的导出并导致构建失败。
- 组件库以 `link:` 方式接入，UnoCSS 不会扫描其产物中的工具类；`uno.config.ts` 的 `safelist` 已补充 `flex` / `flex-col` / `flex-1` / `h-full` / `w-full` 等 XEditor 依赖的类，新增库内布局类时需同步补充。

## 常用命令

```sh
pnpm dev          # 开发
pnpm typecheck    # vue-tsc 类型检查（需先运行过一次 dev/build 生成自动导入类型）
pnpm build:prod   # 生产构建，产物在 dist/
pnpm build:core   # 构建本地链接的 @ycwlsoft/admin-core
pnpm lint         # ESLint
pnpm format       # Prettier
```

## 与 divona 的关系

工程结构、请求链路、登录守卫、动态菜单与主题接入参考 `divona_admin_v1`；业务页面、业务接口、业务资源与专属依赖全部移除，视觉和文案重新设计为通用示意。不要把 divona 的业务模块再复制回来。
