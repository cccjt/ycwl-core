# 变更记录

## 2026-12-05 11:20:29 | chore | 配置 GitHub Packages 发布与根仓库 CI

- 将共同规范引用迁移到根仓库 `docs/`；本子项目作为 `cccjt/ycwl-core` 的一部分维护，不再描述为独立 Git 工作树。
- Maven `distributionManagement` 指向 `maven.pkg.github.com/cccjt/ycwl-core`；Release 使用 `GITHUB_TOKEN` 与 `packages: write`，并校验 tag 与 POM 版本。
- CI 在 PR、main 更新和手动触发时运行 `mvn clean verify` 并上传 JAR artifact；未在源码或配置中添加发布凭据。

## 2026-12-05 10:57:49 | chore | 移除 CODING 发布配置，改用 GitHub 制品流程

- 需求：库准备开源，删除旧 CODING 制品方案，后续使用 GitHub 在线构建制品。
- 改动：删除 `Jenkinsfile`、`settings.xml`，移除 `pom.xml` 的 `distributionManagement` 与 CODING 发布注释。
- 文档：AGENTS 的发布流程改为 GitHub Actions 待接入说明，不再引用 CODING 制品库与 server id。
- 验证：`mvn validate` 通过；复扫无 CODING 制品地址、凭据或发布令牌残留。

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

## 2026-11-27 23:26:00 | feat | Jenkins 编译结果发送通知

- 需求：所有使用 Jenkinsfile 的项目在流水线结束时通知编译/构建结果。
- 改动：`post always` 向 `/api/notify/send` 上报任务名与结果；标题固定为「固定值coding ci 通知」，`type=task`、`source=coding`，成功 `level=1`、非成功 `level=2`，`bizKey` 使用 Jenkins `BUILD_TAG`。
- 安全：通知令牌从 Jenkins 安全环境变量 `YCWL_NOTIFY_TOKEN` 读取，不写入仓库；未配置令牌或发送失败时在构建日志明确报错，不覆盖原构建结果。
- 验证：静态检查 Jenkinsfile 通知字段与结构；未在本地触发 Jenkins 构建或调用生产通知接口。

## 2026-11-16 21:59:32 | chore | 移除已被现行规范覆盖的旧改造文档

- 需求：清理废弃、多余文件并合并维护入口。
- 改动：删除已完成的框架改造计划与设计稿两份，其中的旧版本及 code/message/data 不再作为 AI 开发依据；有效约定当时由 README、AGENTS 和 core/standards 承接（现为 core/docs），历史过程保留在 CHANGELOG/Git。
- 入口：README 明确共同规范、工程规范和历史记录的职责；保留 Controller/Service/Mapper/Entity、自动装配、缓存/锁、事务和数据约定。
- 验证：两库及共同规范 Markdown 本地链接检查通过；当前入口无被删除计划引用和旧协议描述；git diff --check 通过。
- 边界：仅文档整理，无 Java/POM/资源或测试改动，未重复运行 Maven；版本仍为 3.0.1。只本地提交，不推送、不发布。

## 2026-11-16 21:05:13 | chore | 后端框架与前端统一使用 3.0.1

- 需求：用户指定前后端标准库统一升级到 3.0.1。
- 改动：Maven 项目版本从 0.1.0 调整为 3.0.1；同步 README 依赖坐标、迁移说明及 AGENTS 前端配套版本。第三方依赖及现有协议不变。
- 验证：Maven 离线 clean verify 通过，91 项测试无失败，生成 target/springboot-framework-3.0.1.jar；与前端 npm 制品版本一致。
- 交付：仅本地提交，不推送、不部署；历史记录保留原版本，不修改业务项目依赖。

## 2026-11-16 18:37:54 | chore | 将完整后端仓库迁移至 core

