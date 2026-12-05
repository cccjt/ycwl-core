import { useCallback, useEffect, useRef } from 'react'

export interface LongPressHandlers {
  onLongPress: () => void
  /** 长按判定时长，默认 600ms */
  delay?: number
  disabled?: boolean
}

/**
 * 长按手势，替代 v-longpress 指令。
 * 返回可展开到元素上的事件处理器（移动端与鼠标通用）。
 */
export function useLongPress({ onLongPress, delay = 600, disabled = false }: LongPressHandlers) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const triggeredRef = useRef(false)

  // 只清理定时器；triggered 的读取发生在事件回调中，不在渲染期。
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const start = useCallback(() => {
    if (disabled) return
    triggeredRef.current = false
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      triggeredRef.current = true
      onLongPress()
    }, delay)
  }, [disabled, delay, onLongPress])

  const end = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = undefined
    }
  }, [])

  return {
    onMouseDown: start,
    onMouseUp: end,
    onMouseLeave: end,
    onTouchStart: start,
    onTouchEnd: end,
    onTouchCancel: end,
    /** 长按已触发时，调用方可据此阻止随后的 click */
    hasTriggered: () => triggeredRef.current,
  }
}
