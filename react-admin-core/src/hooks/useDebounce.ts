import { useCallback, useEffect, useRef } from 'react'

/**
 * 防抖回调，替代 v-debounce 指令。
 * 返回的函数引用稳定（依赖 callback 与 wait），组件卸载时自动清理定时器。
 */
export function useDebouncedCallback<Args extends unknown[]>(callback: (...args: Args) => void, wait = 300) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  return useCallback(
    (...args: Args) => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        callback(...args)
      }, wait)
    },
    [callback, wait],
  )
}

/**
 * 节流回调，替代 v-debounce 的高频场景。
 * 采用「首次立即执行 + 间隔内忽略」的策略，适合按钮防连点。
 */
export function useThrottledCallback<Args extends unknown[]>(callback: (...args: Args) => void, wait = 500) {
  const lastRef = useRef(0)

  return useCallback(
    (...args: Args) => {
      const now = Date.now()
      if (now - lastRef.current < wait) return
      lastRef.current = now
      callback(...args)
    },
    [callback, wait],
  )
}

export { useDebouncedCallback as useDebounce, useThrottledCallback as useThrottle }
