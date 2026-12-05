import mitt, { Emitter } from 'mitt'
import type { WebSocketMessage } from './WebSockUtil'

// 定义事件类型，允许任意字符串键
type Events = {
  [key: string]: WebSocketMessage
}
const key = Symbol.for('unique_emitter_instance')
const globalObject = globalThis as any

if (!globalObject[key]) {
  globalObject[key] = mitt<Events>()
}

const emitter: Emitter<Events> = globalObject[key]
export { emitter }
export default emitter
