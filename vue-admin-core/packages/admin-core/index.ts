import './style.scss'

// 布局组件
export * from './layout'
// 对外导出：工具与常用能力（保持与业务侧 npm install 方式一致）
export * from './components'
// utils录下的所有文件
export * from './utils'

// 3.0.1 统一使用命名导入和组件解析器；移除不执行注册的默认插件入口。
