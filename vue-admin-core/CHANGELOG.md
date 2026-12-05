# 任务记录

## 2026-12-05 14:52:00 | fix | 修正 isBlank 恒 false 的实现缺陷

- 需求：React 版修正该缺陷后，要求 Vue 版一并修掉，避免同一个工具函数在两端语义不一致。
- `packages/admin-core/utils/helper.ts`：`isBlank` 改为 `!isNotBlank(v)`，两者在任意输入下严格互为反向；
  Ref / computed 由 `isNotBlank` 统一解包，行为与旧实现一致。
- 判定口径：`''` / `'null'` / `'undefined'` / 空数组 / 空对象 / `null` / `undefined` / `false` 判空；
  数字转字符串后判断（`0` 不算空）；纯空白字符串不算空。
- 旧实现最后一行 `str === '' && !!str && str === 'null' && str === 'undefined'` 条件互斥、恒为 false，
  此前调用方若用 `isBlank` 表达「已填写」，实际一直走 false 分支，修正后会开始正确返回 true。
- 新增 `tests/helper.test.ts`（4 个用例）：正反对称性、空值边界、非空值、Ref/computed 解包。
- 影响面：`isBlank` 在本库内无调用点（`isNotBlank` 仅登记在 `resolver.ts` 的自动导入名单）；
  对外属于行为修正，消费项目升级后需自查是否依赖了旧恒定行为。
- 验证：`vue-tsc --noEmit` 通过；`pnpm test` 21/21（新增 4 个）。

## 2026-12-05 11:20:29 | chore | 配置 GitHub Packages 发布与根仓库 CI

- 将共同规范引用迁移到根仓库 `docs/`；本子项目作为 `cccjt/ycwl-core` 的一部分维护，不再描述为独立 Git 工作树。
- npm 包保留 `@ycwlsoft/admin-core`，配置 GitHub Packages registry 和仓库元数据；Release tag 与包版本校验后发布。
- CI 在 PR、main 更新和手动触发时测试、构建，并上传 npm tarball 与文档站 artifact；发布凭据仅从 Actions Secret 读取。
- 将按钮、容器和图标文档演示放入 VitePress `ClientOnly`，避免 GitHub Linux runner 的 SSR 栈溢出，同时保留客户端交互预览。
- 将 `.vitepress/config.mts` 和 theme 源码纳入根仓库跟踪，保证本地和 CI 的文档站配置一致。

## 2026-12-05 10:57:49 | chore | 移除 CODING 发布配置，改用 GitHub 制品流程

- 需求：库准备开源，删除旧 CODING 制品方案，后续使用 GitHub 在线构建制品。
- 改动：删除 `.npmrc`、`scripts/release.js`、`Jenkinsfile`；移除根 `package.json` 的 release 系列脚本，以及 admin-core 的 `publish:coding`、`release` 脚本。
- 文档：README、AGENTS 与快速开始不再引用 CODING 私有制品库，发布流程待 GitHub Actions 接入。
- 验证：复扫无 `publish:coding`、CODING 认证信息与发布令牌残留；pnpm 使用默认配置。

## 2026-11-28 00:54:37 | fix | 修复后端部署窗口内构建通知 502

- 需求：ycwlsoft-java 构建成功后通知未入库，Jenkins 日志显示 `curl: (22) ... error: 502`。
- 改动：通知请求体先写入临时文件，`curl` 增加 `--retry 20 --retry-delay 5 --retry-max-time 150`，等待后端应用重启完成后重试成功；请求体不再用 stdin，否则重试时无法重读。
- 验证：日志显示 502 发生在 00:40:34，而 home 通知在 00:39:53 正常入库；静态检查四份流水线通知段。

## 2026-11-28 00:26:09 | fix | 修复 Jenkins 构建结果通知被 bizKey 去重丢弃

- 需求：流水线构建结束后收不到结果消息。
- 改动：`bizKey` 由固定的 `JOB_ID` 改为每次构建唯一的 `BUILD_TAG`（缺失时回退 `JOB_NAME-BUILD_NUMBER`）；`curl` 增加 `-f` 并打印失败退出码，避免通知失败被 `|| true` 静默吞掉。
- 验证：调用生产 `/api/notify/send` 返回 200；生产库确认修复前仅有一条 coding 通知（`biz_key=7054916`）。

## 2026-11-27 23:47:30 | refactor | 统一 Jenkins 通知方法

