# YCWL Admin 示例后台

基于 Vue 3、TypeScript、Vite 和 `@ycwlsoft/admin-core` 的可运行后台示例。页面包括运营工作台和成员管理，展示布局、路由、表格、弹窗与主题的基础接入方式。

成员数据由本项目内的 mock 模块提供，新增、编辑、筛选和状态切换只影响当前浏览器会话；项目没有连接真实后端，不包含生产认证或权限逻辑。

## 环境与依赖

- Node.js 20+
- pnpm 11.5.1
- 组件库采用 `../vue-admin-core/packages/admin-core` 本地链接。当前不能假定 `@ycwlsoft/admin-core@3.0.1` 已发布到 GitHub Packages。

先在仓库根目录安装并构建组件库：

```powershell
pnpm --dir .\vue-admin-core install --frozen-lockfile
pnpm --dir .\vue-admin-core\packages\admin-core run build
```

再安装并运行示例应用：

```powershell
cd .\ycwl-admin
pnpm install
pnpm dev
```

访问 Vite 输出的本地地址。应用的 `dev` 与 `build` 脚本会先构建本地组件库；修改组件库后重新运行应用即可验证最新实现。

## 常用命令

```sh
pnpm dev
pnpm typecheck
pnpm build
pnpm preview
```

本应用以独立 pnpm 项目维护自己的 `package.json` 和 lockfile；组件库仍由其原有 `vue-admin-core/` workspace 管理。新增真实业务接口前，先核对目标后端 Controller、Params 和 VO，并按仓库根目录 `docs/frontend.md` 接入唯一请求实例。
