# 共同规范变更记录

## 2026-12-12 19:54:25 | chore | 精简压缩历史变更记录

- 需求：保留最近 5 条原文明细，更早记录按「月份 + 业务主题」合并压缩。
- 改动：仅整理本 CHANGELOG.md；前 5 条逐字保留，6 条旧记录重写为「历史摘要（旧记录合并）」，并新增本次任务摘要。
- 验证：对照 `git show HEAD:CHANGELOG.md` 确认前 5 条逐字一致、旧记录全部覆盖，并统计压缩前后行数与字节数。
- 边界：仅整理文档，未改任何代码，未提交、未推送、未部署。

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

## 历史摘要（旧记录合并）

### 2026-12

- **开发文档与制品发布**：`standards/` 更名 `docs/` 并保留 `/guide/standards` 路由；根仓库统一维护前后端，新增开发/CI 发布指南，GitHub Actions 在 Release 按 tag 发布 npm tarball、文档站与 Maven JAR，配置 GitHub Packages npm registry 与 Maven 发布目标，凭据仅用 GitHub Actions Secret/GITHUB_TOKEN、不入库（已复核无内嵌私钥或令牌）；组件演示 SSR 栈溢出改用 VitePress `ClientOnly`，`.vitepress/config.mts` 与 theme 纳入 Git 跟踪。
- **仓库 README**：新增用途、目录、规范入口、版本边界与验证命令；记录本地聚合目录、GitHub 源码快照与两子库独立 Git 历史（后续统一为单仓库维护）。

### 2026-11

- **清理过期副本与文档归档**：清理前端 132 个、后端 2 个受跟踪文件，生成物/缓存不再入库、IDE 配置仅解除跟踪；工具/指令合并为入口页、演示归入组件文档、开发命令归入 README，删除已被现行标准覆盖的旧设计（历史由 CHANGELOG/Git 保留）；workflow.md 增补文档职责、合并归档、删除前引用检查与生成物治理规则，页面/.d.ts/类型/路由/请求/Controller/Service/数据规范全部保留。
- **共同基线统一为 3.0.1**：按用户要求将 `@ycwlsoft/admin-core` 与 `com.ycwlsoft:springboot-framework` 源码版本统一为 3.0.1，同步 AGENTS、消费接入模板与两库文档，历史保留原版本；两库分别本地提交、未推送或发布，当时共同规范尚未纳入 Git。
- **代码迁入共同目录**：两个完整独立 Git 仓库移至 `core/vue-admin-core` 与 `core/ycwlsoft_framework`，保留 Git 历史、远程、分支与本地文件；更新 core/工作区总览/两库规范入口，共同标准位于 `core/standards`（现 `core/docs`），未复制正文或初始化外层 Git；修复前端本地依赖绝对路径，旧路径仅剩被进程占用的空目录、编辑器需切换后清理。
- **统一开发约定与协议**：保留既有页面及 Controller/Service/数据规则，扩展文件命名、同名 .d.ts、传输类型、路由、请求、表单、事务、Mapper/Entity 与 AI 验收流程；最终协议 `code/msg/data`、分页请求 `page/size`、响应 `list/total/page/pageSize`，目标版本 admin-core 2.0.0 / springboot-framework 0.1.0；规范在 core 唯一维护、两库经 AGENTS 引用，当时尚未迁移仓库或初始化 core Git。
