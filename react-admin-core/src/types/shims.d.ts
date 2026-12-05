/** Vite 允许在库内直接导入 CSS；类型层面统一声明。 */
declare module '*.css'
declare module '*.scss'

/** province-city-china 未提供 JSON 的类型声明。 */
declare module 'province-city-china/dist/level.json' {
  const data: unknown
  export default data
}
