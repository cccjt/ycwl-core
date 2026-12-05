# YCWL Admin 示例后台

这是位于统一仓库根目录的 Vue 3 + TypeScript + Vite 示例消费应用，演示如何使用 `@ycwlsoft/admin-core` 3.0.1。

## 共同规范

- 页面、路由、类型和请求约定以仓库根目录 [../AGENTS.md](../AGENTS.md) 与 [../docs/frontend.md](../docs/frontend.md) 为准。
- 使用库公开导出与实际类型；组件 props、事件和方法以 `vue-admin-core/packages/admin-core` 的实现及声明为准。
- `vue-admin-core` 目前作为源码项目维护，`ycwl-admin` 通过本地 `link:` 依赖引用；不能假定 GitHub Packages 已发布该版本。
- 当前示例只使用本地 mock 数据，不连接业务后端，也不代表生产认证或权限配置。
- 不复制 `divona_admin_v1` 的旧版依赖、业务接口或项目配置；只参考其后台应用组织方式。

## 开发

在仓库根目录执行：

1. 先安装 `vue-admin-core` 工作区依赖并构建 `@ycwlsoft/admin-core`，命令见本目录 [README.md](./README.md)。
2. 在本目录执行 `pnpm install`、`pnpm dev`。
3. 提交前执行 `pnpm build`，并在 [CHANGELOG.md](./CHANGELOG.md) 记录项目变更。
