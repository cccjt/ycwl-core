# YCWL Core 文档

本目录是前后端共同规范和开发流程的唯一维护位置。工作区入口见根目录 [AGENTS.md](../AGENTS.md)，两个子项目的工程约定分别见 [前端 AGENTS](../vue-admin-core/AGENTS.md) 和 [后端 AGENTS](../ycwlsoft_framework/AGENTS.md)。

## 共同规范

- [前端页面、命名、类型、路由与请求](frontend.md)
- [后端 Controller、Service、Mapper、数据与配置](backend.md)
- [前后端接口契约](contract.md)
- [AI 执行、验证与文档维护流程](workflow.md)

## 开发和交付

- [开发指南](development.md)：环境要求、安装、测试、构建和版本规则。
- [CI 与发布](ci.md)：GitHub Actions 工作流、制品、Release 发布、所需权限和凭据配置。

共同基线为 `@ycwlsoft/admin-core` 与 `com.ycwlsoft:springboot-framework`，具体版本必须以各自清单和 GitHub Packages 为准；文档中的目标版本不代表已成功发布。
