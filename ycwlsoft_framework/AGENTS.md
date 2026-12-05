# YCWL Spring Boot 通用基础库（ycwlsoft_framework）- AI 指引

> 本子项目位于统一仓库 `cccjt/ycwl-core` 的 `ycwlsoft_framework/` 目录，不是独立 Git 工作树。工作区总览见 [../../AGENTS.md](../../AGENTS.md)，共同规范见 [../AGENTS.md](../AGENTS.md)。

## 项目识别

- 这是一个 **Spring Boot 通用基础库（jar 包）**，不是可运行的业务应用。Maven 坐标：`com.ycwlsoft:springboot-framework`（版本见 `pom.xml`）。
- 定位：统一多个项目的配置、实现和公共约定，提供 Hutool/MyBatis-Plus 扩展、Web 返回与异常、日志关联、Redis 缓存、锁与防重复提交，以及文档助手。
- 技术栈：Spring Boot 3.5.16 + Java 21 + MyBatis-Plus 3.5.18 + Redisson 3.52.0 + Jackson + Hutool 5.8.48 + POI/PDFBox/Jsoup/Guava/flexmark。准确版本以 `pom.xml` 为准；接入依赖与配置见 `README.md`。
- 工作区的 **`../../ycwlsoft-java` 是业务后端工程，与本库相互独立**：目前该工程**未**依赖本框架 jar，两者不可混用。改基础设施能力时先确认改动对象到底属于哪个仓库。

## 目录结构

```
ycwlsoft_framework/
├── pom.xml                 # 单模块工程（非多模块），packaging=jar
└── src/main/java/com/ycwlsoft/framework/
    ├── config/             # 条件自动装配、配置属性、Result、Redis 缓存类型与序列化
    ├── exception/          # GlobalException、校验异常处理、ServiceException
    ├── logging/            # 请求日志、MDC 异步任务上下文
    ├── idempotent/         # @Idempotent 注解 + 切面
    ├── mysql/              # BaseMapperX、BasePageParam、LambdaQueryWrapperX、QueryWrapperX、PageX、SortBy、SelectOptionVO
    ├── redislock/          # @RedisLock 注解 + 切面
    ├── utils/              # ExcelExportUtils、PdfUtils、WordUtils、MarkdownUtil、RedisUtil、SpelUtil 等
    ├── validation/         # @Mobile 及校验器、ValidationUtils；Email 使用 Jakarta
    └── xss/                # 显式富文本清洗 XssUtil，不修改全局请求
```

## 常用命令

- 构建与测试：`mvn clean verify`（本机无全局 mvn 时用 `%USERPROFILE%\.m2\apache-maven-3.9.9\bin\mvn.cmd`）。
- 制品发布：GitHub Release 工作流将 Maven 包发布至 GitHub Packages；权限和凭据见仓库 `docs/ci.md`。CI 构建只上传 artifact，不会发布包。
- 本地编译需 **JDK 21+**，使用 `release=21`；Enforcer 阻止低版本 JDK 与 commons-logging 回流。

## 编码与设计约定

### 后续演进方向（2026-11-16 确认）

- 本库的核心定位是 **Hutool 扩展 + MyBatis-Plus 扩展 + 多个 Spring Boot 项目的标准化约定**，供业务项目引入后直接复用。
- 首要目标是让多个项目尽量采用同一套实现、配置、助手和内部方案，避免各自选型或复制修改造成后续维护困难。通用能力集中修复、测试和发布，使用方通过升级基础库版本获取改进。
- 同一通用能力原则上确定一种标准实现和调用方式；返回协议、分页结构、错误处理、日志字段等契约保持一致。项目可配置环境地址、凭据、容量、超时、TTL 等必要参数；扩展点仅用于明确存在的差异，不为任意替换整套通用方案预设多种实现。
- 后续升级目标为 **Java 21**，Spring Boot 暂时保持 **3.x**，不推进 4.x 迁移。以上为目标约束，当前实际版本仍以 `pom.xml` 为准。
- 本次升级不考虑旧项目兼容性，无需为旧项目保留公开方法、兼容入口或过渡适配层。保留确有扩展价值的助手能力，不能仅因本仓库内部没有调用就判定外部公共能力无用。
- Hutool 已有对应能力时，直接删除本库重复实现及纯转发封装，后续调用方直接使用 Hutool；同步修改本库内部调用。按具体能力判断覆盖范围，核对空值、格式、异常、校验范围和资源关闭等行为，只保留 Hutool 未覆盖的内部约定与扩展，不为复制旧行为而保留重复实现。
- MyBatis-Plus 扩展在业务项目中使用较多，是核心能力。重点保留 `BaseMapperX`、分页与查询条件助手，修复边界问题并验证升级兼容性，不以精简为由移除常用封装。
- 日志、自定义公共方法和内部约定的通用方案也在本库集中维护，作为多个 Spring Boot 项目的统一基础。优先统一实现、默认配置和调用方式；确需差异时提供范围明确的参数或扩展入口，并记录适用场景，避免各项目复制一套实现。
- 精简对象是无价值的重复实现和确认无用的依赖，不是跨项目复用的内部规范。日志等能力即使底层已有标准实现，也应保留有价值的统一接入层；不能仅凭本库无直接引用就判定其配置或依赖可删除。
- AI 辅助开发的目标是让代码易理解、约定一致、示例明确；不因使用 AI 编程而引入模型调用或其他 AI 应用依赖。

