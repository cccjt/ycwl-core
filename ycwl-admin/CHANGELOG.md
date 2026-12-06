# YCWL Admin 空白示意后台变更记录

## 2026-12-06 13:02:30 | refactor | 入口模板与图标收敛到 public 目录

- 新建 `public/`，`index.html` 迁入 `public/index.html`，并补充 `<link rel="icon" href="/favicon.ico" />`。
- 新增 `public/favicon.ico`（64×64，主题绿圆角底 + 白色 Y 字形）。
- 调整 `vite.config.ts`：`vite-plugin-html` 模板与 `rollupOptions.input` 指向 `public/index.html`；开发期由插件 history 回退提供首页与深层路由，构建后自动将嵌套输出提升为 `dist/index.html`。
- 验证：`pnpm typecheck`、`pnpm build:prod` 通过；dev 下 `/`、`/index.html`、深层路由、`/favicon.ico`、`/src/main.ts` 均返回 200，标题注入与图标引用正常。

## 2026-12-05 13:40:42 | feat | 新增图表、表格、编辑与 AI 对话示例页

- 新增「示例页面」菜单组与四个路由：`/example/chart`、`/example/table`、`/example/edit`、`/example/ai-chat`，登录后即可访问。
- 图表：新增通用 `EChart` 组件（按需注册折线/柱状/饼图与轴指针），页面含趋势折线、渠道柱状、终端环形图及周期切换。
- 表格：新增订单 mock、类型与 API，页面演示多选、金额排序、状态筛选、单条/批量删除与分页。
- 编辑：新增表单页，含基础信息、日期/多选、富文本编辑器、发布设置、校验与提交流程。
- AI 对话：新增会话列表、Markdown 回复、打字状态、快捷提问与清空，回复由本地 mock 生成。
- 修复：组件库富文本导出名为 `Editor`，改为从包根显式导入；UnoCSS 增加 safelist，补齐 XEditor 依赖的工具类，避免编辑器宽度塌陷。
- 验证：typecheck / lint / build 通过；生产预览实测图表渲染、表格勾选与批量删除（16→15）、编辑保存、AI 回复及 390px 移动端布局。

## 2026-12-05 13:26:41 | fix | 移除头部重复的刷新按钮

- 问题：`AdminLayout` 已内置「刷新」工具栏按钮，`layout.vue` 的 `#tools` 插槽又放了一个 `ep:refresh`，头部出现两个相同图标。
- 处理：删除该插槽及 `handleRefresh`，刷新能力统一由布局提供；工具栏保留 刷新 / 全屏 / 切换深色主题 各一个。
- 验证：浏览器核对按钮 title，typecheck / lint / build 通过。

## 2026-12-05 13:23:38 | style | 收紧内容页留白

- 新增布局内边距覆盖：桌面端内容区由组件库固定的 16px 改为 `--app-container-default-padding`（8px）。
- 工作台外边距由 `24px / clamp(14,2.4vw,32) / 36px` 收紧为 `12px / clamp(8,1.2vw,16) / 24px`，区块间距 18px → 12px。
- 用户管理、角色管理页容器外边距 16px → 10px，与全局 8px 叠加后约 18px。
- 验证：1080×680 与 390×844 实测，侧栏到卡片间距由约 42px 降至约 21px，无裁切；typecheck / lint / build 通过。

## 2026-12-05 13:20:19 | refactor | 登录页改为单列居中浅色背景

- 按反馈弃用深色渐变与左右分屏，恢复单列居中卡片。
- 新背景由浅色网格、薄荷/沙色柔光、右侧细描边圆环与右下 `YC` 水印组成，兼顾留白与视觉重心。
- 窄屏隐藏圆环与水印、缩小柔光，保证移动端干净；登录、演示账号填充与跳转逻辑未变。
- 验证：`pnpm typecheck`、`pnpm lint`、`pnpm build:prod` 通过；1440/1920/390 三档视口实测无溢出，控制台无错误。

## 2026-12-05 12:56:58 | refactor | 以 divona 骨架重建为空白示意项目

- 需求：先照搬 `divona_admin_v1`，精简业务代码，再优化成空白示意项目。
- 重建工程骨架：`main.ts`、`App.vue`、Vite/UnoCSS/TS/ESLint/Prettier 配置、环境变量、HTML 模板；保留登录守卫、动态菜单、主题、请求层与布局。
- 新增 `admin-core` 3.0.1 接入：`setupVxeTable`、`installDirective`、`generateMenus`、`createAdminHttp`；Element Plus 改为按需组件 + 全量样式，修复重复注册警告。
- 页面：登录页（两个演示账号）、工作台（指标/快捷入口/接入指引/权限点）、用户管理、角色管理；均带同名 `.d.ts`、中文注释与响应式样式。
- 数据：新增 `src/mocks/**` 本地内存数据；接口层按真实 Controller 结构编写并保留切换真实后端的注释与文档。
- 权限演示：`meta.auth`/`meta.role` 过滤菜单与路由，`v-auth` 控制按钮；operator 账号不可见角色菜单与新增/删除按钮。
- 删除上一版示例的 overview/users 页面、mock 与样式，避免与新结构并存。
- 验证：`pnpm typecheck`、`pnpm build:prod` 通过；浏览器实测登录、菜单、表格、搜索、新增、移动端布局，控制台无 Vue 警告。

## 2026-12-05 12:11:42 | feat | 新增 admin-core 示例后台

- 新增独立 Vue 3 + TypeScript + Vite 管理后台，使用本地链接的 `@ycwlsoft/admin-core` 3.0.1 源码。
- 提供工作台和成员管理示例，展示 AdminLayout、XContainer、XTable、XModal 及主题/路由接入；成员数据仅为本地 mock，不新增虚构后端接口。
- 该版本仅两个页面、无登录与权限链路，已被上一条记录的重建版本取代。
