# YCWL Core

本仓库集中维护 YCWL 前后端共同开发规范、前端组件库和后端框架。开始任务前请先阅读 [AGENTS.md](./AGENTS.md)，再按需阅读对应规范和子库说明。

共同基线为 `@ycwlsoft/admin-core 3.0.1` 与 `com.ycwlsoft:springboot-framework 3.0.1`。这是源码目标版本，不代表制品已发布；使用前请核实实际制品库和消费项目依赖。

## 目录

| 路径 | 用途 |
| --- | --- |
| `docs/` | 前后端共同规范、开发流程和 CI/发布说明，唯一共同维护入口 |
| `vue-admin-core/` | Vue 3 后台组件库，包名 `@ycwlsoft/admin-core` |
| `react-admin-core/` | React 后台组件库（`@ycwlsoft/admin-core` 的 React 实现），包名 `@ycwlsoft/react-admin-core`，当前 `0.1.0` |
| `ycwlsoft_framework/` | Spring Boot 通用框架，坐标 `com.ycwlsoft:springboot-framework` |
| `ycwl-admin/` | 基于 `@ycwlsoft/admin-core` 的空白示意后台（新项目骨架模板） |
| `.github/workflows/` | 两库的构建、测试、CI 制品及 Release 发布 |
| `AGENTS.md` | 规范索引、适用范围与冲突处理规则 |
| `CHANGELOG.md` | 本仓库规范、流程和文档变更记录 |

## 开发约定

1. 先阅读根目录 [AGENTS.md](./AGENTS.md) 和本次相关的 [前端规范](./docs/frontend.md)、[后端规范](./docs/backend.md)、[接口契约](./docs/contract.md) 或 [执行验收规范](./docs/workflow.md)。
2. 具体实现以目标项目的实际 `package.json`、`pom.xml`、Controller、Params 和 VO 为准；规范中的资源名称仅作结构示例。
3. 共同规则只维护在 `docs/`；两个库与文档在此单一 Git 仓库中共同维护。
4. 完成文档、规范或代码变更后，在 [CHANGELOG.md](./CHANGELOG.md) 记录决定、影响范围及必要的迁移说明。

## 验证命令

前端组件库（在 `vue-admin-core/` 下执行）：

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

CI 在 PR、main 分支更新和手动触发时生成可下载的前后端构建制品；只有发布 GitHub Release 才会发布 npm/Maven 包。版本、权限、凭据和首次公开包设置见 [CI 与发布](./docs/ci.md)，开发命令见 [开发指南](./docs/development.md)。依赖、工具版本和详细工程约定以各子库的 `AGENTS.md`、`README.md` 及实际构建文件为准。

空白示意后台位于 [ycwl-admin/](./ycwl-admin/README.md)，由 `divona_admin_v1` 骨架精简而来：保留布局、登录、动态菜单、权限、请求层与表格/弹窗示例，业务代码已全部移除；数据为本地 mock，接入真实后端的方式见该项目 README。
