import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import XButton from '../../../admin-core/components/x-button/XButton.vue'
import XIconButton from '../../../admin-core/components/x-button/XIconButton.vue'
import XTextButton from '../../../admin-core/components/x-button/XTextButton.vue'
import XIcon from '../../../admin-core/components/x-icon/XIcon.vue'
import XContainer from '../../../admin-core/components/x-container/XContainer.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // 仅注册文档中实际运行的演示组件，避免浏览器专用编辑器进入 SSR。
    app.use(ElementPlus)
    for (const [name, component] of Object.entries({ XButton, XIconButton, XTextButton, XIcon, XContainer })) {
      app.component(name, component)
    }
  },
} satisfies Theme
