# 工具入口

工具通过 `@ycwlsoft/admin-core/utils` 命名导入；类型用 import type。

| 能力      | 真实入口                                                                                          |
| --------- | ------------------------------------------------------------------------------------------------- |
| 标准请求  | createAdminHttp、FrameworkError                                                                   |
| 协议/分页 | unwrapResult、isApiResult、createPageQuery、assertPageResult；ApiResult/PageQuery/PageResult 类型 |
| 消息      | message                                                                                           |
| 缓存      | cache、CACHE_KEY（浏览器环境）                                                                    |
| 权限      | setupAuthContext、hasAuth、checkAuthPermiss、checkRolePermiss、generateMenus                      |
| 进度      | pageStart/pageDone、openFullLoading/closeLoading                                                  |
| 下载      | DownloadUtils、downloadBlob、downloadFile                                                         |
| 图标/主题 | useIcon、实际 themeUtil 命名导出                                                                  |
| 事件      | emitter（旧 WebSocket 载荷，不是任意页面事件模型）                                                |

原文件名不等于导出名：没有公开的 useMessage()、cacheUtil 对象、useNProgress() 或 UseWebSock 类。旧加密/WebSocket 工具不是新项目的共同协议，使用前需核对源码和项目实际协议。

## message 消息助手

```ts
import { message } from '@ycwlsoft/admin-core/utils'
message.success('保存成功')
```

公开的是 message 对象，不是 useMessage 函数。支持 info/error/success/warning、confirm/delConfirm、prompt、notify、loading/closeLoading 等，参数以 UseMessageReturn 为准。确认取消会拒绝 Promise；不要把用户取消报告成系统错误。网络失败由统一 onError 提示一次。

## cache 浏览器缓存

```ts
import { cache } from '@ycwlsoft/admin-core/utils'
cache.set('project:ui:theme', 'dark', 3600)
const theme = cache.get<string>('project:ui:theme', 'light')
```

第三个参数为秒，-1/0 表示不过期。方法为 get/set/has/expire/delete/clear。cache.clear 会清空 localStorage 和 sessionStorage，普通业务清理应使用明确 key 的 delete。仅在浏览器生命周期调用；泛型不是运行时校验。不能把权限缓存当作服务端授权。实际导出不叫 cacheUtil。

## 下载助手

实际导出 DownloadUtils（大写 D）、downloadBlob、downloadFile、fileIcon。DownloadUtils 有 excel/word/zip/html/markdown、fileMd5、blobToDataUrl 等方法；没有 downloadText/downloadJson。

受保护的后台下载统一先 `http.raw<Blob>` 获取，再 downloadBlob(response.data, filename)。旧 downloadFile/DownloadUtils.downloadUrl 直接使用 Axios，不携带应用统一请求上下文，不能用来绕过认证与错误规范。下载 DOM 操作仅在浏览器执行。

## 辅助函数

实际命名导出包括 validateForm、formatTimestamp、isBlank/isNotBlank、parseHtml、add/subtract/multiply/divide、getSlot、getImage、require。不存在 helper 对象，也没有 deepClone/debounce/throttle/formatDate 这些旧说明中的方法。

精确金额不要经 number 算术助手处理；金额字符串协议由后端保证。新增通用工具先查既有依赖，避免再包一层同名方法。

## Logger

Logger 是对象，不是可 new 的类。实际提供 print、printBack、pretty、prettyPrimary/prettySuccess/prettyWarn/prettyError/prettyInfo 等浏览器调试输出。

它不是服务端结构化日志，不打印令牌、敏感数据或完整请求正文。报障使用请求层保留的 requestId。

## 正则与校验助手

实际导出 regexp_config、num_range、isNumber、showNumber，以及 RegexpConfig 类型，没有 regex 对象。字段校验以业务 schema 与后端 Params 为准；浏览器正则不能替代服务端校验。

## 主题助手

通过命名导出 resolveThemeMode、applyThemeMode、setCssVar、changePrimaryColor、changeMenuBgColor 等使用，没有 themeUtil.toggleTheme/getTheme 这种对象接口。

后台布局优先通过 AdminLayout 的 themeConfig 和现有主题入口统一维护；DOM 操作在客户端执行，不在每个页面建立另一套主题状态。

## useIcon

useIcon 接收图标名字符串或含 name 的属性对象，返回 VNode。没有 renderIcon 方法。

```ts
import { useIcon } from '@ycwlsoft/admin-core/utils'
const icon = useIcon({ name: 'ep:user', size: 20 })
```

## 进度与全屏加载

```ts
import { pageStart, pageDone } from '@ycwlsoft/admin-core/utils'
pageStart()
// 在路由/任务完成或失败后统一收尾。
pageDone()
```

没有 useNProgress 工厂。全屏加载使用 openFullLoading/closeLoading；这些浏览器助手在应用统一层调用，不在每个 API 模块重复创建 UI 状态。

## emitter 事件助手

实际命名导出为 emitter，不是 bus。使用 mitt 的 on/off/emit/all；不存在自定义 once/clear 方法。当前事件载荷绑定旧 WebSocketMessage，不能直接当通用页面事件模型。

普通组件使用 Props/Emits，共享业务状态使用 Pinia；不要为了绕过类型引入第二套事件总线。订阅时必须配对取消。

## 旧加密助手

实际命名导出 encrypt/decrypt/encryptAES/decryptAES，没有 jsEncrypt 对象或 generateKeyPair。旧实现保留供已有调用核对，不作为新项目认证/通信标准；不要复制其中密钥或认为浏览器加密能替代后端授权。

## 旧 WebSocket 助手

实际导出是 initWebSocket、closeWebSocket、sendMessage；不存在 UseWebSock 类。initWebSocket 接收 WebSocketUserContext（token/url/webSocketOnData），当前内置聊天字段与 token 过滤语义，不能作为任意后端通用 WebSocket 协议。

此能力保留但不作为新项目标准。新需求先确定后端协议、认证、心跳、断线和销毁行为，再统一改公共方案，不能从旧文档复制一个不存在的类或在页面另造实现。
