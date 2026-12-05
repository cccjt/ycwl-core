import { defineConfig, type UserConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import Components from 'unplugin-vue-components/vite'
import UnoCSS from 'unocss/vite'
import { resolve, dirname, join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { readFileSync, existsSync, readdirSync } from 'node:fs'

// 判断是否为构建模式（库模式）
// 当运行 vite build 命令时，启用库模式构建
const isBuildMode = process.env.BUILD_MODE === 'lib' || (process.argv.includes('build') && !process.argv.includes('dev'))
const shouldDropConsole = process.env.ADMIN_CORE_DROP_CONSOLE === 'true'

function listTsFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter(
      (n) => n.endsWith('.ts') && !n.endsWith('.test.ts') && !n.endsWith('.spec.ts') && !n.includes('index copy') && n !== 'file-reader.ts', // 排除 file-reader.ts，因为它依赖 Node.js 模块
    )
    .map((n) => join(dir, n))
}

function buildLibEntries(rootDir: string) {
  const entries: Record<string, string> = {
    index: resolve(rootDir, 'index.ts'),
    resolver: resolve(rootDir, 'resolver.ts'),
    'components/index': resolve(rootDir, 'components', 'index.ts'),
    'layout/index': resolve(rootDir, 'layout', 'index.ts'),
  }

  // components/*/index.ts
  const componentsDir = resolve(rootDir, 'components')
  if (existsSync(componentsDir)) {
    for (const name of readdirSync(componentsDir)) {
      const indexPath = resolve(componentsDir, name, 'index.ts')
      if (existsSync(indexPath)) {
        entries[`components/${name}/index`] = indexPath
      }
    }
  }

  // utils/*.ts
  for (const file of listTsFiles(resolve(rootDir, 'utils'))) {
    const base = file.split(/[\\/]/).pop()!.replace(/\.ts$/, '')
    entries[`utils/${base}`] = file
  }

  // config/*.ts
  for (const file of listTsFiles(resolve(rootDir, 'config'))) {
    const base = file.split(/[\\/]/).pop()!.replace(/\.ts$/, '')
    entries[`config/${base}`] = file
  }

  // directives/*.ts
  for (const file of listTsFiles(resolve(rootDir, 'directives'))) {
    const base = file.split(/[\\/]/).pop()!.replace(/\.ts$/, '')
    entries[`directives/${base}`] = file
  }

  // hook/*.ts（兼容旧路径）
  const hookDir = resolve(rootDir, 'hook')
  for (const file of listTsFiles(hookDir)) {
    const base = file.split(/[\\/]/).pop()!.replace(/\.ts$/, '')
    entries[`hook/${base}`] = file
  }

  return entries
}

// https://vitejs.dev/config/
export default defineConfig((_env) => {
  // DEBUG: 仅在库构建时输出入口清单，便于排查 deep import 产物缺失
  if (isBuildMode) {
    const entries = buildLibEntries(__dirname)
    console.log('[admin-core] lib entries:', Object.keys(entries).length)
    console.log(Object.keys(entries).slice(0, 20))
  }

  const config: UserConfig = {
    plugins: [
      vue(),
      vueJsx(),
      UnoCSS(),
      // 自动导入 Vue API
      // 类型定义生成 - 仅在构建模式下启用（临时禁用以避免类型错误）
      // ...(isBuildMode
      //   ? [
      //       dts({
      //         include: [
      //           'components/**/*.ts',
      //           'components/**/*.tsx',
      //           'components/**/*.vue',
      //           'utils/**/*.ts',
      //           'hook/**/*.ts',
      //           'directives/**/*.ts',
      //           'config/**/*.ts',
      //           'index.ts',
      //           'resolver.ts',
      //         ],
      //         exclude: ['**/*.test.ts', '**/*.spec.ts', 'node_modules', 'utils/file-reader.ts'],
      //         outDir: 'dist/types',
      //         copyDtsFiles: true,
      //       }),
      //     ]
      //   : []),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./', import.meta.url)),
      },
      extensions: ['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json', '.vue'],
    },
    // 仅在构建模式下使用库模式
    ...(isBuildMode
      ? {
          build: {
            outDir: 'dist',
            emptyOutDir: true,
            lib: {
              entry: buildLibEntries(__dirname),
              name: 'YcwlsoftAdminCore',
              formats: ['es'],
              cssFileName: 'style',
              // 关键：多入口时按 entryName 输出，确保生成 dist/components/*/index.js 等真实文件
              fileName: (_format, entryName) => `${entryName}.js`,
            },
            rollupOptions: {
              // 多入口已由 build.lib.entry 提供
              external: [
                'vue',
                'vue-router',
                'element-plus',
                '@element-plus/icons-vue',
                'pinia',
                'axios',
                'echarts',
                'vxe-table',
                'vxe-pc-ui',
                'xe-utils',
                '@vueuse/core',
                '@vueuse/shared',
                '@wangeditor/editor',
                '@wangeditor/editor-for-vue',
                'marked',
                'jsencrypt',
                'crypto-js',
                'nprogress',
                'mitt',
                'prismjs',
                'vue-draggable-plus',
                'vue-prism-editor',
                '@iconify/vue',
                // Node.js 内置模块
                'fs',
                'node:fs',
                'path',
                'node:path',
                'url',
                'node:url',
              ],
              output: {
                exports: 'named',
                globals: {
                  vue: 'Vue',
                  'vue-router': 'VueRouter',
                  'element-plus': 'ElementPlus',
                  pinia: 'Pinia',
                  axios: 'axios',
                  echarts: 'echarts',
                  'vxe-table': 'VXETable',
                  'vxe-pc-ui': 'VXEPCUI',
                  'xe-utils': 'XEUtils',
                  '@vueuse/core': 'VueUse',
                  '@wangeditor/editor': 'WangEditor',
                  '@wangeditor/editor-for-vue': 'WangEditorForVue',
                  marked: 'marked',
                  jsencrypt: 'JSEncrypt',
                  'crypto-js': 'CryptoJS',
                  nprogress: 'NProgress',
                  mitt: 'mitt',
                  prismjs: 'Prism',
                  'vue-draggable-plus': 'VueDraggablePlus',
                  'vue-prism-editor': 'VuePrismEditor',
                  '@iconify/vue': 'IconifyVue',
                },
              },
            },
            // 构建后是否生成 source map 文件
            sourcemap: true,
            // 设置最终构建的浏览器兼容目标
            target: 'esnext',
            // 构建大小警告阈值（kb）
            chunkSizeWarningLimit: 1000,
            // 输出稳定的单一样式文件，便于消费端通过 sideEffects 自动带入
            cssCodeSplit: false,
            // 构建后是否压缩代码
            minify: 'terser',
            terserOptions: {
              compress: {
                drop_console: shouldDropConsole,
                drop_debugger: true,
              },
              // 关键：禁用变量/函数名混淆，避免多入口/下游打包时出现 `Identifier "h" has already been declared`
              // Vue SFC 编译后的 hoisted 常量在混淆后容易变成 `g/v/w/h` 这类短名，某些下游工具 scope-hoist 时可能发生冲突
              mangle: false,
            },
          },
        }
      : {}),
    // CSS 配置
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '',
          charset: false,
        },
        less: {
          javascriptEnabled: true,
          modifyVars: {},
        },
      },
      postcss: {
        plugins: [],
      },
    },
    // 优化配置
    optimizeDeps: {
      include: ['vue', 'vue-router', 'element-plus', 'pinia', '@vueuse/core'],
      exclude: [],
    },
    // 定义全局常量替换
    define: {
      __VUE_OPTIONS_API__: true,
      __VUE_PROD_DEVTOOLS__: false,
    },
    // ESBuild 配置
    esbuild: {
      // 生产环境移除 console 和 debugger
      drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    },
  }

  return config
})
