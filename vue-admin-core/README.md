# YCWL 后台标准库

`@ycwlsoft/admin-core` 统一后台的组件、配置、请求协议和公共助手，配合 `springboot-framework` 使用。前后端源码版本均为 **3.0.1**；GitHub Release 工作流将制品发布到 GitHub Packages，远端是否已有该版本以 Packages 页面为准。

## 文档入口

- [共同 AI 规范](../AGENTS.md)：前后端命名、类型、路由、请求和分层约定的唯一来源。
- [本库工程约定](AGENTS.md)：组件、导出、类型声明和构建要求。
- [快速接入](packages/docs/guide/index.md)、[3.0.1 迁移](packages/docs/guide/migration-3.md)。
- [组件](packages/docs/components/index.md)、[工具](packages/docs/utils/index.md)、[指令](packages/docs/directives/index.md)。

## 开发与验证

在仓库根目录安装依赖后执行：

```sh
pnpm install
pnpm test
pnpm -F @ycwlsoft/admin-core test:types
pnpm -F @ycwlsoft/admin-core build
pnpm -F @ycwlsoft/docs dev
pnpm -F @ycwlsoft/docs build
```

主包位于 packages/admin-core；文档与组件演示统一位于 packages/docs。原 vue3-test 仅有空配置，已删除；不维护第二个空示例工程。

文档主题 .vitepress/theme/index.ts 只注册实际演示所需的组件，浏览器专用组件不直接进入 SSR。每个组件保留一个文档页，演示与说明放在一起；使用普通 Markdown 代码块和已注册组件，不使用未配置的 demo 容器。新增页面同步 .vitepress/config.mts 导航或入口页链接。

文档构建输出为 packages/docs/.vitepress/dist，主包构建输出为 packages/admin-core/dist；产物、缓存和个人 IDE 配置均不纳入 Git。构建命令见 AGENTS.md；CI artifact 与 Release 发布规则见根仓库 [CI 文档](../docs/ci.md)。

共同规范位于根仓库 `docs/`，两个库与文档在同一 Git 历史维护。业务页面与 API 留在消费项目；历史决策查看 CHANGELOG 和 Git，不保留与当前规范冲突的已完成计划副本。