- 需求：所有 Jenkinsfile 按 `sendCodingNotify` 统一构建结果通知格式。
- 改动：使用成功/失败回调，正文包含容器名（无容器配置时回退项目名）和秒/分秒耗时；令牌仍由安全环境变量提供，不做前置非空检查。
- 验证：静态检查四份流水线的通知调用和字段；`git diff --check` 通过。

## 2026-11-27 23:37:21 | fix | 移除通知发送前置校验

- 需求：通知发送前不检查 `YCWL_NOTIFY_TOKEN` 与 `taskId`。
- 改动：移除令牌与构建 ID 的非空判断，通知仍按原字段发送；HTTP 请求失败仍记录退出码。
- 验证：静态确认前置判断已删除，`git diff --check` 通过。

## 2026-11-27 23:36:00 | chore | 移除 Jenkins 邮件通知片段

- 需求：清除所有 Jenkinsfile 中的邮件通知配置。
- 改动：删除已注释的失败邮件通知示例及其邮件发送配置；保留 HTTP 构建结果通知。
- 验证：搜索所有 Jenkinsfile 确认无邮件通知配置；`git diff --check` 通过。

## 2026-11-27 23:26:00 | feat | Jenkins 构建结果发送通知

- 需求：所有使用 Jenkinsfile 的项目在流水线结束时通知编译/构建结果。
- 改动：新增 `post always` 通知，标题固定为「固定值coding ci 通知」，`type=task`、`source=coding`，成功 `level=1`、非成功 `level=2`，`bizKey` 使用 Jenkins `BUILD_TAG`。
- 安全：令牌从 Jenkins 安全环境变量 `YCWL_NOTIFY_TOKEN` 读取，不写入仓库；未配置令牌或发送失败时在构建日志明确报错，不覆盖原构建结果。
- 验证：静态检查 Jenkinsfile 通知字段与结构；未在本地触发 Jenkins 构建或调用生产通知接口。

## 2026-11-16 21:59:32 | chore | 清理废弃文件并合并文档入口

- 需求：清理废弃、多余文件，整理合并，同时保留已确定的开发约定。
- 清理：移除 132 个受跟踪文件，包含 VitePress 构建产物 80 个、缓存 17 个、IDE 配置 11 个，以及重复演示/短文、未使用 DemoBox、空 vue3-test 配置和已完成计划。个人 IDE 配置仅解除跟踪，文件仍保留本地。
- 合并：12 份工具短文归入 utils/index.md，4 份指令说明归入 directives/index.md；文档开发说明归入仓库 README；组件演示归入各自正式说明页。
- 修正：移除未配置的 demo 容器语法、失效 useMessage 示例及虚构容器参数；按实际组件补齐有效示例，规范目录与 CI 说明同步实际情况。
- 防回流：补齐构建产物、VitePress 缓存、tsbuildinfo、IDE 和临时文件 ignore；历史决策保留在 CHANGELOG/Git，公共 API 和有效测试未删除。
- 验证：前端 17 项测试通过，VitePress 默认目录构建通过；共同规范及两库 24 份 Markdown 本地链接检查通过，已删除文件引用核对通过；构建生成物均被忽略。
- 边界：本次不修改运行时实现和版本（仍为 3.0.1），不重装依赖，不推送、不发布。共同维护规则当时位于 core/standards/workflow.md（现为 core/docs/workflow.md），外层规范不属于子库提交。

## 2026-11-16 21:05:13 | chore | 前后端标准库版本统一为 3.0.1

- 需求：用户指定前后端标准库统一升级到 3.0.1。
- 改动：主包 @ycwlsoft/admin-core 从 2.0.0 调整为 3.0.1；同步 AGENTS、README、安装示例、协议版本标注及文档导航，迁移页改名 migration-3.md。
- 约定：共同规范及消费项目 AGENTS 模板同步 3.0.1；保留历史变更记录中的原版本。此次仅统一版本和文档，协议继续为 code/msg/data、分页请求 page/size。
- 验证：既有前端 17 项测试全部通过；VitePress 文档构建通过；npm pack dry-run 确认制品版本 3.0.1，与后端 Maven 版本一致。
- 交付：仅本地提交，不推送、不发布；共同规范仍位于外层 core，未纳入子库 Git 提交。

## 2026-11-16 18:37:54 | chore | 将完整前端仓库迁移至 core

