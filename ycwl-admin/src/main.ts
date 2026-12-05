import 'element-plus/dist/index.css'
import 'nprogress/nprogress.css'
import 'vxe-pc-ui/lib/style.css'
import 'vxe-table/lib/style.css'
import '@ycwlsoft/admin-core/style.css'
import 'virtual:uno.css'
import '@/assets/style/index.scss'

import { createApp } from 'vue'
import { addCollection } from '@iconify/vue'
import elementPlusIcons from '@iconify/json/json/ep.json'
import { setupVxeTable } from '@ycwlsoft/admin-core/config'
import { installDirective } from '@ycwlsoft/admin-core/resolver'
import App from './App.vue'
import { router } from '@/router'
import { setupStore } from '@/store'
import { useUserStore } from '@/store/modules/user'

// 本地注册 Element Plus 图标集合，布局与菜单图标无需访问在线图标服务
addCollection(elementPlusIcons)

const app = createApp(App)

setupStore(app)
app.use(router)

// 初始化 vxe-table 全局配置；组件库会同时注册表格依赖的少量 Element Plus 组件
setupVxeTable(app)

// 注册 v-auth / v-role 等指令，权限数据在调用时从 store 动态读取
installDirective(app, {
  getPermissions: () => useUserStore().userInfo.permissions ?? [],
  getRoleKey: () => useUserStore().roleKey ?? '',
})

// 等待首个路由解析完成后再挂载，布局初始化即可拿到正确的菜单与路由状态
router.isReady().then(() => app.mount('#app'))
