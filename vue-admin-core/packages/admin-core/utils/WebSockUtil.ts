import emitter from '../utils/bus'
import XEUtils from 'xe-utils'
import { useWebSocket } from '@vueuse/core'
import { message } from './Message'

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

let WEB_SOCKET: WebSocket | undefined
export const initWebSocket = (userContext: WebSocketUserContext) => {
  useWebSocket(userContext.url, {
    autoReconnect: true,
    heartbeat: {
      message: 'ping',
      interval: 5 * 60 * 1000,
      pongTimeout: 10 * 60 * 1000,
    },
    onMessage(ws, event) {
      if (event.data === 'pong') return
      if (event.data === 'close') {
        return
      }
      const msg: WebSocketMessage = JSON.parse(event.data)
      if (msg.token === userContext.token) {
        if (msg.error) {
          message.error(msg.errorMessage)
        }
        emitter.emit(msg.messageType, msg)
        userContext.webSocketOnData(msg)
      }
    },
    onConnected: (ws: WebSocket) => {
      WEB_SOCKET = ws
    },
    onDisconnected: (ws: WebSocket, event: CloseEvent) => {
      WEB_SOCKET = undefined
    },
  })
}

export const closeWebSocket = () => {
  if (WEB_SOCKET?.readyState === 1) {
    WEB_SOCKET?.close()
    WEB_SOCKET = undefined
  }
}
export const sendMessage = async (wsData: unknown) => {
  if (WEB_SOCKET?.readyState === 1) {
    WEB_SOCKET?.send(JSON.stringify(wsData))
  }
}
