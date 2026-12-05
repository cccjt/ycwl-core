# YCWL Spring Boot 通用基础库

`com.ycwlsoft:springboot-framework:3.0.1` 为多个项目提供同一套 Web、日志、缓存和 MyBatis-Plus 约定，并补充 Hutool 未覆盖的组合操作。**Java 21、Spring Boot 3.5.16；本版包含不兼容调整，不提供旧 API 适配层。**

## 接入

业务工程使用 Spring Boot 3.5.16 的 parent/BOM 和 JDK 21，加入本库以及实际使用的 starter：

```xml
<dependency>
    <groupId>com.ycwlsoft</groupId>
    <artifactId>springboot-framework</artifactId>
    <version>3.0.1</version>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>
```

## GitHub Packages

发布坐标为 `com.ycwlsoft:springboot-framework`，当前源码版本见 `pom.xml`；远端是否已发布以 Packages 页面为准。消费项目从 GitHub Packages 获取时需配置仓库地址，并将认证放在本地 Maven `settings.xml` 或 CI Secret 中：

```xml
<repositories>
    <repository>
        <id>github</id>
        <url>https://maven.pkg.github.com/cccjt/ycwl-core</url>
    </repository>
</repositories>
```

`settings.xml` 中的 server id 必须为 `github`，用户名使用 GitHub 用户名，密码通过有 `read:packages` 权限的 token 提供。不要将包含凭据的 `settings.xml` 提交到仓库。发布使用根仓库 GitHub Release 工作流；构建、权限和 tag 规则见 [CI 文档](../docs/ci.md)。

无需扫描 `com.ycwlsoft.framework`，也无需手动 `@Import`。配置通过 `AutoConfiguration.imports` 注册，日志和执行器默认参数通过 `EnvironmentPostProcessor` 注册。不要再复制旧配置类到业务工程。

本库的第三方依赖均为 `optional/provided`，因此**消费方必须显式声明所选能力的依赖**；本库 POM 的版本属性不会自动管理消费方的直接依赖。Boot 管理的依赖沿用同版本 BOM，其他版本以以下组合为准：

| 能力 | 消费方依赖 |
| --- | --- |
| Web、JSON | `spring-boot-starter-web`，推荐同时加入 `spring-boot-starter-validation` |
| Hutool 助手 | `cn.hutool:hutool-all:5.8.48` |
| MyBatis-Plus 扩展 | `mybatis-plus-spring-boot3-starter:3.5.18`、`mybatis-plus-jsqlparser:3.5.18`、Hutool；数据库驱动由项目选择 |
| Redis | `spring-boot-starter-data-redis`、`jackson-datatype-jsr310` |
| 锁 | `redisson-spring-boot-starter:3.52.0`、`spring-boot-starter-aop`、Hutool；Redisson 3.52.0 配套 Spring Data Redis 3.5 |
| 防重复提交 | Redis、`spring-boot-starter-aop`、Hutool |
| Excel、Word | Hutool、`org.apache.poi:poi-ooxml:5.5.1`；旧 DOC 提取再加入 `poi-scratchpad:5.5.1` |
| PDF 提取 | `org.apache.pdfbox:pdfbox:3.0.8` |
| 富文本清洗 | `org.jsoup:jsoup:1.24.1` |
| 注册域名提取 | Hutool、`com.google.guava:guava:33.8.0-jre` |
| Markdown | `com.vladsch.flexmark:flexmark:0.64.8` 及本库 POM 列出的 13 个 `flexmark-ext-*` 模块 |
| 可选 Aspose 转换 | 项目自行提供 Aspose.Words 及许可证，本库不绑定商业依赖 |

自动装配按类路径、Web 类型及 DataSource/RedisConnectionFactory/RedissonClient 等 Bean 判断。没有 Redis、数据库依赖的 Web 工程可正常使用返回、异常和日志功能。引入相关 starter 后，其连接地址与连接行为仍由对应 starter 管理。

## 统一协议

