import { defineConfig, type UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import { existsSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'

/**
 * 需要外置的运行时依赖；全部由消费方安装，库产物不内联框架代码。
 * 用前缀正则匹配，避免 `echarts/core`、`antd/es/...` 这类子路径被漏掉后打进产物。
 */
const EXTERNALS: RegExp[] = [
  /^react(\/|$)/,
  /^react-dom(\/|$)/,
  /^react-router-dom(\/|$)/,
  /^antd(\/|$)/,
  /^@ant-design\/icons(\/|$)/,
  /^@iconify\/react(\/|$)/,
  /^axios(\/|$)/,
  /^dayjs(\/|$)/,
  /^echarts(\/|$)/,
  /^nprogress(\/|$)/,
  /^crypto-js(\/|$)/,
  /^jsencrypt(\/|$)/,
  /^marked(\/|$)/,
  /^province-city-china(\/|$)/,
  /^@wangeditor\/editor(\/|$)/,
]

/**
 * 判断是否外置。
 * CSS 必须走打包，否则 wangeditor 的编辑器样式不会进入 dist/style.css；
 * 其余按 EXTERNALS 前缀匹配。
 * 说明：province-city-china 的 level.json 保持外置，由 bundler 处理 JSON 导入，
 * 避免 preserveModules 把 node_modules 的物理路径写进产物。
 */
const isExternal = (id: string): boolean => {
  if (id.endsWith('.css') || id.endsWith('.scss')) return false
  return EXTERNALS.some((pattern) => pattern.test(id))
}

/** 递归收集 utils / config 下的 .ts 入口，保持与 Vue 版一致的深路径导出。 */
function listTsFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  const result: string[] = []
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, name.name)
    if (name.isDirectory()) {
      result.push(...listTsFiles(full))
    } else if (name.name.endsWith('.ts') && !name.name.endsWith('.test.ts') && !name.name.endsWith('.spec.ts')) {
      result.push(full)
    }
  }
  return result
}

/** 多入口清单：主入口 + 子路径聚合入口 + 每个组件/工具单独入口。 */
function buildLibEntries(rootDir: string): Record<string, string> {
  const entries: Record<string, string> = {
    index: resolve(rootDir, 'src/index.ts'),
    'components/index': resolve(rootDir, 'src/components/index.ts'),
    'layout/index': resolve(rootDir, 'src/layout/index.ts'),
    'config/index': resolve(rootDir, 'src/config/index.ts'),
    'utils/index': resolve(rootDir, 'src/utils/index.ts'),
    'hooks/index': resolve(rootDir, 'src/hooks/index.ts'),
  }

  const componentsDir = resolve(rootDir, 'src/components')
  if (existsSync(componentsDir)) {
    for (const name of readdirSync(componentsDir)) {
      const indexPath = resolve(componentsDir, name, 'index.ts')
      if (existsSync(indexPath)) {
        entries[`components/${name}/index`] = indexPath
      }
    }
  }

  for (const dir of ['utils', 'config', 'hooks']) {
    const abs = resolve(rootDir, 'src', dir)
    for (const file of listTsFiles(abs)) {
      const base = file.replace(/\\/g, '/').split('/').pop()!.replace(/\.ts$/, '')
      if (base === 'index') continue
      entries[`${dir}/${base}`] = file
    }
  }

  return entries
}

export default defineConfig((): UserConfig => {
  const entries = buildLibEntries(__dirname)
  // 仅库构建时打印入口数量，便于排查深路径产物缺失。
  console.log('[react-admin-core] lib entries:', Object.keys(entries).length)

  return {
    plugins: [
      react(),
      dts({
        tsconfigPath: './tsconfig.build.json',
        entryRoot: 'src',
        outDir: 'dist',
        // 保留源码目录结构，使 exports 中的 dist/components/*/index.d.ts 真实存在。
        insertTypesEntry: false,
        rollupTypes: false,
        copyDtsFiles: false,
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
      extensions: ['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      lib: {
        entry: entries,
        formats: ['es'],
        // 统一输出 dist/style.css，消费方只导入一个样式入口。
        cssFileName: 'style',
        fileName: (_format, entryName) => `${entryName}.js`,
      },
      rollupOptions: {
        external: isExternal,
        output: {
          exports: 'named',
          // 保留源码模块结构：深路径产物与源码一一对应，便于按需加载与问题定位。
          preserveModules: true,
          preserveModulesRoot: 'src',
          entryFileNames: '[name].js',
        },
      },
      sourcemap: true,
      target: 'esnext',
      cssCodeSplit: false,
      minify: 'esbuild',
      chunkSizeWarningLimit: 2000,
    },
    css: {
      preprocessorOptions: {
        scss: { charset: false },
      },
    },
    esbuild: {
      drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    },
  }
})
