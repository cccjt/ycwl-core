# 前后端共同规范

规范唯一维护在 `D:/project/ycwlsoft.com/core`，不在文档站复制第二份。AI 开始任务必须由项目根 AGENTS.md 显式引用共同入口。

| 文件                       | 内容                                                          |
| -------------------------- | ------------------------------------------------------------- |
| core/AGENTS.md             | 版本、阅读顺序、优先级、目录迁移                              |
| core/standards/frontend.md | 页面和 .d.ts 命名、DTO、路由、权限、API、表单和交付清单       |
| core/standards/backend.md  | Controller/Service/Mapper、Entity/Params/VO、事务、数据与配置 |
| core/standards/contract.md | Result、HTTP 状态、分页、ID/金额/时间、文件和请求号           |
| core/standards/workflow.md | 唯一方案矩阵、AI 执行、验证和消费项目接入                     |

当前前后端库分别位于 core/vue-admin-core 和 core/ycwlsoft_framework；各库使用 ../AGENTS.md 引用共同规范。core 的文档需随该目录的管理方案纳入版本控制，当前不属于两个库的 Git 提交。其他机器必须取得相同版本的规范，不能只复制本机绝对路径。

页面规范保留 Nuxt 文件路由与普通 Vue Router 各自宿主约定，但同一项目只能有一个路由来源。旧业务项目未迁移时必须登记差异，不能自动套用新协议。
