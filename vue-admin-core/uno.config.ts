import { defineConfig, presetIcons, presetTypography, presetWind3, transformerDirectives, transformerVariantGroup } from 'unocss'
import type { Preset } from 'unocss'
import { FileSystemIconLoader } from '@iconify/utils/lib/loader/node-loaders'
import presetRemToPx from '@unocss/preset-rem-to-px'

// pnpm install -D @iconify/utils

const remToPxPreset = presetRemToPx({ baseFontSize: 16 }) as unknown as Preset

export default defineConfig({
  // 关闭 CSS 顺序优化
  rules: [],
  presets: [
    presetWind3(),
    remToPxPreset,
    presetIcons({
      //额外的 CSS 属性
      extraProperties: {
        display: 'inline-block',
        'vertical-align': 'middle',
      },
      collections: {
        // <i class="i-ep:edit"></i>
        // <span class="i-svg:icon-play-circle-1"></span>
        svg: FileSystemIconLoader('./src/assets/svg', (svg: string) => svg.replace(/#FFF/, 'currentColor')),
      },
    }),
    presetTypography(),
  ],
  transformers: [
    transformerDirectives(), // @apply bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded;
    transformerVariantGroup(), // hover:(bg-gray-400 font-medium) font-(light mono)
  ],
  shortcuts: {
    'flex-center': ['flex', 'justify-center', 'items-center'],
  },
  theme: {
    colors: makeColors(),
  },
})

function makeColors() {
  const data = {
    primary: 'var(--el-color-primary, #409eff)',
  }
  for (let i = 1; i < 10; i++) {
    data[`primary-light-${i}`] = `var(--el-color-primary-light-${i}, #409eff)`
    data[`primary-dark-${i}`] = `var(--el-color-primary-dark-${i}, #409eff)`
  }
  return data
}
