import { defineConfig, presetIcons, presetWind3, transformerDirectives, transformerVariantGroup } from 'unocss'
import presetRemToPx from '@unocss/preset-rem-to-px'

/**
 * UnoCSS 统一风格：
 * - Wind3 原子类 + rem 转 px（设计稿 16px 基准）
 * - 图标使用 Iconify 集合，构建期离线生成，不依赖运行时图标服务
 */
export default defineConfig({
  rules: [],
  presets: [
    presetWind3(),
    presetRemToPx({ baseFontSize: 16 }),
    presetIcons({
      extraProperties: {
        display: 'inline-block',
        'vertical-align': 'middle',
      },
    }),
  ],
  transformers: [transformerDirectives(), transformerVariantGroup()],
  // 组件库以 link: 方式接入，其产物中的工具类不会被 UnoCSS 扫描；
  // 这里为库内部使用的关键布局类补充 safelist（如 XEditor 的 flex-1）
  safelist: ['flex', 'flex-col', 'flex-1', 'h-full', 'w-full', 'overflow-hidden', 'bg-gray-500'],
  shortcuts: {
    'flex-center': ['flex', 'justify-center', 'items-center'],
    border: ['border', 'border-1px', 'border-solid', 'border-gray-300'],
  },
  theme: {
    colors: makeColors(),
  },
})

/** 生成 primary 深浅色变量，跟随 Element Plus 主题色变化 */
function makeColors() {
  const data: Record<string, string> = {
    primary: 'var(--el-color-primary, #409eff)',
  }
  for (let i = 1; i < 10; i++) {
    data[`primary-light-${i}`] = `var(--el-color-primary-light-${i}, #409eff)`
    data[`primary-dark-${i}`] = `var(--el-color-primary-dark-${i}, #409eff)`
  }
  return data
}
