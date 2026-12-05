# 组件入口

| 能力      | 真实导出                                                                            |
| --------- | ----------------------------------------------------------------------------------- |
| 按钮/图标 | XButton、XTextButton、XIconButton、XIcon                                            |
| 布局/容器 | [AdminLayout](/components/x-layout)、Page404、XContainer、XContentWrap              |
| 数据表格  | [XTable](/components/x-table)                                                       |
| 表单      | [XForm](/components/x-form)、XInputKeyword、XInputMail、XInputNumber、XCityCascader |
| 编辑/文件 | XEditor、XUpload、XImageViewer                                                      |
| 弹窗/搜索 | XModal、XTopSearch                                                                  |
| 展示      | XOverflowTooltip、XColorView、XText                                                 |

没有 XLayout、XDict 导出。组件是否可自动引入以 resolver 白名单为准。未列专页的组件先查其实现和 index.d.ts，不推测 props/events。

XTopSearch 的配置是 schemas；search 发出筛选对象和可选 reset 标志。XModal 当前通过 modelValue 和 close 回调控制可见性，关闭状态需业务同步；不要假定库自动实现所有 v-model 行为。
