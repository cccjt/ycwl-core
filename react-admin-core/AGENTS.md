# YCWL 后台管理 React 组件库（react-admin-core）- AI 指引

> 本子项目位于统一仓库 `cccjt/ycwl-core` 的 `react-admin-core/` 目录，与 `vue-admin-core/` 平级，不是独立 Git 工作树。
> 工作区总览见 [../AGENTS.md](../AGENTS.md)，共同规范见 [../AGENTS.md](../AGENTS.md) 与 [../docs/](../docs/)。

## 定位

- 本库是 **`@ycwlsoft/admin-core`（Vue 版）的 React 实现**，不是另起一套规范。
- 协议层（`code`/`msg`/`data`、`page`/`size`、`list`/`total`/`page`/`pageSize`）**必须与 Vue 版逐字一致**；
  任何协议调整必须两端同时改，不允许只改一端。
- UI 层允许按 React 习惯重写（插槽 → props、指令 → 组件/hook、`v-model` → `value + onChange`），
  但**公开组件名、核心方法名（`reload` / `setParams` / `setValues` / `addSchema`）必须保持一致**，
  避免同一份业务心智出现两套叫法。
- 本库只提供可复用的组件、布局、hooks 和工具；**业务页面与接口调用留在消费项目**。

## 技术栈

React 19 + TypeScript 5.9 + Vite 7 + Ant Design 5 + react-router 7 + @iconify/react＋wangeditor（富文本内核）。

## 目录结构

```
react-admin-core/
├── package.json          # 包本体（单包，不使用 pnpm workspace）
├── tsconfig.json         # 开发与测试的类型检查（含 tests）
├── tsconfig.build.json   # 仅生成 d.ts 的构建配置
├── vite.config.ts        # 库模式多入口 + preserveModules + dts
├── eslint.config.js      # ESLint flat config（typescript-eslint + react-hooks）
├── prettier.config.cjs   # 与 vue-admin-core 同一套风格
├── src/
│   ├── index.ts          # 入口：layout + components + utils + hooks + style.css
│   ├── components/       # x-* 组件（每个目录一个 index.ts）
│   ├── layout/           # AdminLayout、四种布局、菜单/面包屑/标签页/主题
│   ├── utils/            # 协议层（framework/http）、权限、主题、提示、工具
│   ├── hooks/            # 替代 Vue 指令的能力（debounce/throttle/longpress/copy）
│   ├── config/           # 枚举、表格默认配置、echarts 按需注册
│   ├── types/            # 全局声明（CSS/JSON 模块）
│   └── styles/index.css  # 唯一样式入口，产出 dist/style.css
└── tests/                # 协议、HTTP、表格、菜单、渲染测试
```

## 常用命令

- 包管理器：**pnpm**（`packageManager` 为 pnpm@11.5.1），Node >= 20。
- 安装依赖：`pnpm install --store-dir "D:/soft/nvm/pnpm-store"`
  （沙箱会把 store 指到 `D:/.cache`，与 `node_modules` 的链接来源不一致，必须显式指定父目录）。
- 类型检查：`pnpm typecheck`；Lint：`pnpm lint`；测试：`pnpm test`；构建：`pnpm build`。
- 一键验证：`pnpm verify`（typecheck → lint → test → build）。

## 编码约定

- 统一函数组件 + Hooks；需要命令式能力时用 `forwardRef` + `useImperativeHandle`，不要用 Context 模拟组件实例。
- 组件目录命名 `x-*`，对外名称 PascalCase（`XTable`），每个目录提供 `index.ts` 聚合导出。
- 事件统一 `onXxx`；同时保留 `onUpdateModelValue` 作为 Vue 用法兼容别名。
- 组件必须接受 `open`，并兼容 `modelValue`（弹窗类）；受控优先，不维护第二份内部可见状态。
- 所有跨组件共享的状态走 Context 或 props，**不引入新的状态库**（主题是唯一的全局状态，用 `useSyncExternalStore`）。
- 样式写进 `src/styles/index.css`，统一使用 CSS 变量（`--el-color-*`、`--admin-layout-*`），
  不引入 UnoCSS / CSS-in-JS，避免消费方额外配置构建插件。
- 新增组件必须同步：`src/components/index.ts`、`package.json` 的 `exports`（如需新子路径）、README 对照表。
- 所有新增/修改的方法、关键逻辑与复杂模板块必须有简洁**中文注释**。

## 协议层红线

- `createAdminHttp` 是唯一请求入口；业务层不得直接使用 axios 或自建拦截器。
- 只接受 `code === 0` 为成功；`msg` 缺失视为协议错误；`data` 为 `null` 是合法值。
- 分页只接受 `list/total/page/pageSize`；拒绝 `records`、字符串计数。
- HTTP 状态、业务码、请求号（`X-Request-Id`）三者独立保留，不能互相推导。
- 取消（`CanceledError`）原样传播；有副作用的请求禁止自动重试。
- 权限只做 UI 可见性；后端必须再次校验权限与数据范围。

## 与 Vue 版的刻意差异（不要当成缺陷修）

| 差异 | 原因 |
| --- | --- |
| 无页面级 keep-alive | React 无对应原语；标签页只负责导航，`refreshViewKey` 负责强制重挂 |
| 插槽 → props（`renderField` / `headerSlot` / `renderLogo`） | JSX 传值比具名插槽更直观 |
| `v-auth` / `v-role` → `<Auth>` / `useAuth` | 指令是 Vue 运行时概念 |
| 主题同时写 antd token 与 `--el-color-*` | 让库内样式与 antd 组件共用一套色板 |

## 相对 Vue 版已修正的历史缺陷

- `isBlank`：Vue 版最后一行条件互斥、逻辑恒为 `false`。React 版改为 `!isNotBlank(v)`，两者严格互为反向，
  并由 `tests/helper.test.ts` 的对称性用例守护。**不要把它改回"与 Vue 版保持一致"**；
  若要同步到 Vue 版，属于对外行为变更，需单独立项。

## 发布与兼容性

- 版本从 `0.1.0` 起独立演进，不强行与 Vue 版 3.0.1 对齐。
- 任何导出（组件名、props、函数签名、子路径）的变更都属于破坏性变更，需要评估版本并同步通知使用方。
- `package.json` 的 `exports` / `files` / 构建产物路径三处联动，改动产物目录时必须同时更新。
- 不要改动构建、部署、CI 文件，除非任务明确要求。

## 修改前必须遵守

- 先读将被修改的组件与其直接依赖，确认现有实现和导出方式后再动手。
- 只在当前需求范围内修改，禁止顺手重构无关组件。
- 协议层改动必须同时检查 Vue 版是否需要同步，并在 CHANGELOG 说明影响面。

## AI 执行检查清单

- 是否确认改的是组件库而非业务页面？
- 协议/字段是否与 Vue 版与后端 Controller 一致？
- 新增组件是否补了 `components/index.ts` 导出、README 对照与中文注释？
- 是否跑了 `pnpm verify`（类型 + lint + 测试 + 构建）？
