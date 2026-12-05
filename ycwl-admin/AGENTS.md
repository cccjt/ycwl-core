# YCWL Admin 空白示意后台 — AI 指引

> 本目录是统一仓库 `core/` 下的**空白示意后台**，用于新后台项目的起点，不是业务项目。
> 修改前先读 [../AGENTS.md](../AGENTS.md)、[../docs/frontend.md](../docs/frontend.md) 与本目录 [README.md](./README.md)。
> 完成任务后在本目录 [CHANGELOG.md](./CHANGELOG.md) 顶部追加摘要（`YYYY-MM-DD HH:MM:SS`，Asia/Shanghai）。

## 定位与边界

- 保留：AdminLayout 布局、登录守卫、动态菜单与 `v-auth`、唯一请求实例、主题、用户/角色示例页、本地 mock。
- 不保留：任何业务模块、业务接口、业务资源、第三方业务依赖。不要把 `divona_admin_v1` 的页面或 api 再复制进来。
- 示例页只演示「怎么做」：表格 + 筛选 + 弹窗 + 删除确认 + 按钮权限；新增业务页面按同样结构另开目录。

## 工程约定

- 技术栈：Vue 3 + TS + Vite 7 + Element Plus + vxe-table + Pinia + UnoCSS；组件库为本地 `link:` 的 `@ycwlsoft/admin-core` 3.0.1。
- 组件与组合式 API 由 `unplugin-vue-components` / `unplugin-auto-import` 自动导入；`src/api` 不参与自动导入，接口保持显式 import。
- 组件库通过 `link:` 位于工作区，Vite 的 AutoImport 已把 `vue-admin-core/` 排除；不要把该排除项去掉，否则会向库产物注入导入导致构建失败。
- 页面 `index.vue` 必须配同名 `index.d.ts`；页面私有类型只放 UI 状态、表单模型，不复制接口 DTO。
- API 与类型分离：`xxx.api.ts` + `xxx.types.d.ts`；接口函数显式参数与返回类型。
- 所有新增/修改的方法、关键逻辑、复杂模板块必须有简洁中文注释。

## 数据与请求

- 唯一入口：页面 → `src/api/**` →（当前）`src/mocks/**`；接入后端时改为 `src/utils/http.ts` 的 `createAdminHttp` 实例。
- 协议固定：`code / msg / data`，成功码 0；分页请求 `page / size`，响应 `list / total / page / pageSize`，用 `assertPageResult` 校验。
- 不做全局字段大小写转换、不自动重试有副作用的请求、不在 API 层做路由跳转或弹窗。
- 认证头在 `src/utils/http.ts::getHeaders` 统一维护；切换后端鉴权方案只改这一处。

## 路由、菜单与权限

- `src/router/index.ts` 是唯一 router 实例；基础路由与动态路由都在 `baseRoutes.ts` 装配。
- 业务路由放 `src/router/modules/<module>.routes.ts`，导出 `<module>Routes` 并加入 `dynamicRoutes`。
- `meta.auth` 为权限点，`meta.role` 为角色标识；admin-core `generateMenus` 采用「任一满足」，子菜单会一并过滤。
- 按钮用 `v-auth="'权限点'"`，角色用 `v-role="['role-key']"`；前端隐藏不等于授权，后端必须校验。
- 路由名与页面 `defineOptions({ name })` 保持一致，keep-alive 依赖该名称。


## 组件与样式注意

- 富文本组件在组件库中的导出名是 `Editor`，需从包根显式导入；不要写 `<XEditor>`，resolver 会指向不存在的导出导致构建失败。
- 组件库通过 `link:` 接入，UnoCSS 不扫描其产物中的工具类；`uno.config.ts` 的 `safelist` 已补充 `flex-1`、`h-full`、`w-full` 等 XEditor 依赖的类，库内新增布局类时同步补充。
- 示例页面路由在 `src/router/modules/example.routes.ts`，不绑定权限点，供登录后直接体验；业务页面不要挂在这个分组下。

## 验证

修改后至少执行：

```sh
pnpm typecheck
pnpm build:prod
```

并手动核对：登录 → 菜单过滤（admin / operator）→ 示例页查询、分页、新增、编辑、删除 → 401 时回到登录页。