- **这是共享库，稳定性优先**：对外暴露的类名、方法签名、注解属性、Spring Bean 名称都属于**公开 API**。本次升级已明确允许不兼容调整；删除重复 API 后要同步内部调用、文档和验证，发布时明确版本边界。
- **依赖必须 `provided` / `optional`**：`spring-boot-starter-web`、`lombok` 等应在使用方提供的依赖上标记 `provided` 或 `optional`，避免把强依赖传递到业务工程。
- 使用方通过 `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` 自动接入，不扫描框架包；`spring.factories` 仅注册日志/执行器默认参数的环境处理器。新增配置必须验证缺少可选依赖时仍能启动。
- 所有工具类保持无状态、静态方法优先；涉及 Spring 上下文的工具请通过已注册的 Bean 获取，不要自行 new。
- 统一返回为 `Result` 的 `code/msg/data`；分页为 `PageResult` 的 `list/total/page/pageSize`。失败使用 `ServiceException` 与真实 HTTP 状态，不自动包装下载、文本或流式响应。
- JSON 统一 Jackson、ISO/UTC 和 BigDecimal 字符串；Long 数量保留数值，长 ID 由 DTO 明确 String。Redis 类型来自显式可信配置/类型参数，禁止由缓存内容指定 Java 类。
- RedisUtil 构造注入，默认命名空间和 TTL；分布式锁统一 Redisson，重复提交不代替数据库业务幂等。日志默认 Boot 原生结构化输出，不记录正文、查询参数或认证头。
- 新增/修改的类、方法、关键逻辑必须有简洁**中文注释**（现有代码即为此风格）。
- 保持现有包组织：配置放 `config`、工具放 `utils`、注解与切面成对放同一包（如 `idempotent`、`redislock`）。

## 依赖与版本管理

- 第三方版本统一在 `pom.xml` 的 `<properties>` 中声明为 `${xxx.version}`，不要在 `<dependency>` 里散落硬编码版本号。
- 升级依赖前评估对使用方的兼容影响；Spring Boot 主版本由 `<parent>` 控制，改动需谨慎。
- 新增依赖尽量选轻量、无传递冲突的库；已完成 commons-logging 的全局排除以兼容 spring-jcl，不要回退该处理。

## 发布流程

- 根仓库的 GitHub Release 工作流通过 POM 中的 `distributionManagement` 发布至 `https://maven.pkg.github.com/cccjt/ycwl-core`，使用具备 `packages: write` 的 `GITHUB_TOKEN`。
- PR、main 更新和手动运行只验证并上传构建制品；只有发布 GitHub Release 才执行部署。Release tag 必须匹配本 POM 的版本。
- 版本变更（`<version>`）需有意识地决定，属于对外契约变更。
- 不要随意改动构建、部署、CI 相关文件，除非任务明确要求。

## 修改前必须遵守

- 确认改动属于**基础库通用能力**，而非某个具体业务逻辑（业务逻辑应写在 `ycwlsoft-java`）。
- 先阅读将被修改的类及其调用方假设，明确替代 API 与内部调用改动；本次升级不要求兼容旧项目。
- 只在当前需求范围内修改，禁止顺手重构无关模块。
- 保留现有中文注释与命名风格。

## 明确禁止

- 禁止在本库硬编码任何具体业务字段、业务表名或业务接口路径。
- 禁止无依据删除公共能力；本次已授权删除 Hutool 覆盖的重复 API，不保留兼容壳，实际发布须明确不兼容变更和版本。
- 禁止把业务强依赖（web starter、具体数据库驱动等）以非 `provided` 方式传递出去。
- 禁止为目标产物（`target/`）纳入改动范围。

## AI 执行检查清单

- 这次改动属于基础库还是业务后端？（避免改错仓库）
- 是否删除了 Hutool 已覆盖的重复实现，保留了必要扩展，并同步内部调用与文档？（本次无需兼容旧项目）
- 新依赖是否标了 `provided` / `optional`？版本是否走 `<properties>`？
- 是否为新增/修改的类与方法补了中文注释？
- 是否避免了对无关模块的重构？
- 是否让同一能力在多个项目中使用统一方案，并避免新增无实际需求的平行实现或配置开关？

## 前后端共同规范（修改前必读）

- 唯一共同入口为 [core/AGENTS.md](../AGENTS.md)，后端分层与数据规范见 [backend.md](../docs/backend.md)，接口契约见 [contract.md](../docs/contract.md)。
- 保留本文件全部框架工程规则与原业务项目的 Controller/Service/Mapper/Entity 约定；项目特有 @Auth/@RouteId 不冒充本框架能力。
- 前端目标配套版本为 admin-core 3.0.1；业务项目是否已经接入必须查实际依赖，不假设 ycwlsoft-java 已迁移。
- 当前子项目位于根仓库 `ycwlsoft_framework/`，共同规范通过 `../AGENTS.md` 和 `../docs/` 引用；前端库位于 `../vue-admin-core`，不复制规范正文。