- 需求：用户明确要求代码也移入 core 目录。
- 迁移：完整仓库（含 .git、分支、依赖、本地文件）由工作区 vue-admin-core 移至 core/vue-admin-core；移动前后 HEAD 与 Git 配置哈希一致。
- 引用：更新本库 AGENTS、README 和文档规范页，指向 ../AGENTS.md、../standards/（现 ../docs/）；工作区/core 总览同步实际目录。
- 本地依赖：修复文档 workspace 绝对链接、694 个生成工具脚本及 pnpm 路径缓存；未重装或改变依赖版本，生成文件不纳入 Git。
- 验证：新目录前端 17/17 测试、消费端类型、主包与文档构建通过；检查规范链接、Git 历史和旧目录为空。
- 边界：pnpm 11 默认检测既有依赖与清单不同步会尝试重装，无交互执行中止；验证时仅进程内设置 pnpm_config_verify_deps_before_run=warn，未持久修改项目配置。旧空目录因进程占用暂不能删除，需要编辑器切换新路径后清理。
- 交付：仅本地提交目录引用和记录，不合并仓库、不推送、不发布。

## 2026-11-16 18:17:29 | refactor | 2.0 后台标准库与 AI 开发规范统一

- 需求：多个项目使用唯一方案；保留并扩展原 AGENTS 页面、Controller/Service/数据规范；用户指定共同规范放 core，明确无需旧项目兼容，并要求短字段分页及 code/msg/data。
- 协议：新增 createAdminHttp、ApiResult、PageQuery、PageResult、FrameworkError；成功 code=0，JSON code/msg/data，分页请求 page/size，响应 list/total/page/pageSize；HTTP 状态与业务码独立，取消原样传播，不重试写请求，raw 保留文件/文本响应。
- 组件：XTable 与图片选择器统一分页；表格克隆列配置、替换动态筛选、保留真实 expose，删除失效 CRUD 类型；修正表单/搜索/图片类型；Resolver 采用实际组件白名单；删除根空 install/default 导出。
- 版本：主包 2.0.0；Axios 声明统一 1.15.0、pnpm 11.5.1。原 core node_modules 尚为 Axios 1.14，最终契约测试显式使用工作区 1.15；未重装全部依赖或声称全部升级最新。
- 规范：D:/project/ycwlsoft.com/core/AGENTS.md 与 standards 下前端、后端、接口、AI 工作流为唯一共同来源；详细规定页面同名 .d.ts、API types.d.ts、路由、请求、分层和数据命名；两个库 AGENTS 均已接入，未移动仓库。core 当前未建立 Git 仓库，规范不包含在本仓库提交内。
- 文档：纠正不存在的 XLayout/XDict、请求和工具入口、指令名/参数，新增实际 XTable/XForm 示例、初始化及 2.0 迁移清单；文档站删除无效注册与导航。
- 后端配套：另仓库同步 Result.msg、BasePageParam.page/size、MyBatisUtils；原 getPage() 构建方法改 buildPage()；后端变更与测试记录见其 CHANGELOG。
- 验证：Vitest 17/17；vue-tsc 库与消费端 fixture 通过；受影响文件 ESLint 无错误/警告；Vite 库构建、VitePress SSR 文档构建通过；npm pack dry-run 确认新增运行时及类型文件。后端 Maven verify 91/91。独立审查发现 VXE 初始化示例缺失，已修正。
- 边界：文档构建保留 Sass legacy API/体积提示；未做真实业务端/Redis/数据库集成或完整浏览器流程；沿用现有 strictFunctionTypes=false，旧布局严格函数类型问题未扩大处理；旧编辑器 AI、加密、WebSocket 和部分历史组件治理见迁移页。
- 交付：仅本地提交，不推送、不发布；构建产物不纳入变更。

## 2026-11-16 15:51:57

- 类型：chore（评估记录）
- 需求：评估旧后台 Vue 核心库在后续主要由 AI 编写代码的情况下，哪些能力需要废弃、保留或升级。
- 改动：仅新增本次评估记录，未修改组件实现、依赖版本、构建配置或发布契约。
- 评估：优先修复文档、类型声明与运行时接口不一致的问题；保留布局、权限和复杂表格能力；建议逐步弃用占位组件、低价值包装，拆分聊天协议、编辑器 AI 改写流程及旧加密协议；依赖升级前先统一声明并建立消费端验证。
- 验证：核对组件源码、导出、依赖、文档和官方迁移资料；尝试运行不生成产物的 vue-tsc 检查，未通过。部分布局文件当前读取被拒绝，检查报 TS6053；额外关闭 composite 后的检查还报 TS2209，不能据此断言原构建命令必然出现相同错误。未执行完整构建或发布，未完成所有消费项目的使用量统计。
