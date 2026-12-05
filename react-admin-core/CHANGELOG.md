# CHANGELOG

## 2026-12-05 14:46:00 · fix · 修正 isBlank 恒 false 的实现缺陷

**需求**：「blank 那个缺陷先改掉，别保留」。初始版本为与 Vue 版行为严格一致，刻意保留了该缺陷；
现按要求改为正确语义，不再对齐错误行为。

**改动**

- `src/utils/helper.ts`：`isBlank` 改为 `!isNotBlank(v)`，两者在任意输入下严格互为反向。
  判定口径：`''` / `'null'` / `'undefined'` / 空数组 / 空对象 / `null` / `undefined` / `false` 判为空；
  数字先转字符串（`0` 不算空）；纯空格不算空。
- 新增 `tests/helper.test.ts`：7 个用例覆盖对称性、空值边界、数值精度与 Markdown 渲染。
- 文档同步：README 与 AGENTS.md 的「刻意差异」移除该条，改为「相对 Vue 版已修正的历史缺陷」，
  并注明 Vue 版库内无调用点、如需同步属对外行为变更。

**影响面**

- Vue 版与 React 版均已修正，两端语义一致。
- 该函数此前在两端库内均无调用点，属于对外能力修正，不改变既有组件行为；但消费项目若曾依赖
  旧的恒定返回，升级后需自查相关分支。

**验证**

- `pnpm typecheck`、`pnpm lint` 0 error。
- `pnpm test` 30/30 通过（新增 7 个 helper 用例）。
- `pnpm build` 通过；消费方 `tsc --noEmit` + `vite build` 通过。

## 2026-12-05 14:40:00 · feat · 初始版本 0.1.0

**需求**：根据 `core/vue-admin-core` 增加 React 版后台组件库 `core/react-admin-core`，
技术栈定为 React 19 + Ant Design 5，范围要求「全量一次对齐」，不建文档站与示例后台。

**新增**

- 工程骨架：单包结构（非 pnpm workspace）、Vite 7 库模式多入口、`preserveModules` 保留源码目录、
  `vite-plugin-dts` 生成与源码一一对应的 `dist/**/*.d.ts`、ESLint flat config、Prettier 与 Vue 版同风格。
- 协议层（与 Vue 版逐字对齐）：
  - `utils/framework.ts`：`ApiResult` / `PageQuery` / `PageResult` / `FrameworkError` / `unwrapResult` /
    `createPageQuery` / `assertPageResult` / `isApiResult`；
  - `utils/http.ts`：`createAdminHttp`，保留 `request`（解包 data）与 `raw`（文件流）双入口，
    动态认证头、单次错误通知、取消原样传播、`X-Request-Id` 保留。
- 工具层：`permission`（`setupAuthContext` / `checkAuthPermiss` / `checkRolePermiss` / `generateMenus`）、
  `message`（antd 封装，方法名与语义对齐 Vue 版）、`cacheUtil`、`regex`、`themeUtil`、`downloadUtils`、
  `nprogress`、`webSocket`（原生实现替代 @vueuse/core）、`bus`（替代 mitt）、`logger`、`helper`、
  `jsEncrypt`、`imageUtils`。
- 组件层：`XIcon`、`XButton`/`XIconButton`/`XTextButton`、`XContainer`、`XContentWrap`、`XText`、
  `XModal`、`XOverflowTooltip`、`XColorView`、`XInputKeyword`/`XInputMail`/`XInputNumber`、`XTopSearch`、
  `XUpload`、`XImageViewer`、`XCityCascader`、`XEditor`（wangeditor 内核 + React 包装）、
  `XForm`（schema 驱动，`setValues`/`addSchema`/`delSchema`/`setSchema` 方法名一致）、
  `XTable`（`reload`/`setParams`/`getSearchData`，内置 `text/html/img/preview/dataPicker/dataTimePicker/amount/bankcard` 渲染器）、
  `Auth`/`useAuth`。
- 布局层：`AdminLayout` 四种模式（defaults / classic / transverse / columns）+ 移动端、
  菜单（纵向/横向/一级分类栏）、面包屑、标签页、主题设置抽屉、菜单搜索、用户下拉、
  24 个主题字段与 `useAdminLayoutTheme` 全部对齐。
- hooks：`useDebouncedCallback`、`useThrottledCallback`、`useLongPress`、`copyText`/`useCopy`，
  对应 Vue 版 `v-debounce` / `v-longpress` / `v-copy`。
- 测试：19 个协议/查询/菜单契约测试 + 4 个 jsdom 渲染测试（XButton / XTable / XForm / AdminLayout），
  共 23 个，全部通过。

**刻意差异**

- 无页面级 keep-alive：React 无等价原语，标签页只做导航，`refreshViewKey` 用于强制重挂；
  `keepAliveList` 仍导出，供业务接入 `react-activation` 等方案复用同一套 key 规则。
- 插槽改 props（`renderField` / `renderCustom` / `headerSlot` / `renderLogo` / `footer`）。
- `isBlank` 初始为与 Vue 版保持一致而保留了恒 false 的缺陷，已在后续 fix 条目中修正。

**验证**

- `pnpm typecheck` 通过（含测试）。
- `pnpm lint` 0 error。
- `pnpm test` 23/23 通过。
- `pnpm build` 生成 93 个 JS 模块 + `dist/style.css`（含 wangeditor 样式）+ 96 个 d.ts。
- 跨包验证：在临时消费项目中以 `file:` 安装本包，`tsc --noEmit` 与 `vite build` 均通过，
  覆盖主入口、`components`、`components/x-table`、`utils` 四条导入通道。
