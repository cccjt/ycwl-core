# YCWL Core

本仓库集中维护 YCWL 前后端共同开发规范，并保存前端、后端标准库的源码快照。开始任务前请先阅读 [AGENTS.md](./AGENTS.md)，再按需阅读对应规范和子库说明。

共同基线为 `@ycwlsoft/admin-core 3.0.1` 与 `com.ycwlsoft:springboot-framework 3.0.1`。这是源码目标版本，不代表制品已发布；使用前请核实实际制品库和消费项目依赖。

## 目录

| 路径 | 用途 |
| --- | --- |
| `standards/` | 前后端页面、接口契约、后端分层和 AI 执行规范，唯一共同维护入口 |
| `vue-admin-core/` | Vue 3 后台组件库源码快照，包名 `@ycwlsoft/admin-core` |
| `ycwlsoft_framework/` | Spring Boot 通用框架源码快照，坐标 `com.ycwlsoft:springboot-framework` |
| `AGENTS.md` | 规范索引、适用范围与冲突处理规则 |
| `CHANGELOG.md` | 共同规范和本仓库文档的变更记录 |

## 开发约定

1. 先阅读根目录 [AGENTS.md](./AGENTS.md) 和本次相关的 [前端规范](./standards/frontend.md)、[后端规范](./standards/backend.md)、[接口契约](./standards/contract.md) 或 [执行验收规范](./standards/workflow.md)。
2. 具体实现以目标项目的实际 `package.json`、`pom.xml`、Controller、Params 和 VO 为准；规范中的资源名称仅作结构示例。
3. 共同规则只维护在 `standards/`。前端或后端库的正式代码修改和发布仍在各自独立仓库完成；此处的库目录是源码快照，不合并或替代各库的 Git 历史。
4. 完成文档或规范变更后，在 [CHANGELOG.md](./CHANGELOG.md) 记录决定、影响范围及必要的迁移说明。

## 验证命令

前端组件库（在 `vue-admin-core/` 下执行）：

```sh
pnpm test
pnpm -F @ycwlsoft/admin-core run build
pnpm -F @ycwlsoft/docs run build
```

后端框架（在 `ycwlsoft_framework/` 下执行，需要 JDK 21+）：

```sh
mvn clean verify
```

以上是源码验证命令，不会发布 npm 包或 Maven 制品。依赖、工具版本和详细工程约定以各子库的 `AGENTS.md`、`README.md` 及实际构建文件为准。
