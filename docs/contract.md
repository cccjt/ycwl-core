# 前后端唯一接口契约

适用版本见 [共同入口](../AGENTS.md)。以下取自后端框架实际 Result、BasePageParam、PageResult、GlobalException 和序列化配置，不兼容旧协议。

## JSON 与 HTTP

```ts
// 类型直接从库导入，业务项目禁止重写这三个基础类型。
import type { ApiResult, PageQuery, PageResult } from '@ycwlsoft/admin-core'
```

| 项目 | 唯一约定 |
| --- | --- |
| 标准 JSON 包装 | `{ code: number, msg: string, data: T \| null }`，三个字段均存在 |
| 成功 | HTTP 2xx 且 code === 0 |
| 失败 | 非 2xx，或 code !== 0；不读取 success/message/status 等替代字段 |
| 无返回值 | data:null；不得伪造 {} 或 [] |
| 请求层返回 | `request<T>() => Promise<T \| null>`，只解包一次 |
| 错误 | FrameworkError，保留 kind/status/code/requestId；取消原样抛出 |
| 非 JSON | raw，返回 AxiosResponse，显式选择 blob/text 等 responseType |

业务 code 与 HTTP status 是两个维度。ServiceException 的业务 code 不能被前端当作 HTTP 状态；Result.error 本身不设置 HTTP 状态。参数错误、资源不存在等由服务端异常处理产生真实 HTTP 状态。HTTP 200 + code 非 0 仍失败；HTTP 500 + code 0 仍失败。没有接口依据时不能把任意 code 当作“退出登录”。

错误统一由应用创建请求实例时的 onError 展示一次。页面只处理 loading、恢复状态、字段校验和业务决定，不重复弹相同错误，不吞异常后返回空数组冒充成功。认证失效处理集中在应用接入层，按实际 HTTP/业务契约处理，不在每个 API 中复制。

## 分页

请求：
```json
{ "page": 1, "size": 10, "searchWord": "示例" }
```

成功响应：
```json
{ "code": 0, "msg": "成功", "data": { "list": [], "total": 0, "page": 1, "pageSize": 10 } }
```

- page 为整数 1..2147483647，默认 1；size 为整数 1..200，默认 10。使用 createPageQuery 校验。
- 响应页码为 page，每页条数为 pageSize；total/page/pageSize 为 JSON number，不是字符串。
- 数据列表只能叫 list；禁止同时探测 records/rows/items 或使用可配置 resultKey。
- 页列表接口不得返回 null。API 模块通过 assertPageResult 校验；XTable 同样校验边界。
- 筛选变更后回第一页，普通刷新保留当前页。清空筛选必须真正移除旧筛选。
- 排序字段必须由后端映射白名单；框架提供排序助手，不统一假定 HTTP 参数叫 sortBy/order。具体字段由该 Controller 的 Params 明确，前端不能传数据库列名或 SQL。
- 前端传入的租户、用户标识只能视为待验证输入；数据范围由后端认证上下文和业务规则决定。

## 值类型

| 数据 | TypeScript | 服务端约定 |
| --- | --- | --- |
| 长 ID | string | DTO / VO 显式 String，禁止 Number(id)、parseInt(id) |
| 金额和精确小数 | string | BigDecimal JSON 字符串，禁止用普通浮点计算金融结果 |
| 数量与分页 | number | 有界整数，不能把所有 Long 全转字符串 |
| 布尔 | boolean | 不混用 0/1/"true"，除非既有字段契约明确是枚举 |
| 时间点 | string | ISO 8601 UTC，例如 2026-11-16T08:00:00Z |
| 仅日期 | string | 明确 YYYY-MM-DD，不擅自补时区/转换成时间点 |
| 枚举 | 字面量联合 | 与服务端实际值逐项对应，不按显示文案传值 |
| 可空 | T \| null | 明确无值，与缺失字段不同 |
| 可选 | field?: T | 字段允许缺失，不能用可选掩盖服务端契约错误 |

日期范围在 Params 中注明边界（例如起始包含、结束不包含）及业务时区，UI 到 UTC 的转换集中在 API 边界。不要猜测后台 LocalDateTime 的语义。

## 文件、请求号与其他通道

- 文件用 FormData；不手写 multipart boundary。下载走 raw<Blob>，必要时从响应头读取文件名，不把二进制交给 Result 解包。
- X-Request-Id 是服务端日志关联号，1..64 字符，字符集为字母数字、点、下划线和连字符；可用于报障，不是身份凭证或防重复提交键。
- CORS 暴露 X-Request-Id；跨域读取 Content-Disposition 等额外响应头需按后端明确配置。
- WebSocket/SSE/AI 聊天不是 Result JSON 请求；必须有独立、明确的业务协议。不得把库中旧 WebSocket 示例或编辑器 AI 协议提升为新项目共同约定。
- 不在浏览器保存密钥，不复制旧前端加密包装当作认证方案；身份与传输安全按项目统一接入层和后端实现。
