# 开发指南

## 仓库结构与工具链

前端、后端和共同文档在 `cccjt/ycwl-core` 的同一 Git 仓库维护。`vue-admin-core/` 和 `ycwlsoft_framework/` 是子项目目录，不是独立 Git 工作树。

| 子项目 | 工具要求 | 版本来源 |
| --- | --- | --- |
| 前端 | Node.js 20+、pnpm 11.5.1 | `vue-admin-core/package.json` |
| 后端 | JDK 21+、Maven | `ycwlsoft_framework/pom.xml` |

修改前先读根目录 `AGENTS.md`、对应子项目的 `AGENTS.md` 和 `CHANGELOG.md`，并检查真实 package/POM、类型、调用方和测试。共同开发规则只在本目录维护。

## 前端

在 `vue-admin-core/` 执行：

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm -F @ycwlsoft/admin-core run build
pnpm -F @ycwlsoft/docs run build
```

主包为 `packages/admin-core`，文档站为 `packages/docs`。构建输出位于各自的 `dist/` 与 `.vitepress/dist/`；不要提交生成物、缓存或 `node_modules`。

## 后端

在 `ycwlsoft_framework/` 执行：

```sh
mvn clean verify
```

构建使用 Java 21，Maven 产物位于 `target/`，不要提交构建产物。

## 版本与发布约定

当前两库的发布版本必须分别从 `vue-admin-core/packages/admin-core/package.json` 和 `ycwlsoft_framework/pom.xml` 读取，不能从此文档推断远端已发布状态。发布一个 GitHub Release 时，其 tag 必须为 `vX.Y.Z`，且同时匹配前端包版本和后端 POM 版本；不一致时工作流会失败。

PR、main 分支更新和手动工作流只运行验证并上传 CI 制品，不发布包。Release 发布会将前端 npm 包发往 GitHub Packages、后端 Maven 包发往 GitHub Packages。操作权限和 Secret 配置见 [CI 与发布](ci.md)。

## 文档和安全

共同规范、开发说明、README、AGENTS 和 CHANGELOG 的有效链接要随目录变更同步更新。文档站中的 `guide/standards` 是保留的页面路由，不等于根目录的共同规范目录。

仓库只保存 Secret 的名称和配置说明，不保存 token、密码、私钥或个人认证文件。提交前检查 `git diff --check`、有效链接、测试输出和 GitHub Actions 日志；不要在日志或最终回复中打印 Secret 值。
