import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'YCWL 后台标准库',
  description: '统一组件、请求与前后端开发约定',
  lang: 'zh-CN',
  base: '/',
  themeConfig: {
    outline: [2, 3],
    nav: [
      { text: '接入', link: '/guide/' },
      { text: '共同规范', link: '/guide/standards' },
      { text: '组件', link: '/components/' },
      { text: '工具', link: '/utils/' },
      { text: '指令', link: '/directives/' },
    ],
    sidebar: [
      {
        text: '标准与迁移',
        items: [
          { text: '快速开始', link: '/guide/' },
          { text: '共同规范位置', link: '/guide/standards' },
          { text: '3.0.1 迁移', link: '/guide/migration-3' },
        ],
      },
      {
        text: '组件',
        items: [
          { text: '组件入口', link: '/components/' },
          { text: 'AdminLayout', link: '/components/x-layout' },
          { text: 'XTable', link: '/components/x-table' },
          { text: 'XForm', link: '/components/x-form' },
          { text: 'XButton', link: '/components/x-button' },
          { text: 'XIcon', link: '/components/x-icon' },
          { text: 'XContainer', link: '/components/x-container' },
        ],
      },
      {
        text: '工具与指令',
        items: [
          { text: '工具入口', link: '/utils/' },
          { text: '指令入口', link: '/directives/' },
        ],
      },
    ],
    search: { provider: 'local' },
    footer: { message: '许可证以包内 package.json 为准', copyright: 'YCWL Soft' },
  },
})
