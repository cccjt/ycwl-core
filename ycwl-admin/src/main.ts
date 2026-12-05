import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { addCollection } from '@iconify/vue'
import elementPlusIcons from '@iconify/json/json/ep.json'
import { setupVxeTable } from '@ycwlsoft/admin-core/config'
import App from './App.vue'
import { router } from './router'
import './assets/main.css'
import 'element-plus/dist/index.css'
import 'vxe-pc-ui/lib/style.css'
import 'vxe-table/lib/style.css'
import '@ycwlsoft/admin-core/style.css'

// 将 Element Plus 图标集本地注册，避免布局和菜单依赖在线图标服务。
addCollection(elementPlusIcons)

const app = createApp(App)
app.use(ElementPlus, { locale: zhCn })
app.use(router)
setupVxeTable(app)

// 等待初始路由完成后挂载，避免布局首次读取到空路由状态。
router.isReady().then(() => app.mount('#app'))
