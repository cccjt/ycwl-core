# YCWL Core

YCWL 后台与官网的**共同基础设施仓库**：一个仓库同时维护前后端共同开发规范、双端后台组件库和后端通用框架，
让接口协议、组件行为与发布流程在三处只维护一份，避免"规范写在文档、实现各写一遍"。

- **范围**：Vue 与 React 两套后台组件库（同一套组件名与协议）、Spring Boot 通用框架、空白示意后台、共同规范。
- **边界**：这里不放业务模块与业务页面；业务实现留在各业务仓库，通过安装组件库与框架复用能力。
- **组织方式**：单一 Git 仓库共同维护（子目录不是独立工作树），CI 负责构建制品，Release 才发布 npm/Maven 包。

## 包含内容

| 路径 | 用途 | 产出物 |
| --- | --- | --- |
| `docs/` | 前后端共同规范、开发流程、CI/发布说明，唯一共同维护入口 | — |
| `vue-admin-core/` | Vue 3 后台组件库（pnpm workspace，含文档站） | npm `@ycwlsoft/admin-core` |
| `react-admin-core/` | React 后台组件库，`@ycwlsoft/admin-core` 的 React 实现（单包） | npm `@ycwlsoft/react-admin-core` |
| `ycwlsoft_framework/` | Spring Boot 通用框架（配置、工具、异常处理） | Maven `com.ycwlsoft:springboot-framework` |
| `ycwl-admin/` | 基于 `@ycwlsoft/admin-core` 的空白示意后台（新项目骨架模板） | 骨架源码 |
| `.github/workflows/` | 组件库与框架的构建、测试、CI 制品及 Release 发布 | CI 制品 |
| `AGENTS.md` | 规范索引、适用范围与冲突处理规则 | — |
| `CHANGELOG.md` | 本仓库规范、流程和文档变更记录 | — |

## 版本基线

| 子库 | 版本 | 技术栈 |
| --- | --- | --- |
| `@ycwlsoft/admin-core` | 3.0.1 | Vue 3.5 + Element Plus 2.13 + vxe-table |
| `@ycwlsoft/react-admin-core` | 0.1.0 | React 19 + Ant Design 5 + react-router 7 |
| `com.ycwlsoft:springboot-framework` | 3.0.1 | Spring Boot 3.5 + Java 21 |

以上是**源码目标版本**，不代表制品已发布；使用前请核实实际制品库与消费项目的依赖。

## 共同底线

1. **返回协议**：统一 `{ code, msg, data }`，仅 `code === 0` 为成功；`data` 为 `null` 是合法值。
2. **分页协议**：请求 `page` / `size`（对齐 Java `Integer` 与 `BasePageParam` 限制），响应 `list` / `total` / `page` / `pageSize`；不接受 `records` 等旧字段。
3. **双端一致**：Vue 与 React 组件库的组件名、核心方法名（`XTable.reload`、`XForm.setValues` 等）必须一致，UI 基座可以不同。
4. **变更同步**：协议或命名调整必须后端、Vue 库、React 库同一需求内同步，不允许单端先行。
5. **权限**：前端只控制可见性，权限与数据范围必须由后端校验。

## 从这里开始

1. 任务前先读根目录 [AGENTS.md](./AGENTS.md)：规范索引、适用范围、冲突处理。
2. 按需读本次相关的 [前端规范](./docs/frontend.md)、[后端规范](./docs/backend.md)、[接口契约](./docs/contract.md) 或 [执行验收规范](./docs/workflow.md)。
3. 具体实现以目标项目的实际 `package.json`、`pom.xml`、Controller、Params 和 VO 为准；规范中的资源名称仅作结构示例。
4. 完成文档、规范或代码变更后，在 [CHANGELOG.md](./CHANGELOG.md) 记录决定、影响范围及必要的迁移说明。

## 验证命令

Vue 组件库（在 `vue-admin-core/` 下执行）：

```sh
pnpm test
pnpm -F @ycwlsoft/admin-core run build
pnpm -F @ycwlsoft/docs run build
```

React 组件库（在 `react-admin-core/` 下执行）：

```sh
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

后端框架（在 `ycwlsoft_framework/` 下执行，需要 JDK 21+）：

```sh
mvn clean verify
```

## 发布与制品

CI 在 PR、main 分支更新和手动触发时生成可下载的前后端构建制品；只有发布 GitHub Release 才会发布 npm/Maven 包。版本、权限、凭据和首次公开包设置见 [CI 与发布](./docs/ci.md)，开发命令见 [开发指南](./docs/development.md)。依赖、工具版本和详细工程约定以各子库的 `AGENTS.md`、`README.md` 及实际构建文件为准。

## 空白示意后台

位于 [ycwl-admin/](./ycwl-admin/README.md)，由 `divona_admin_v1` 骨架精简而来：保留布局、登录、动态菜单、权限、请求层与表格/弹窗示例，业务代码已全部移除；数据为本地 mock，接入真实后端的方式见该项目 README。