- 需求：用户明确要求代码也移入 core 目录。
- 迁移：完整仓库由工作区 ycwlsoft_framework 移至 core/ycwlsoft_framework，保留 .git、分支、提交、配置和本地文件；移动前后 HEAD 与 Git 配置哈希一致。
- 文档：更新 AGENTS 中共同规范、工作区及业务工程的位置，继续保持独立 Git 仓库。
- 验证：在新路径执行 Maven 离线 clean verify，重新编译并通过 91 项测试；检查规范引用和 Git 状态。
- 边界：原位置只剩进程占用的空目录，切换编辑器路径后可删除；未合并仓库、推送或发布。

## 2026-11-16 18:17:35 | refactor | 配合前端统一简短接口字段和共同规范

- 需求：用户指定 core 为共同规范目录，保留扩展 Controller/Service/数据规则；分页请求简化为 page/size，统一响应 code/msg/data，不兼容旧字段。
- 改动：Result 的 message 改 msg；BasePageParam 使用 page/size，getPage 返回页码，原分页构建方法改 buildPage；同步 MyBatisUtils 和边界测试。响应分页仍是 list/total/page/pageSize。
- 规范：AGENTS/README 接入 ../core/AGENTS.md、后端与接口规范，明确字段及构建方法迁移；不移动仓库，不修改业务工程。
- 验证：新增真实 MVC GET 与 JSON 分页绑定和非法范围测试，更新成功/异常响应断言。新断言先失败，再修改实现；使用本机 JDK 21.0.12 执行 Maven 离线 verify，91 项测试全通过。
- 边界：源码目标版本继续为 0.1.0，未查询远端制品发布状态；未连接真实数据库/Redis，未重复验证无关第三方商业组件；只本地提交，不发布、不推送。
- 共同规范实际文件在 D:/project/ycwlsoft.com/core，当前尚未纳入 Git；库内仅维护入口引用。
## 2026-11-16 17:31:51 | refactor | Java 21 与跨项目基础能力统一改造

- 需求：用户明确开始改造；保留 Spring Boot 3.x，升级 Java 21；不兼容旧项目，删除 Hutool 已覆盖的重复 API，保留 MyBatis-Plus、日志与内部通用约定。
- 版本：框架 0.1.0；Spring Boot 3.5.16、Java release 21、Hutool 5.8.48、MyBatis-Plus 3.5.18、Redisson 3.52.0。显式管理 POI 5.5.1、PDFBox 3.0.8、Jsoup 1.24.1，移除 FastJSON2、EasyExcel、旧 mail、Resilience4j、数据库驱动和第三方日志编码器；flexmark 改为所需模块，保留注册域名能力所需 Guava。
- 装配与协议：新增条件自动装配、配置元数据及 UTC Clock；统一 code/message/data、真实 HTTP 错误状态、ISO/UTC 时间、BigDecimal 字符串和数值分页；CORS 默认拒绝未知来源；可选 Validation 单独装配，下载已提交后不再写错误 JSON。
- 日志与异步：使用 Boot 原生结构化日志，请求号校验与回传、匹配路由/状态/耗时、慢请求等级、MDC 恢复；使用 Boot 管理的有界平台线程池和可选 Java 21 虚拟线程；异步超时等待最终完成状态，真实 JSON 编码器测试防止重复字段导致日志丢失。
- MyBatis-Plus：保留常用助手，修复空集合和区间边界、主键识别、分页校验；加入排序白名单、统一 PageResult、UTC 时间填充、可控 SQL 模板日志；删除无条件 updateBatch(T)。
- Redis：构造注入、命名空间校验、默认 TTL、原子集合写入与过期、SCAN 清理；缓存显式可信类型，统一禁用多态注解但保留 JsonIgnore 等字段保护；锁有界等待/watchdog、所有权检查与清理异常保留；防重要求显式稳定键，原子 NX+TTL，不冒充持久业务幂等。
- 工具：Excel 使用 Hutool 并保留有序选列下载；删除重复 Email/Font/Base64/校验包装和全局 XSS 链；保留 Word/PDF/Markdown、注册域名与显式富文本清洗，修复流所有权、临时文件和异常传播。
- 文档：README 提供按能力接入依赖、配置默认值、规范、示例、API 删除映射和验证边界；同步 AGENTS 与实施计划。未修改业务仓库、Jenkins 或制品库凭据。
- 验证：JDK 21 下 `mvn -o -B clean verify dependency:tree -DoutputFile=target/dependency-tree.txt` 成功，88 项测试、0 失败/错误/跳过；独立审查发现均已修复。依赖树无已移除依赖及 commons-logging；产物字节码 major=65，自动装配与配置元数据已打入 jar；git diff --check 通过。
- 边界：未连接真实 Redis/数据库，未验证 Aspose 商业环境，未执行发布、推送或漏洞扫描；按仓库要求仅提交本地。

