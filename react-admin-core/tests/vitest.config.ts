import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// 协议与查询契约测试；渲染测试在文件内用 @vitest-environment jsdom 切换环境。
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { axios: fileURLToPath(new URL('../node_modules/axios/index.js', import.meta.url)) } },
  test: {
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    environment: 'node',
    setupFiles: ['tests/setup.ts'],
  },
})
