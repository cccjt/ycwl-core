# 3.0.1 升级与能力取舍

3.0.1 是不兼容升级，目标为后端框架 3.0.1。未迁移的业务后端不能只升级 npm 包。发布和消费项目迁移需另外执行，本次源码修改不代表已发布。

## 已统一

| 旧做法/入口                                      | 3.0.1 唯一方式                                             |
| ------------------------------------------------ | -------------------------------------------------------- |
| 各项目复制 Axios 拦截器、猜 success/code/message | createAdminHttp；HTTP 2xx 且 code=0；code/msg/data       |
| records 分页                                     | 请求 page/size，响应 list/total/page/pageSize            |
| 页码字符串、任意大小分页                         | createPageQuery 校验整数；size 1..200                    |
| 空壳根 default install                           | 删除；命名导入或 YcAdminCoreResolver                     |
| 文档中的 YcwlsoftAdminCoreResolver               | @ycwlsoft/admin-core/resolver 的 YcAdminCoreResolver     |
| 任意 X 前缀组件被解析                            | 仅真实组件白名单，包含 AdminLayout                       |
| XTable 空 deleteData、未实现 CRUD 声明           | 删除；业务 API 完成后 reload；高级操作通过 Ref           |
| XTable setParams 累加条件                        | 替换全部动态条件，固定条件在 options.params              |
| XTable 修改传入 columns                          | 克隆后补插槽/操作列，不污染共享配置                      |
| XTable 可自定义 proxyConfig 协议                 | getPageApi 统一适配，不开放第二套协议映射                |
| PageResultType、旧表格 CRUD/Schema 类型          | PageResult、XTableOptionsType、TableColumn、XTableExpose |
| XForm.api、虚构 formItems/formData/submit        | 删除无效声明；schema/model + 实际 expose                 |
| 图片选择器 records、缺失 props 类型文件          | 标准 `PageResult<FileType>`；真实组件 props 类型         |
| useMessage、cacheUtil 等错误文档入口             | 实际命名导出 message、cache、pageStart/pageDone          |
| 前后端规范散落/相互矛盾                          | core 共同规范 + 库内 AGENTS + 业务扩展                   |

XForm.getFormData 返回对象；模板 ref 的 formModel 已解包。XTopSearch 使用 schemas，search 事件传筛选对象及可选 reset 标志。旧 VxeCrudSchema/VxeAllSchemas 等并无配套实现，不再作为公共方案。

Axios peer 声明统一为 1.15.0，pnpm 声明统一为 11.5.1。其余依赖没有宣称“全部升级到最新版”；本次优先统一契约和可验证接口，不同时引入另一套 UI/状态/请求框架。

## 保留与后续处理边界

- 保留 AdminLayout、权限上下文、VXE 表格、表单、上传、编辑器、公共主题和有跨项目价值的助手，不根据库内调用次数删除外部 API。
- 原有前端加密工具、WebSocket 业务格式、编辑器 AI 协议仍存在，但不是新项目标准方案；必须先盘点实际消费再独立处理，不能复制到新页面。
- XText 等占位/低价值包装暂保留，新增页面不依赖其占位能力。此次没有无依据删除外部可能调用的所有工具。
- XModal 的既有关闭行为和缓存工具的浏览器生命周期约束未在此次重新设计，接入以真实代码为准，不声称全库每个历史组件已完成治理。

## 消费项目迁移顺序

1. 确认后端已采用新 Result/PageResult，而不是仍返回 records 的业务框架。
2. 更新库版本和锁文件；替换应用请求入口，接入真实认证头与唯一错误提示。
3. API 类型分离到资源.types.d.ts，分页模块返回已校验 PageResult；业务 code/HTTP status 分开处理。
4. 修改表格 API 和移除不存在的 expose 调用；清空筛选改为 setParams({}) + reload(true)。
5. 修正实际组件、工具、指令和 resolver 导入；移除根 app.use。
6. 根 AGENTS 引用 core 规范，按前端标准完善页面同名 .d.ts、路由名与 API 定义。
7. 验证错误、分页、取消、文件、长 ID 和金额精度，再部署。禁止在新库加入 records/list 双分支迁就旧项目。