## 2026-11-16 16:02:48 | chore | 明确跨项目方案统一为首要目标

- 需求：用户强调本库核心作用是尽量统一多个项目的实现、配置、助手等方案，避免方案分散增加维护成本。
- 改动：更新 AGENTS.md，明确同一能力优先采用一种标准实现和调用方式，集中修复、测试和发布；区分统一契约与项目可调参数，限制无实际需求的扩展点和平行方案。
- 评估修正：此前“允许业务方覆盖”应理解为服务于明确差异的受控扩展，而非鼓励各项目替换整套公共实现；新增建议仍需筛选后实施。
- 验证：仅修改指引和记录，检查文档差异；未修改源码、依赖或运行配置，未执行构建测试。

## 2026-11-16 16:00:00 | chore | 评估公共配置、助手与统一约定的补充范围

- 需求：继续检查哪些配置、助手、常见操作和内部约定适合在基础库集中维护。
- 调研：检查本库配置、日志、分页、缓存、异步和文件输出实现；只读对照 ycwlsoft-java/common 的公共类及项目指引，未修改业务后端。
- 发现：两仓库返回字段、分页上限、时间处理存在不同约定；业务后端已有公共字段填充和业务日期转 UTC 的处理，可提炼通用规则。基础库尚未提供条件自动装配、统一请求日志关联等能力。
- 第一批建议（待确认，并非已实现）：条件自动装配及配置元数据；日志格式/请求关联/脱敏/慢查询规则；返回与异常协议；JSON 与时间规则；分页、排序、公共字段填充；缓存键、TTL、原子操作及锁/幂等边界。
- 后续候选（按真实复用需求）：异步上下文及异常处理、事务提交后事件约定、HTTP 客户端配置、文件下载与资源清理、操作审计扩展点、健康检查与测试示例。
- 边界：Hutool 已覆盖的基础算法直接使用；标准 Spring/MyBatis-Plus 能力优先配置和集成。业务表、权限规则、历史字段转换及自动建表中的业务特例不迁入本库；尚无复用场景的能力不预先建设。
- 验证：静态检查并核对 Spring Boot 3.5、Hutool 与 MyBatis-Plus 官方文档；本轮仅新增评估记录，未修改源码、依赖或运行配置，未执行构建测试。

## 2026-11-16 15:58:16 | chore | 取消旧项目兼容要求并明确直接使用 Hutool

- 需求：用户明确不考虑旧项目兼容性；Hutool 已有的能力直接删除自有实现，后续调用方直接使用 Hutool。
- 改动：修订 AGENTS.md 中的助手保留、公开 API、修改前检查和禁止项，取消此前兼容入口/委托包装方案，避免指引相互冲突。
- 原则：按具体方法核对 Hutool 能力，删除重复实现和纯转发封装；同步本库内部引用，保留 MyBatis-Plus 扩展、日志及其他确有差异的内部约定，不因无需兼容而扩大到无关功能。
- 范围：本轮更新评估约束与文档，尚未执行源码删除或版本升级；已检查文档差异，未执行构建测试。

## 2026-11-16 15:57:23 | chore | 补充日志与内部约定的统一维护范围

