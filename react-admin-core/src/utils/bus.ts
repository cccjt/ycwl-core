import type { WebSocketMessage } from './webSocket'

export type BusHandler = (payload: WebSocketMessage) => void

/** 极简全局事件总线，替代 Vue 版的 mitt，保持 on/off/emit 语义。 */
export interface Emitter {
  on: (event: string, handler: BusHandler) => Emitter
  off: (event: string, handler?: BusHandler) => Emitter
  emit: (event: string, payload: WebSocketMessage) => void
  clear: () => void
}

const BUS_KEY = Symbol.for('ycwlsoft_admin_core_event_bus')

const createEmitter = (): Emitter => {
  const handlers = new Map<string, Set<BusHandler>>()
  return {
    on(event, handler) {
      if (!handlers.has(event)) handlers.set(event, new Set())
      handlers.get(event)!.add(handler)
      return this
    },
    off(event, handler) {
      if (!handler) {
        handlers.delete(event)
        return this
      }
      handlers.get(event)?.delete(handler)
      return this
    },
    emit(event, payload) {
      handlers.get(event)?.forEach((handler) => {
        try {
          handler(payload)
        } catch (error) {
          console.error(`[admin-core] 事件 ${event} 处理失败`, error)
        }
      })
    },
    clear() {
      handlers.clear()
    },
  }
}

/** 单例挂到 globalThis，避免多入口打包后出现两份总线。 */
const globalObject = globalThis as unknown as Record<PropertyKey, unknown>
if (!globalObject[BUS_KEY]) {
  globalObject[BUS_KEY] = createEmitter()
}

export const emitter = globalObject[BUS_KEY] as Emitter
export default emitter
