import emitter from './bus'
import { message } from './message'

export interface WebSocketMessage {
  userId: number
  chatId: number | string
  messageType: string
  content: string
  reasoningContent: string
  contentType: string
  done: boolean
  createTime: string
  role: string
  token?: string
  topicId?: number
  data?: unknown
  aiModel: string
  error: boolean
  errorMessage: string
  chatNo?: string
}

export interface WebSocketUserContext {
  token: string
  webSocketOnData: (msg: WebSocketMessage) => void
  url: string
}

let socket: WebSocket | undefined
let reconnectTimer: ReturnType<typeof setTimeout> | undefined
let heartbeatTimer: ReturnType<typeof setInterval> | undefined
let currentContext: WebSocketUserContext | undefined
let manualClosed = false

const HEARTBEAT_INTERVAL = 5 * 60 * 1000
const RECONNECT_DELAY = 3000

const clearTimers = () => {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = undefined
  }
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer)
    heartbeatTimer = undefined
  }
}

const connect = () => {
  if (!currentContext) return
  try {
    socket = new WebSocket(currentContext.url)
  } catch (error) {
    console.error('[admin-core] WebSocket 创建失败', error)
    scheduleReconnect()
    return
  }

  socket.onopen = () => {
    // 连接建立后按固定间隔发送心跳，服务端回 'pong' 即视为存活。
    heartbeatTimer = setInterval(() => {
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send('ping')
      }
    }, HEARTBEAT_INTERVAL)
  }

  socket.onmessage = (event: MessageEvent) => {
    const data = event.data
    if (typeof data !== 'string' || data === 'pong' || data === 'close') {
      return
    }
    try {
      const msg = JSON.parse(data) as WebSocketMessage
      // 只处理当前登录身份的消息，避免切换账号后串消息。
      if (!currentContext || msg.token !== currentContext.token) return
      if (msg.error) {
        message.error(msg.errorMessage)
      }
      emitter.emit(msg.messageType, msg)
      currentContext.webSocketOnData(msg)
    } catch (error) {
      console.error('[admin-core] WebSocket 消息解析失败', error)
    }
  }

  socket.onclose = () => {
    clearTimers()
    socket = undefined
    if (!manualClosed) {
      scheduleReconnect()
    }
  }

  socket.onerror = () => {
    // onerror 之后一定触发 onclose，重连逻辑只放在 onclose，避免重复连接。
  }
}

const scheduleReconnect = () => {
  if (manualClosed || reconnectTimer) return
  reconnectTimer = setTimeout(() => {
    reconnectTimer = undefined
    connect()
  }, RECONNECT_DELAY)
}

/** 建立长连接；重复调用会先关闭旧连接，保证全局只有一条。 */
export const initWebSocket = (userContext: WebSocketUserContext) => {
  currentContext = userContext
  manualClosed = false
  clearTimers()
  if (socket) {
    socket.onclose = null
    socket.close()
    socket = undefined
  }
  connect()
}

export const closeWebSocket = () => {
  manualClosed = true
  clearTimers()
  if (socket?.readyState === WebSocket.OPEN) {
    socket.close()
  }
  socket = undefined
  currentContext = undefined
}

export const sendMessage = async (wsData: unknown) => {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(wsData))
  }
}

/** 当前连接状态，供业务侧展示「在线/离线」。 */
export const getWebSocketState = (): number => socket?.readyState ?? WebSocket.CLOSED