- 需求：用户补充，本库还负责统一日志、自定义公共方法及内部约定的通用方案。
- 改动：更新 AGENTS.md，明确本库承担跨项目统一基础能力；保留有价值的默认配置和接入层，精简应针对重复实现与确认无用的依赖。
- 评估修正：此前日志编码器、SQL 日志拦截器等建议仅作为待核对候选，需结合内部日志方案和使用方配置判断，不能因本库未直接使用而移除。
- 验证：仅更新指引和记录，检查文档差异；未修改源码或依赖，未执行构建测试。

## 2026-11-16 15:55:49 | chore | 明确 Hutool 与 MyBatis-Plus 扩展定位

- 需求：用户明确暂不升级 Spring Boot 4.x，需要升级 Java 21；保留便于其他项目直接调用的助手方法，优先复用新版 Hutool 的等价能力；MyBatis-Plus 扩展使用较多，须作为核心能力保留。
- 改动：将上述演进约束写入 AGENTS.md，修订此前以精简为主的评估方向。此前 4.1.x 目标建议已被本条约束取代；Spring Boot 3.5.x 为后续候选，具体版本尚未修改。
- 处理原则：保留公开入口，内部优先委托 Hutool；数据库扩展保留便利 API，修复边界与并发问题；不以本库内部零引用判断外部助手无用。
- 核对：Hutool 提供邮箱/手机号校验、Excel 读写、图片处理等能力；现有 WordUtils 已扩展 Word07Writer。校验规则、Excel 注解/转换器、Word 排版、Redis 序列化等不能未经行为验证直接替换。
- 验证：本轮仅修改仓库指引和需求记录，未改源码、依赖、Java 编译目标或部署文件，未执行构建测试。

## 2026-11-16 15:50:21 | chore | 基础库精简与 Spring Boot 升级评估

- 需求：评估旧基础库的保留、移除和升级范围；用户明确后续以 AI 辅助编写业务代码为主，希望基础库精简、规范。
- 范围：检查当前 POM、46 个 Java 文件中的配置与工具实现，并检索同级业务后端的 POM/Java 引用；未发现业务后端直接依赖本库的记录，其他使用方仍待盘点。
- 结论：保留返回协议、异常处理和必要的数据库扩展；Redis、锁、幂等及文档处理按需接入；优先采用标准 Spring/Jakarta API，避免新增大而全的封装。
- 精简候选：本库源码未发现 javax.mail、Guava、Resilience4j、logstash-logback-encoder 的使用；移除前仍需核对外部使用方是否依赖其传递依赖或自动配置。
- 升级方向：3.5.x 作为旧代码迁移阶段，面向新项目评估受维护的 4.1.x；Java 21 为与现有业务工程对齐的候选，是否提高库的 Java 17 最低要求需核对所有使用方。
- 优先问题：Email 注解错绑 MobileValidator；BaseMapperX.updateBatch(T) 构造无条件更新（是否被阻断取决于防全表更新插件）；Redis 锁固定租期与无条件解锁；幂等默认 key 无用户隔离；全局跨域允许任意来源携带凭据；JSON 配置类命名与实现不符。
- 兼容注意：Result 当前字段为 code/msg/data；FastJSON Redis 存量数据不能直接切换序列化器；Hutool Direction 已进入公开方法签名；旧公开 API 不能按内部引用数直接删除。
- 依赖检查：执行离线 Maven dependency:tree，命令成功，但存在缺失 POM/插件元数据警告，结果并非完整依赖审计。已显示 flexmark-all → flexmark-pdf-converter → openhtmltopdf-pdfbox → PDFBox 2.0.24 的传递链；精简 flexmark 时需显式管理 PDFBox。
- 验证边界：完成静态评估与官方资料核对；未执行编译、测试或依赖漏洞扫描，未验证目标版本运行兼容性。原仓库没有 CHANGELOG.md，本次仅新增本记录，未修改源码、POM 或部署文件。
- 资料：[Spring Boot 版本](https://docs.spring.io/spring-boot/)、[Boot 4 迁移指南](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)、[MyBatis-Plus](https://baomidou.com/getting-started/)、[Redisson Spring 集成](https://redisson.pro/docs/integration-with-spring/)、[EasyExcel 归档仓库](https://github.com/alibaba/easyexcel)。
