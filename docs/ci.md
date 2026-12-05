# GitHub Actions CI 与发布

## 工作流行为

根目录 `.github/workflows/` 中的前端和后端工作流分别运行对应的测试/构建：

- `pull_request`、`main` 分支变更、手动 `workflow_dispatch`：验证并上传 CI 制品，不发布包。
- GitHub Release 的 `published` 事件：再次验证版本 tag，并发布对应包。
- 前端 CI 制品包含 `@ycwlsoft/admin-core` 的 npm tarball 和 VitePress 文档站构建输出。
- 后端 CI 制品包含 `springboot-framework` JAR。

Release tag 必须是 `vX.Y.Z`，且等于前端 `package.json` 和后端 `pom.xml` 的版本。两个版本不一致或 tag 不匹配时，发布步骤会失败。重复发布已存在的同版本包也会失败，不会覆盖既有版本。

## 发布权限

### npm / GitHub Packages

前端包名保持 `@ycwlsoft/admin-core`，registry 为 `https://npm.pkg.github.com`。在 GitHub 仓库的 **Settings → Secrets and variables → Actions** 添加：

| Secret | 用途 |
| --- | --- |
| `YCWLSOFT_GITHUB_PACKAGES_TOKEN` | 发布前端 npm 包的 classic PAT，需获 `ycwlsoft` 组织授权并具备 `write:packages`；如果组织启用 SSO，还需授权该 token。 |

工作流将 Secret 仅作为 `NODE_AUTH_TOKEN` 传给 npm，不输出或保存到仓库。不能把 PAT 写入 `.npmrc`、workflow、日志或源码。

GitHub Packages 的 npm 包首次发布后通常为私有。首次成功发布后，具有包管理权限的组织成员需在 `ycwlsoft` 组织的 Packages 页面确认包名，并将包可见性设为 **Public**。发布工作流不会擅自修改包可见性。

### Maven / GitHub Packages

后端目标仓库为 `https://maven.pkg.github.com/cccjt/ycwl-core`。Release 工作流使用仓库提供的 `GITHUB_TOKEN`，权限仅授予发布任务所需的 `packages: write`。无需在源码中添加 Maven 密码或个人 token。

消费项目配置 GitHub Packages 的 repository 和读取凭据时，应将凭据放在本地 Maven `settings.xml` 或消费项目的 Actions Secret 中，不要提交凭据。Package 的访问权限还需允许消费仓库/组织读取。

## 查看制品

打开仓库 **Actions**，进入对应工作流运行记录，在 **Artifacts** 区域下载 `admin-core-package-<commit>`、`admin-core-docs-<commit>` 或 `springboot-framework-build-<commit>`。Release 发布的包可在仓库/组织的 **Packages** 页面查看。CI artifact 是构建验证输出，不等同于已发布的版本。

## 排查

- 发布任务未启动：确认 Release 已创建并发布，而不是仅创建 tag 或草稿。
- tag 校验失败：对照 Release tag 与两库实际版本；不要通过修改工作流绕过校验。
- npm 认证失败：检查 Secret 名称、组织授权、SSO 状态及包权限；不要把 token 输出到日志调试。
- Maven 认证失败：检查 `packages: write`、仓库 Actions 权限，以及包是否允许该仓库发布。