- 成功：`{"code":0,"message":"","data":...}`，空数据仍保留 `data:null`。
- Controller 显式返回 `Result.success(data)`；业务失败抛 `ServiceException(code, message)`，默认 HTTP 400。
- 参数、校验、格式错误使用 HTTP 400；不存在 404；方法不支持 405；上传过大 413；内容类型不支持 415；系统异常 500。响应体仍为 Result。
- 系统异常始终返回“系统错误，请稍后重试”；堆栈只进入服务端日志。
- `Result.error(...)` 只是构造响应体，不会自动设置 HTTP 状态；需要失败状态时使用异常或 `ResponseEntity`。
- 文件、文本、SSE 等响应直接返回，不做全局二次包装。已提交的下载响应不追加错误 JSON。
- JSON 使用 Jackson；金额 `BigDecimal` 输出字符串；`Long` 保持数值，以保证分页数量等协议稳定。可能超出 JavaScript 安全整数范围的 **ID 在 API DTO 中定义为 String**，或在该字段显式配置字符串序列化，禁止全局混合转换 Long。
- 时间采用 ISO 格式、UTC；`Instant/OffsetDateTime` 表达时间点，`LocalDateTime` 本身无时区，仅在约定 UTC 的持久化字段中使用。公共 `Clock` 默认 UTC，可在测试注入固定时钟。

```java
@GetMapping("/items")
public Result<PageResult<ItemDto>> list(BasePageParam param) {
    var page = mapper.selectPage(param.getPage(), query);
    return Result.success(PageResult.from(page, ItemDto::from));
}
// 业务约束不允许操作时：
throw new ServiceException(1001, "当前状态不允许此操作");
```

## 配置基线

```yaml
spring:
  application:
    name: example-service
  profiles:
    active: dev
  # 连接配置沿用 Boot 标准 spring.datasource / spring.data.redis。
  # 默认平台线程池；需要时明确开启虚拟线程：
  threads:
    virtual:
      enabled: false

ycwl:
  framework:
    web:
      allowed-origins:
        - https://example.com
      allow-credentials: false
    logging:
      enabled: true
      slow-request-threshold: 1s
    mybatis:
      max-page-size: 200
      sql-logging-enabled: false
    redis:
      # 默认 applicationName:activeProfiles，显式配置可隔离多个部署。
      namespace: example-service:dev
      default-ttl: 30m
      cache-value-types:
        item: com.example.ItemDto
        item-count: java.lang.Long
```

跨域默认来源列表为空，必须显式配置；禁止 `allow-credentials=true` 与来源 `*` 并用。应用地址、容量、超时、TTL 可调；返回字段、时间及分页协议统一。

## 日志与异步

默认使用 **Spring Boot 原生 Logstash JSON 日志**，无需 logstash-logback-encoder。请求日志字段为 `requestId/method/route/status/durationMs`；路由记录 `/items/{id}`，不记录原始地址中的 ID、查询参数、认证头或正文。未匹配的请求记录 `[unmatched]`。超过阈值使用 WARN，其余使用 INFO。

`X-Request-Id` 只接受长度 1–64 的字母、数字、点、下划线和短横线；否则复用现有 MDC traceId 或生成 UUID。响应回传请求号，CORS 暴露此响应头。它只用于日志关联，不能作为身份凭证或幂等业务键。不会自己创建分布式 tracing；接入 Micrometer Tracing 后可继续使用其 traceId/spanId。

`@Async` 使用 Boot 的 `applicationTaskExecutor`，统一传播并恢复 MDC。默认平台线程池为 core=4、max=16、queue=200、关闭等待 30 秒，使用标准 `spring.task.execution.*` 参数调整。队列饱和会拒绝提交，调用方应处理失败；不要另外随手创建线程池或使用 commonPool 执行业务异步操作。

`spring.threads.virtual.enabled=true` 使用 Boot 的虚拟线程执行器，平台线程池容量参数不再适用；数据库和外部服务并发仍应按资源容量控制。默认 `@Async void` 异常由 Spring 记录，需感知任务失败时返回 `CompletableFuture` 并处理结果。

日志格式默认值可被部署配置覆盖，使用自定义 `logging.config` 时应保留上述结构化字段。业务日志统一 SLF4J，禁止记录密码、令牌、完整个人资料。SQL 日志需要显式配置开关并将 `com.ycwlsoft.framework.mysql.MyBatisSqlLogInterceptor` 设为 DEBUG；只输出 SQL 模板和耗时，不展开绑定参数。SQL 字面量仍原样保留，业务必须使用绑定参数，不能把敏感值拼入 SQL。

## MyBatis-Plus

保留 `BaseMapperX`、`LambdaQueryWrapperX`、`QueryWrapperX`、`PageX` 等内部助手。

