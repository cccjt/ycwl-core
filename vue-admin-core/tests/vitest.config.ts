import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

// 独立运行契约测试，不加载库构建插件或生成发布产物。
export default defineConfig({
  // 协议实现与测试共用工作区声明的 Axios，避免旧安装残留的多实例掩盖行为。
  resolve: { alias: { axios: fileURLToPath(new URL('../node_modules/axios/index.js', import.meta.url)) } },
  test: { include: ['tests/**/*.test.ts', 'packages/admin-core/tests/**/*.test.ts'], environment: 'node' },
})
