/// <reference types="vite/client" />
/// <reference types="@ycwlsoft/admin-core/types" />

// admin-core 的全局类型、Vite 环境变量与 .vue 模块声明统一放在此处
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const vueComponent: DefineComponent<{}, {}, any>
  export default vueComponent
}

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string
  readonly VITE_APP_KEYWORDS: string
  readonly VITE_APP_DESCRIPTION: string
  readonly VITE_API_BASE_PATH: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** 构建时由 Vite define 注入的 package 版本号 */
declare const __VERSION__: string