- 自动配置防全表更新/删除、乐观锁、分页插件；分页最后执行，根据连接元数据选择方言。
- 页码从 1 开始，默认每页 10，最大 200；`max-page-size` 可进一步收紧数据库分页上限。
- 普通 `in` 的 null/空集合产生恒假条件；`inIfPresent(null)` 跳过条件，**显式空集合仍匹配零行**。请区分“未指定过滤”与“候选集合为空”。
- 查询区间支持下界、上界、单界；超过两个值拒绝输入。
- 对外统一 `PageResult<T>`：`list/total/page/pageSize`；数量为 JSON 数值。内部 `PageX` 不直接作为对外协议。
- 排序必须经过 `MyBatisUtils.buildPage(param, sorts, Map.of("createdAt","create_time"))` 的服务端白名单，不能把前端字符串直接用作 SQL。
- 主键相关助手使用 MyBatis-Plus 表元数据，不硬编码 `id`；删除危险的 `updateBatch(T)` 无条件更新入口。
- `UtcTimeMetaObjectHandler` 对 `LocalDateTime createTime/updateTime` 填充 UTC 时间，实体分别声明 `@TableField(fill=FieldFill.INSERT)`、`@TableField(fill=FieldFill.INSERT_UPDATE)`。不要求继承统一业务实体，不自动填入用户 ID 或租户规则。

```java
var page = MyBatisUtils.<Item>buildPage(param, sorting,
        Map.of("createdAt", "create_time", "name", "name"));
var condition = new LambdaQueryWrapperX<Item>()
        .inIfPresent(Item::getId, selectedIds);
return PageResult.from(mapper.selectPage(page, condition), ItemDto::from);
```

## Redis、锁与防重

`RedisUtil` 通过构造注入使用；不再静态抓取 Spring 上下文。所有逻辑键带统一命名空间，写入默认 TTL=30m；只有 `setPersistentObject` 显式写永久数据。List 为追加、Set 为添加、Hash 为添加/更新，集合写入和刷新默认 TTL 在同一 Redis 事务中执行。

```java
redisUtil.setCacheObject("item:42", dto);
ItemDto cached = redisUtil.getCacheObject("item:42", ItemDto.class);
List<ItemDto> items = redisUtil.getCacheObject("items",
        new TypeReference<List<ItemDto>>() {});
```

无类型读取仅返回 JSON 的 Map/List/标量；不会根据缓存内容的类名自动创建对象。`keys` 使用 SCAN 返回逻辑键；`deleteKeyByPrefix` 将前缀作为字面文本扫描删除。大量键不要收集到 `keys` 结果后一次处理；避免在在线请求中执行大规模清理。

Spring Cache 每个缓存必须配置 `cache-value-types` 的可信 Java 类型，未声明立即报错；防止 DTO 命中后变成 Map 或数值类型漂移。`@Cacheable(cacheNames="item#60", key="#id", unless="#result == null")` 使用 60 秒 TTL，类型配置仍用基础名 `item`。禁止缓存 null。不同 TTL 后缀具有独立物理缓存空间。缓存清理使用 SCAN。

`List<ItemDto>` 等泛型缓存建议包装成 `record ItemsCache(List<ItemDto> items) {}` 并配置该包装类型；直接配置 `java.util.List` 无法保留元素泛型。DTO 类型配置来自受信任的应用配置，缓存多态类型信息不得决定实例类型。Redis 数据格式已变更，3.0.1 请使用新命名空间，不直接读取旧 FastJSON 数据。

```java
@RedisLock(key = "#p0", waitTime = 1)
public void update(String itemId) { /* 同步完成临界区 */ }

@Idempotent(key = "#p0 + ':' + #p1", timeout = 5)
public void submit(String userId, String requestId) { /* 防止短期重复提交 */ }
```

锁默认有界等待 1 秒、watchdog 自动续期；显式 `leaseTime>0` 是固定租期，业务必须在租期内完成。未获得锁不执行业务，仅持有者释放。注解依赖 Spring AOP，内部自调用不生效，临界区不能返回后再异步执行。

`@Idempotent` 必须提供非空稳定业务键，建议包含已验证的用户身份和请求标识；原子 SET NX + TTL，失败也保留到窗口结束。键使用摘要避免明文标识进入 Redis。它是**短期重复提交防护**；支付、库存等业务幂等仍须数据库唯一约束/状态机等业务保障。

## 工具保留与替代

