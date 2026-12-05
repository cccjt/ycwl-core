# 共同规范变更记录

## 2026-12-05 14:23:19 | chore | 完成 3.0.1 两库发布核验

- 通过浏览器创建具备 `write:packages` 的 classic PAT，并写入仓库 Actions Secret `YCWLSOFT_GITHUB_PACKAGES_TOKEN`；token 仅在浏览器会话中短暂中转，未写入聊天、仓库文件或持久存储。
- 重跑前端发布失败任务成功；`@ycwlsoft/admin-core@3.0.1` 已在 `ycwlsoft` 组织 Packages 页面确认。
- `com.ycwlsoft:springboot-framework:3.0.1` 的 JAR/POM 已在 `cccjt/ycwl-core` Packages 页面确认；重建 Release 后的重复部署因同版本不可覆盖返回 409，首次发布已成功。
- `v3.0.1` Release 与标签已指向修复提交 `3660e40`。

## 2026-12-05 13:54:50 | fix | 修复前端 Release 发布路径

- 修正 `.github/workflows/frontend.yml` 中 npm 发布参数：tgz 路径增加 `./` 前缀，避免 npm 将 `artifacts/xxx.tgz` 解析为 GitHub 仓库简写而走 ssh `ls-remote` 失败。
- 首次 v3.0.1 Release 的后端 Maven 发布成功，前端 npm 发布因上述路径问题，以及仓库尚未配置 `YCWLSOFT_GITHUB_PACKAGES_TOKEN`，未能完成。
- 将 `v3.0.1` 标签移动到修复后的提交并重建 Release；待仓库配置具备 `write:packages` 且授权 `ycwlsoft` 组织的 PAT 后重跑前端发布。

## 2026-12-05 12:56:58 | refactor | ycwl-admin 重建为空白示意后台

- 按需求将 `ycwl-admin` 从两页示例重建为 `divona_admin_v1` 骨架精简版：保留登录、动态路由/菜单、`v-auth`、主题、`createAdminHttp` 请求层与 AdminLayout。
- 移除 divona 全部业务页面、接口、资源与业务依赖；新增工作台、用户管理、角色管理三个通用示例页与本地 mock 数据。
- 修复 link: 组件库被 AutoImport 注入导致的构建失败；Element Plus 改为按需组件 + 全量样式，消除重复注册告警。
- 更新根 README、AGENTS 对 `ycwl-admin` 的定位说明。

## 2026-12-05 12:30:34 | chore | 提交示例后台并发布 3.0.1 两库

- 提交新增的 `ycwl-admin/` 示例后台，以及根 `AGENTS.md`、`README.md`、`CHANGELOG.md` 的目录索引更新。
- 创建并推送 `v3.0.1` 标签，发布 GitHub Release，以触发 `@ycwlsoft/admin-core@3.0.1` 与 `com.ycwlsoft:springboot-framework:3.0.1` 的 GitHub Packages 发布流程；两库源码版本均为 3.0.1，本次未改动库源码。
- 发布凭据仅使用本机 Git 凭据与 GitHub Actions Secret，不写入仓库；Release 发布后可到仓库 Actions 与 Packages 页面核对结果。

## 2026-12-05 12:11:42 | feat | 新增 admin-core 示例后台项目

- 在仓库根目录新增 `ycwl-admin/`，作为独立 Vue 3 + Vite 消费应用，使用本地 `vue-admin-core` 源码链接，避免假设 3.0.1 已发布。
- 提供工作台和成员管理示例，展示 AdminLayout、XContainer、XTable、XModal 及主题/路由接入；成员数据仅为本地 mock，不新增虚构后端接口。
- 更新根 AGENTS 与 README 项目目录索引；应用启动、依赖准备和版本边界见 `ycwl-admin/README.md`。

## 2026-12-05 11:20:29 | chore | 整合开发文档与 GitHub 制品发布

