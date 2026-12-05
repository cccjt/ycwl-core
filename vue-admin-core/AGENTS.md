# YCWL 后台管理组件库（vue-admin-core）- AI 指引

> 本子项目位于统一仓库 `cccjt/ycwl-core` 的 `vue-admin-core/` 目录，不是独立 Git 工作树。工作区总览见 [../../AGENTS.md](../../AGENTS.md)，共同规范见 [../AGENTS.md](../AGENTS.md)。

## 共同规范入口（修改前必读）

- 前后端共同规范唯一维护在 [core/AGENTS.md](../AGENTS.md)。新页面及同名 `.d.ts`、API 类型、路由和请求命名必须遵守其中的 [前端规范](../docs/frontend.md)；跨端字段遵守 [接口契约](../docs/contract.md)。
- 保留本文件原有组件库开发约定；业务页面仍放消费项目。后端 Controller/Service/Mapper/数据规范见共同目录，不在本库复制正文。
- 本次基线为前端 **3.0.1** / 后端框架 **3.0.1**，用户已明确无需兼容旧项目。统一 `code/msg/data`、成功码 0、分页请求 `page/size`、响应 `list/total/page/pageSize`；禁止新增旧协议开关。
- HTTP 唯一入口为 `createAdminHttp`，分页类型为 `PageQuery/PageResult`；公共能力集中维护，不让不同项目复制请求拦截器、表格适配器或工具实现。
- 前后端库与共同规范由 `cccjt/ycwl-core` 同一仓库维护；共同规范使用 `../AGENTS.md` 和 `../docs/`。消费项目必须在其根 AGENTS.md 显式引用共同规范及采用版本。

## 项目识别

- 这是一个 **pnpm workspace 形式的 Vue 3 组件库工程**，不是一个业务应用。核心产物是 npm 包 **`@ycwlsoft/admin-core`**（当前版本见 `packages/admin-core/package.json`）；GitHub Release 工作流将其发布到 GitHub Packages。
- 技术栈：Vue 3.5 + TypeScript + Vite 7 + UnoCSS + Element Plus 2.13 + vxe-table/vxe-pc-ui + ECharts + Pinia。
- 使用方是后台管理前端项目：通过 npm 安装 `@ycwlsoft/admin-core`，使用其中的布局（AdminLayout）、x-\* 组件、指令与工具函数。
- `packages/docs` 统一承载文档站与组件演示；不维护空白调试工程或重复测试文档页。
- **不要**在本仓库里写业务页面或调用官网接口（那属于 `ycwl-home-nuxt`）；本仓库只提供可复用的组件、布局、指令和工具。

## 目录结构（pnpm workspace）

```
vue-admin-core/
├── package.json            # 工作区根：release 脚本（scripts/release.js）
├── pnpm-workspace.yaml     # packages/*
├── uno.config.ts           # 根级 UnoCSS 配置
├── eslint.config.ts        # ESLint flat config
├── prettier.config.cjs     # Prettier 规则
└── packages/
    ├── admin-core/         # ★ 主包 @ycwlsoft/admin-core
    │   ├── index.ts        # 包入口：导出 layout / components / utils
    │   ├── components/     # x-* 组件（x-table、x-form、x-modal、x-editor…）
    │   ├── layout/         # AdminLayout 布局、菜单、导航栏、路由视图、主题
    │   ├── directives/     # v-auth、v-copy、v-debounce、v-longpress
    │   ├── utils/          # 工具：permission、bus、cacheUtil、themeUtil、regex 等
    │   ├── config/         # elementPlus、echarts、enums、table-config
    │   ├── types/          # 类型声明
    │   ├── resolver.ts     # unplugin-vue-components 解析器
    │   └── vite.config.ts  # 库模式多入口构建，产物在 dist/
    └── docs/              # VitePress 文档站及组件演示
```

## 常用命令

