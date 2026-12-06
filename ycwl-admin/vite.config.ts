import { fileURLToPath, URL } from 'node:url'
import { loadEnv } from 'vite'
import type { ConfigEnv, UserConfig } from 'vite'
import Vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { createHtmlPlugin } from 'vite-plugin-html'
import { YcAdminCoreAutoImportResolver, YcAdminCoreResolver } from '@ycwlsoft/admin-core/resolver'

/**
 * 开发与构建共用同一份配置：
 * - 组件与常用方法按需自动导入，减少模板 import 噪音
 * - HTML 标题/描述由环境变量注入，避免打包产物写死项目名
 */
export default ({ command, mode }: ConfigEnv): UserConfig => {
  const env = loadEnv(mode, process.cwd())
  const resolvePath = (path: string) => fileURLToPath(new URL(path, import.meta.url))

  return {
    base: '/',
    clearScreen: true,
    server: {
      host: '127.0.0.1',
      port: 5173,
      open: false,
      hmr: { overlay: command === 'serve' },
    },
    define: {
      __VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.1.0'),
    },
    plugins: [
      Vue(),
      UnoCSS(),
      AutoImport({
        imports: [
          'vue',
          'vue-router',
          'pinia',
          '@vueuse/core',
          {
            'xe-utils': [['default', 'XEUtils']],
            '@/router': ['router'],
          },
        ],
        // admin-core 的 message、cache、generateMenus 等工具自动导入
        resolvers: [YcAdminCoreAutoImportResolver()],
        dts: 'types/auto-imports.d.ts',
        // 仅自动导入 store 模块，API 与页面逻辑保持显式 import，便于追踪
        dirs: ['src/store/modules'],
        // 组件库以 link: 方式位于工作区，必须排除，避免自动导入注入库产物造成重复声明
        exclude: [/[\\/]node_modules[\\/]/, /[\\/]vue-admin-core[\\/]/],
        vueTemplate: true,
      }),
      Components({
        dirs: ['src/components'],
        extensions: ['vue'],
        deep: true,
        include: [/\.vue$/, /\.vue\?vue/],
        dts: 'types/auto-components.d.ts',
        // admin-core 真实导出的组件 + Element Plus 按需组件；
        // 样式已由 element-plus/dist/index.css 全量引入，这里不再重复注入
        resolvers: [ElementPlusResolver({ importStyle: false }), YcAdminCoreResolver()],
        exclude: [/[\\/]node_modules[\\/]/],
      }),
      createHtmlPlugin({
        minify: true,
        // 入口模板统一放在 public 目录；插件会在开发期提供 history 回退，
        // 并在构建后把嵌套输出的 HTML 提升为 dist/index.html
        template: 'public/index.html',
        inject: {
          data: {
            title: env.VITE_APP_TITLE,
            description: env.VITE_APP_DESCRIPTION,
            keywords: env.VITE_APP_KEYWORDS,
          },
        },
      }),
    ],
    resolve: {
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.scss', '.css'],
      dedupe: ['vue', 'vue-router'],
      alias: {
        '@': resolvePath('./src'),
      },
    },
    build: {
      target: 'esnext',
      minify: 'esbuild',
      outDir: 'dist',
      assetsInlineLimit: 8 * 1024,
      sourcemap: false,
      assetsDir: 'static',
      // 示例项目通过 link: 直接消费组件库源码，单包体积偏大属预期；
      // 正式项目在业务侧做进一步按需拆分
      chunkSizeWarningLimit: 4096,
      rollupOptions: {
        // 入口 HTML 位于 public 目录，与 index.html 模板保持一致
        input: resolvePath('./public/index.html'),
        output: {
          chunkFileNames: 'static/js/[name]-[hash].js',
          entryFileNames: 'static/js/[name]-[hash].js',
          assetFileNames: 'static/[ext]/[name]-[hash].[ext]',
          // 基础框架与组件库单独分包，避免业务页面变更导致缓存整体失效
          manualChunks: {
            vue: ['vue', 'vue-router', 'pinia'],
            elementPlus: ['element-plus'],
          },
        },
      },
    },
  }
}
