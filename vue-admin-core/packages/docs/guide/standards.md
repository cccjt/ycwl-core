# 前后端共同规范

规范唯一维护在仓库根目录 `docs/`，不在文档站复制第二份。AI 开始任务必须由项目根 AGENTS.md 显式引用共同入口。

| 文件                       | 内容                                                          |
| -------------------------- | ------------------------------------------------------------- |
| core/AGENTS.md             | 版本、阅读顺序、优先级、目录迁移                              |
| core/docs/frontend.md | 页面和 .d.ts 命名、DTO、路由、权限、API、表单和交付清单       |
| core/docs/backend.md  | Controller/Service/Mapper、Entity/Params/VO、事务、数据与配置 |
| core/docs/contract.md | Result、HTTP 状态、分页、ID/金额/时间、文件和请求号           |
| core/docs/workflow.md | 唯一方案矩阵、AI 执行、验证和消费项目接入                     |

前后端库和共同规范位于同一仓库，分别在 `vue-admin-core/`、`ycwlsoft_framework/` 和 `docs/`；共同规范随根仓库版本控制。消费项目必须引用相同版本的规范，不能只复制本机绝对路径。

页面规范保留 Nuxt 文件路由与普通 Vue Router 各自宿主约定，但同一项目只能有一个路由来源。旧业务项目未迁移时必须登记差异，不能自动套用新协议。