- 包管理器：**pnpm**（`packageManager` 为 pnpm@11.5.1），Node >= 20。
- 构建主包：`pnpm -F @ycwlsoft/admin-core run build`（内部执行 `vue-tsc --noEmit && vite build`）。
- 制品发布：GitHub Release 发布至 `https://npm.pkg.github.com`；凭据 Secret、权限和首次公开设置见仓库 `docs/ci.md`。CI 构建只上传 artifact，不会发布包。
- 文档站：`pnpm -F @ycwlsoft/docs run dev` / `run build`。
- 协议与组件配置测试：根目录 `pnpm test`。
- Lint / 格式化：`pnpm -F @ycwlsoft/admin-core run lint`、`run lint:fix`、`run format`。
- 版本发布：根目录 `pnpm release`（或 `release:minor` / `release:major`）。

## 编码约定

- 统一使用 `script setup lang="ts"`。
- **代码风格以 Prettier 配置为准**：单引号、无分号、2 空格缩进、`printWidth: 140`、`arrowParens: always`、行尾 `lf`。不要手动写成与此冲突的风格。
- 组件命名：组件目录以 `x-` 前缀（如 `components/x-table/`），对外组件名用 PascalCase（`XTable`）。
- 每个组件目录结构约定：`Xxx.vue`（实现）+ `index.ts`（导出/注册）+ `index.d.ts`（类型）。
- 新增组件必须同时更新 `components/index.ts`（供 `./components` 子路径导出）并在 `resolver.ts` 中登记，否则使用方无法按需自动引入。
- 新增工具函数放 `utils/`，并在 `utils/index.ts` 导出（`packages/admin-core/index.ts` 会 `export * from './utils'`）。
- 样式优先使用 UnoCSS（`presetWind3` + 图标 + typography，含 `flex-center` 快捷类）。复杂动画、伪元素、覆盖第三方组件时才写 scss。

## 权限相关（重要）

- `utils/permission.ts` 定义权限上下文接口 `AuthContextType`（`getPermissions()` / `getRoleKey()`），由**使用方项目注入**（`setupAuthContext`）。本库不关心权限数据来源。
- `directives/auth.ts` 提供的 `v-auth` 指令依赖该上下文；本次保留接口签名。今后更改权限语义必须同步类型、测试、迁移说明和版本，不能静默改变。

## 发布与兼容性

- `@ycwlsoft/admin-core` 是共享包，发布状态以 GitHub Packages 实际版本为准。使用方从 GitHub Packages 安装；任何导出（组件名、props、工具函数签名、子路径 exports）的变更都属于**破坏性变更**，需评估版本号并同步通知使用方。
- 3.0.1 已授权删除无效入口与旧协议；必须给出实际替代入口、同步声明和文档。后续同一大版本内遵守兼容性，不无依据删除公共能力。
- `package.json` 的 `exports` / `typesVersions` / `files` 三处联动，改动产物路径时必须同时更新。
- 不要随意改动构建、部署、CI 相关文件，除非任务明确要求。

## 修改前必须遵守

- 先阅读将被修改的组件与其直接依赖，确认现有实现和导出方式后再动手。
- 只在当前需求范围内修改，禁止顺手重构无关组件。
- 所有新增/修改的方法、关键逻辑与复杂模板块必须有简洁**中文注释**。
- 保持现有中文注释风格与命名习惯，不随意英文化已有业务命名。

## 明确禁止

- 禁止在本仓库塞入具体业务页面或后端接口调用。
- 禁止无理由引入新的 UI 框架、状态管理或请求库。
- 禁止未经版本说明和验证破坏公开导出；本次明确的 3.0.1 不兼容变更见文档站 `guide/migration-3.md`。
- 禁止提交 node_modules、dist、VitePress cache、tsbuildinfo 和个人 IDE 配置；.qoder/skills 不属于本库源码。已有误跟踪产物清理后不得重新加入。

## AI 执行检查清单

- 是否确认改的是组件库而非业务页面？
- 新增组件是否同步更新了 `components/index.ts` 与 `resolver.ts`？
- 是否遵循了 Prettier 风格（单引号、无分号、140 宽）？
- 是否同步了导出、声明、示例及迁移说明，且保持本次未调整的权限上下文？
- 是否为新增/修改的方法与关键逻辑补了中文注释？
