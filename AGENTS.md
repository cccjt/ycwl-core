# YCWL 前后端共同规范 — AI 必读

本目录是共享标准的唯一维护入口。目标：同一种能力只采用一个方案；多个项目通过升级共享库获得修复，不复制实现。适用基线为 `@ycwlsoft/admin-core 3.0.1` 与 `com.ycwlsoft:springboot-framework 3.0.1`。这是源代码目标版本，是否已发布必须查制品库，不能自行假定。

## 开始任何任务前

1. 读取工作区、目标项目及对应库的 AGENTS.md、目标项目 CHANGELOG.md。
2. 读取本文件，以及本次相关规范：
   - [前端页面、命名、类型、路由与请求](standards/frontend.md)
   - [后端 Controller、Service、Mapper、数据与配置](standards/backend.md)
   - [前后端接口契约](standards/contract.md)
   - [AI 执行与验收](standards/workflow.md)
3. 查实际 package.json / pom.xml 和后端 Controller、Params、VO，再决定调用方式。规范里的示例资源不是已存在接口。
4. 修改前读实现、类型、调用方；不能凭组件名猜 props、事件、导出或自动生成接口地址。
5. 遇到规范与实现不一致，明确记录差异并修复共同来源；不要在页面添加第二种协议、第二套请求层或隐式兼容分支。

## 目录与仓库

当前目录：
- [vue-admin-core/](vue-admin-core/AGENTS.md)：前端标准库，独立 Git 仓库。
- [ycwlsoft_framework/](ycwlsoft_framework/AGENTS.md)：后端标准库，独立 Git 仓库。
- standards/：前后端共同规范，唯一维护位置。
- 工作区总览：[../AGENTS.md](../AGENTS.md)；业务项目仍位于工作区根目录。

两个库已于 2026-11-16 移入 core，原有 .git、分支、提交及本地文件保留；不合并 Git 历史。各库通过 ../AGENTS.md 和 ../standards/ 引用共同规范。

本地 core 目录仍是多仓库聚合目录，不是独立 Git 工作树；共同规范和两个库的源码快照已由 [cccjt/ycwl-core](https://github.com/cccjt/ycwl-core) 管理。该仓库不合并两个子库的 Git 历史；子库的正式代码修改和发布仍在各自独立仓库进行。消费项目的根 AGENTS.md 必须显式链接本规范（或团队发布的固定版本规范地址）及其所用版本；不能指望 AI 自动读取 node_modules 或其他仓库。

## 冲突与演进

- 用户明确要求优先。3.0.1 升级已授权不兼容旧项目，不保留 records/message、不同成功码等旧协议开关。
- 本目录管共同方案和接口；各库 AGENTS.md 管库内工程；业务项目 AGENTS.md 管业务含义、实际接口、框架目录和已登记的扩展。
- 保留原有后台页面、Controller / Service / Mapper / 数据规范；本规范在其上补全细节，不将项目特有注解写成基础库能力。
- 旧业务项目尚未接入新框架时，不能只改前端字段或声称全工作区已升级。迁移必须同步端到端，并在项目 CHANGELOG 记录采用版本。
- 新增通用能力先查现有库和依赖；现有方案不足时先改公共库、测试、文档，再发布升级。禁止每个项目另造 helper 或复制库源码。
- 规则变更在共同规范维护，具体实现变更在所属库维护。每次变更都写明受影响的类型、组件、接口、示例和迁移办法。