| 删除的旧能力 | 后续直接使用 |
| --- | --- |
| 自定义 `@Email` | `jakarta.validation.constraints.Email`，必填再加 `@NotBlank` |
| `ValidationUtils.isEmail/isMobile/isURL` | Hutool `Validator.isEmail/isMobile/isUrl` |
| `FontUtil.loadFont` | Hutool `FontUtil.createFont(input).deriveFont(size)`，调用方关闭输入流 |
| Base64 原始文件编解码方法 | Hutool `Base64.decodeToFile/encode`；Data URI 先解析前缀 |
| 图像直接转 Data URI | Hutool `URLUtil.getDataUriBase64(mime, Base64.encode(file))` |
| `EasyExcelUtil/ExportExcelVO/LabelConverter/BooleanStringConverter` | 普通读写直接 Hutool；统一有序选列下载用 `ExcelExportUtils` |
| `FastJson2Config/FastJson2JsonRedisSerializer` | Jackson 统一配置与显式 Redis 类型 |
| 全局 XSS Filter/Wrapper | 仅在富文本输入处显式 `XssUtil.clean` |
| `GlobalResponseBodyHandler` | Controller 显式返回 Result，不拦截下载/文本 |
| Redis `hasLock/unlock` 假锁 | `@RedisLock`；普通条件写用 `RedisUtil.setIfAbsent` |
| `markdownToHtmlWithFlexmark` 转发入口 | `MarkdownUtil.markdownToHtml` |
| `*Markdown4j` 误命名方法 | `markdownToStyledHtml/convertMarkdownFileToStyledHtml` |

保留的差异化能力包括 Word 版式与内容提取、PDF 内容提取、Markdown 完整样式文档、图片临时文件工作流、基于公共后缀列表的注册域名提取、手机号校验注解及内部密码/XML校验。不能用“URL host”替换“注册域名”，也不能用“去 HTML 标签”替换富文本白名单清洗。

```java
var columns = new LinkedHashMap<String, String>();
columns.put("name", "名称");
columns.put("createdAt", "创建时间");
ExcelExportUtils.download(response, "列表.xlsx", rows, columns);
```

Excel 助手只读取选中字段，支持 Map、继承/计算属性，空数据也输出表头；先校验列和数据再获取响应输出流。它面向普通内存导出，大数据直接使用 Hutool BigExcelWriter。Word/PDF 接收调用方 InputStream 时不关闭借用流；工具自行打开的流由工具关闭。返回的临时文件由调用方用后删除。解析失败抛出异常，不再用空字符串掩盖错误。

Markdown 渲染不是安全清洗，显示不可信内容前按需显式调用富文本清洗器；清洗会移除任意 CSS、事件属性和脚本。文件名不作为可信路径。

## 开发与验证

```shell
mvn clean verify
mvn dependency:tree
```

必须 JDK 21+，编译目标 release=21。Maven Enforcer 阻止低 JDK 和 commons-logging 回流，统一使用 spring-jcl。配置元数据随 jar 生成。

测试覆盖自动装配发现与可选依赖缺失、Web/JSON/CORS 契约、MDC 与异步、MP 边界、Redis 序列化/锁/防重、文档解析和资源关闭。Redis/MyBatis 行为测试使用隔离上下文与模拟连接，**未验证真实 Redis、数据库或 Aspose 商业转换环境**；业务接入前在实际服务配置下做集成验证。

不在基础库放业务字段、业务表名、权限逻辑、支付幂等状态机或自动建表特例。新增助手前先查 Hutool/Spring/MP 原生能力；只有跨项目共同的约定才进入本库。新增对外规范时同步这里的示例和回归测试。

官方依据：[Boot 日志](https://docs.spring.io/spring-boot/3.5/reference/features/logging.html)、[Boot 执行器](https://docs.spring.io/spring-boot/3.5/reference/features/task-execution-and-scheduling.html)、[MyBatis-Plus](https://baomidou.com/)、[Hutool](https://doc.hutool.cn/)、[Redisson Spring 集成](https://redisson.pro/docs/integration-with-spring/)。

### 简短分页与响应字段（2026-11-16）

统一 JSON 为 code/msg/data，成功 code=0。分页请求只使用 page/size（默认 1/10，size 1..200）；响应为 list/total/page/pageSize。BasePageParam.getPage() 现在返回页码，原分页构建方法改为 buildPage()；getSize()/setSize() 对应每页条数。不保留 currentPage/pageSize 请求字段及 message 响应别名。

## 文档维护

跨项目规则统一维护在 [共同规范](../AGENTS.md)，本库工程约定见 [AGENTS.md](AGENTS.md)。已完成改造计划中的有效约定已归入这些入口及本文；旧协议草稿不再保留，历史决策查看 [CHANGELOG.md](CHANGELOG.md) 与 Git。