- 将共同规范目录从 `standards/` 改名为 `docs/`，统一更新有效路径引用；保留文档站的 `/guide/standards` 页面路由。
- 新增开发和 CI/发布指南；根仓库作为前后端统一维护仓库，GitHub Actions 构建并上传 npm tarball、文档站和 Maven JAR，GitHub Release 按 tag 版本发布。
- 配置前端 GitHub Packages npm registry 与 Maven GitHub Packages 发布目标；使用 GitHub Actions Secret/GITHUB_TOKEN，不将凭据写入仓库。
- 复核两库源码和配置中的私钥、常见令牌、URL 内嵌凭据及凭据文件名模式；未发现需要删除的值或文件。
- 首次远端 CI 暴露组件演示 SSR 栈溢出，将按钮、容器和图标实时预览改为 VitePress `ClientOnly` 渲染，保留客户端示例。
- 将 VitePress `.vitepress/config.mts` 与 theme 源码纳入 Git 跟踪，确保同步工作树和 CI 使用同一文档主题。

## 2026-12-05 11:18:21 | docs | 新增核心仓库 README

- 新增仓库用途、目录说明、规范入口、版本边界和验证命令。
- 更新仓库管理说明，记录当时的本地聚合目录、GitHub 源码快照和两个子库的独立 Git 历史（后续统一为单仓库维护）。

## 2026-11-16 21:59:32 | chore | 清理过期副本并统一文档维护位置

- 清理前端 132 个、后端 2 个受跟踪文件；生成物/缓存不再入库，个人 IDE 配置仅解除跟踪。
- 前端工具、指令短文分别合并为入口页，演示归入组件文档，开发命令归入 README；两库已完成且被现行标准覆盖的旧设计/计划删除，历史由 CHANGELOG/Git 保留。
- workflow.md 增加文档职责、合并归档、删除前引用检查和生成物治理规则；保留全部页面、.d.ts、类型、路由、请求、Controller/Service/数据规范。
- 验证：前端 17 项测试、文档构建、24 份 Markdown 本地链接与忽略规则检查通过。运行时与版本 3.0.1 未改，两个库独立本地提交，不推送或发布。

## 2026-11-16 21:05:13 | chore | 前后端共同基线统一为 3.0.1

- 按用户要求，将 admin-core 与 springboot-framework 的源码版本统一为 3.0.1。
- 同步本目录 AGENTS、消费项目接入模板及两库当前文档；历史记录保留原版本。
- 验证：前端 17 项测试、文档构建和 npm 打包版本检查通过；后端 clean verify 91 项测试通过并生成 3.0.1 JAR。
- 两个库分别本地提交，未推送或发布；共同规范仍未纳入 Git。

## 2026-11-16 18:37:54 | chore | 前后端代码迁入共同目录

- 按用户要求将两个完整独立 Git 仓库移至 core/vue-admin-core 与 core/ycwlsoft_framework，保留 Git 历史、远程配置、分支和本地文件。
- 更新 core、工作区总览和两库规范入口；共同标准当时位于 core/standards（现为 core/docs），未复制正文或初始化外层 Git 仓库。
- 修复前端本地依赖绝对路径；前端 17 项测试、类型及库/文档构建通过，后端新路径 clean verify 91 项通过。
- 旧路径仅剩被进程占用的空目录，不再包含源码或 .git。编辑器需切换到新路径后清理。
- 验证沿用既有依赖；pnpm 默认自动重装因无交互中止，临时使用 warn 模式完成验证，未修改长期配置。

## 2026-11-16 18:17:35 | feat | 建立前后端统一开发约定

- 保留既有 AGENTS 中页面及 Controller/Service/数据规则，并扩展文件命名、同名 .d.ts、传输类型、路由、请求、表单、事务、Mapper/Entity 和 AI 验收流程。
- 最终协议：code/msg/data；分页请求 page/size，响应 list/total/page/pageSize。目标版本 admin-core 2.0.0 / springboot-framework 0.1.0。
- 规范在本目录唯一维护，两个库通过 AGENTS 引用。当前未迁移仓库，也未为 core 初始化 Git；后续统一管理时纳入版本控制。
- 两库验证结果见各自 CHANGELOG；本次未发布、不推送。