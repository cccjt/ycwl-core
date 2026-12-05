# 快速开始（3.0.1）

先读工作区 `core/AGENTS.md` 和 `core/docs`。本库配合后端框架 3.0.1；具体业务端是否已接入需查其 pom.xml。前端包通过 GitHub Release 工作流发布到 GitHub Packages，远端版本以 Packages 页面为准。

## 安装与样式

工程使用 pnpm 11.5.1，Node 版本需满足 pnpm 和 Vite 的实际 engines；本次验证使用 Node 22.16.0。业务项目锁定统一版本并提交 lockfile，按包 peerDependencies 安装宿主依赖。

项目 `.npmrc` 配置 scope registry（不要在仓库提交认证 token）：

```ini
@ycwlsoft:registry=https://npm.pkg.github.com
```

安装命令：

```sh
pnpm add @ycwlsoft/admin-core@3.0.1
```

安装 GitHub Packages 中的包还需按 GitHub 权限要求提供有 `read:packages` 权限的凭据；凭据放在本机用户配置或 CI Secret 中，不要写入项目文件。

应用入口引入一次样式，按需要注册 Element Plus/VXE，并加载其样式和库配置：

```ts
import 'element-plus/dist/index.css'
import 'vxe-pc-ui/lib/style.css'
import 'vxe-table/lib/style.css'
import '@ycwlsoft/admin-core/style.css'
import { setupVxeTable } from '@ycwlsoft/admin-core/config'

// app 为应用实例：统一注册 VXE 分页/表单、中文语言、渲染插件及必要的 Element Plus 组件。
setupVxeTable(app)
```

库不提供根默认插件，禁止 `import AdminCore ...; app.use(AdminCore)`。组件统一按需导入。

## 组件解析器

```ts
import Components from 'unplugin-vue-components/vite'
import { YcAdminCoreResolver } from '@ycwlsoft/admin-core/resolver'

// 加入宿主项目已有 Vite plugins；不要覆盖 Vue、UnoCSS 等已有配置。
const componentsPlugin = Components({ resolvers: [YcAdminCoreResolver()] })
```

解析器仅识别真实导出的组件；项目自己的 XCustomerCard 不会被误认为本库组件。工具和类型使用显式命名导入，便于 AI 看清来源：

```ts
import { createAdminHttp, assertPageResult } from '@ycwlsoft/admin-core/utils'
import type { PageQuery, PageResult } from '@ycwlsoft/admin-core/utils'
```

## 请求与权限接入

应用创建唯一请求实例，注入 baseURL、动态 getHeaders 和 onError。JSON request 返回已解包 data，标准分页只能是 list/total/page/pageSize。示例和命名的唯一维护位置是 `core/docs/frontend.md`。

权限指令显式注册：

```ts
import { installDirective } from '@ycwlsoft/admin-core/directives'

// app 为应用实例；authStore 为应用自己的认证状态，不能在库中硬编码用户来源。
installDirective(app, {
  getPermissions: () => authStore.permissions,
  getRoleKey: () => authStore.roleKey,
})
```

模板使用 v-auth/v-role。后台授权仍由服务端执行。Nuxt 中浏览器组件与状态按客户端边界接入，不能在 SSR 全局保存身份。

## 下一步

- [组件入口](/components/)
- [工具入口](/utils/)
- [3.0.1 迁移与能力取舍](/guide/migration-3)
- [共同规范位置](/guide/standards)
