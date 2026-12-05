# 后端分层与数据开发规范

保留现有业务项目 AGENTS.md 的 Controller、Service、Mapper、Entity、Params、VO 约定；本文件补全跨项目规则。框架库与业务项目不同：框架不放业务表、接口路径和控制器；业务项目不复制框架基础设施。

## 层次、目录与命名

沿用目标业务模块包结构，不批量移动既有包。新能力归入已有领域模块；不另建 repository 层与 Mapper 并行。

| 对象 | 位置/后缀 | 职责 |
| --- | --- | --- |
| Controller | 项目已有 admin/applet/home 门面；UserController | 参数绑定、校验入口、调用 Service、返回 Result |
| Service 接口 | service/UserService | 声明领域能力、事务边界的入口 |
| Service 实现 | service/impl/UserServiceImpl | 业务规则、事务、授权数据范围、编排 Mapper |
| Mapper | mapper/UserMapper | 一实体一 Mapper，继承 BaseMapperX |
| Entity | entity/User | 持久化字段，不直接作为 HTTP 出入参 |
| 查询 Params | params/UserPageParams | 明确筛选与分页字段，继承框架 BasePageParam |
| 写入 Params | params/UserCreateParams、UserUpdateParams | 白名单可写字段和 Jakarta 校验 |
| 返回 VO | vo/UserVO、UserDetailVO、UserOptionVO | API 展示投影，避免 Entity 泄漏 |

类 PascalCase、字段/方法 lowerCamelCase、常量 UPPER_SNAKE_CASE。方法以领域动作命名，分页 getUserPage、详情 getUserDetail、创建 createUser；保留现有业务语义，不为统一外观重命名整套旧代码。

## Controller

- Controller 不直接访问 Mapper/数据库/Redis，不写查询 wrapper、事务或复杂业务判断；业务进入 Service。
- 使用已选定的依赖注入方式；现有业务项目 @Resource 规则继续保留，不在同一模块混入自建静态容器。
- @Valid/@Validated 与 Params 配合，不能用 Map<String,Object> 逃避类型。路径、query/body、必填/默认值写清。
- 返回 Result<T> 或 Result<PageResult<VO>>；下载、文本、SSE 直接使用对应响应，禁止再自动套 Result。
- 失败抛 ServiceException/适当异常，交统一异常处理；禁止每个 Controller catch Exception 然后返回 code=0 或吞掉异常。
- 认证和授权使用业务项目已经接入的统一机制。ycwlsoft-java 的 @Auth、@RouteId 属于业务应用扩展，不是 springboot-framework 提供的注解。
- 既有 @RouteId 只用于该项目支持的 {id} String 参数；其他路径变量明确 @PathVariable 名称。新项目没有解析器时使用标准 Spring 绑定，不凭空导入 @RouteId。
- 状态变更接口的 HTTP 动词与项目路由风格统一；禁止 GET 产生写副作用。接口变更同步 Params/VO/前端 API，不让前端猜路径。

## Service、事务与查询

- Controller 调 Service 接口，Mapper 只能在 Service/实现及明确的数据内部组件中使用；不让 Controller 横跨层。
- 业务失败和数据不存在明确区分；异常消息面向用户，不暴露 SQL、堆栈、令牌或内部地址。
- 事务覆盖完整数据库业务操作；明确回滚条件，避免 Spring 自调用导致事务失效。外部调用、消息和数据库一致性按业务设计，不靠扩大事务掩盖。
- 查询优先 BaseMapperX 与 LambdaQueryWrapperX/MyBatis-Plus Lambda；不拼接用户输入 SQL。原有禁止手写 SQL 的项目规则保留，框架助手扩展需集中实现、参数化和测试。
- 排序只接受外部字段到持久化列的服务端白名单映射；分页统一 BasePageParam → PageResult。
- 批量操作先校验 ID 集合、数据权限与空集合语义；严禁空集合触发全表删除/更新。
- 唯一性与幂等不能只靠先查询后插入；数据库约束与事务是最终保障。@Idempotent 是防重复提交，不等于持久业务幂等。
- 分布式锁统一 Redisson/@RedisLock，规定锁键、等待和释放；不得自行用 Redis set/get 模拟另一套锁。

## Entity、DTO 与数据库

- 既有业务项目 BaseEntity<T>、@TableName(autoResultMap=true)、SchemaIndexes、JSON JacksonTypeHandler 等组织规则保留；它们是否由项目提供必须查实际依赖，不能认为本框架自动提供全部类。
- Entity 不直接序列化到前端；密码、令牌、内部审计字段通过 VO 白名单隔离。创建和更新的复制采用显式映射，不能把整个请求随意复制到实体。
- ID 在内部可以 Long，HTTP DTO/VO 的长 ID 显式 String。分页数量是数字；金额 BigDecimal 通过统一 Jackson 输出字符串。
- 持久化时间采用 UTC，使用框架 Clock/填充方案；业务日期明确时区。不得每个服务自行修改 ObjectMapper 或全局时区。
- 表/列命名沿用目标项目迁移方案；索引、唯一约束、默认值、非空、软删除和租户隔离必须随模型一起设计。
- Mapper 一实体一个，复杂投影使用专用 VO，不堆到万能 Map。公共字段和 JSON 列处理必须有数据读写验证。

## 配置、工具、缓存与日志

- 引用框架自动装配，不扫描 com.ycwlsoft.framework 包，不复制 Configuration 类。新增可选能力验证缺依赖时可启动。
- 参数通过统一配置前缀注入；环境地址、密钥、容量、超时、TTL 可配置，协议/JSON/锁实现不提供随意切换的多方案开关。
- Hutool 已覆盖的工具直接复用；本框架只保留内部约定与扩展。不得在每个项目新建一套 DateUtils/JsonUtils/RedisUtils。
- JSON 统一 Jackson，禁止 FastJSON 并行处理接口协议。
- RedisUtil 构造注入，使用统一命名空间和 TTL，缓存类型来自可信显式声明；不接受缓存内容指定 Java 类。
- 日志沿用 Boot 结构化方案、请求号和异步上下文传播；禁止打印认证头、完整请求体、敏感查询参数。后台请求号与前端报障号对应。
- XSS 只在明确富文本边界按统一助手清洗，不全局改写所有请求。
- Java 21、Spring Boot 3.x 是当前约束；版本以 pom.xml 为准，不照抄工作区旧总览里的 Java 17/Boot 3.4。

## 旧业务项目的明确边界

ycwlsoft-java 当前未依赖新框架，其 BasePageParams、RecordsVO/ListPageVO、认证注解等不能直接作为新框架范例。原有业务项目 AGENTS 保留，迁移时逐一核对导入和 HTTP 返回，并同步消费端。禁止仅替换包名就声称标准化完成。

每次后端需求交付需包含 Controller、Params/VO、Service、Mapper/Entity 的实际必要变更，以及前端 API/type 对齐、事务/权限/空集合/异常/分页边界验证。库内部不新增示例业务控制器充当实现。
