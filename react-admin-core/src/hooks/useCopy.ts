import { useCallback, useState } from 'react'
import { message } from '../utils/message'

/**
 * 复制文本到剪贴板，替代 v-copy 指令。
 * 优先使用 Clipboard API，不可用时回退到隐藏 textarea，保证 http 环境可用。
 */
export async function copyText(text: string): Promise<boolean> {
  if (!text) return false
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // 继续走回退方案
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    textarea.remove()
    return ok
  } catch {
    return false
  }
}

/** 复制并给出统一提示；失败时提示用户手动复制。 */
export function useCopy(options?: { tip?: string; errorTip?: string }) {
  const [copied, setCopied] = useState(false)

  const copy = useCallback(
    async (text: string) => {
      const ok = await copyText(text)
      setCopied(ok)
      if (ok) {
        message.success(options?.tip || '复制成功')
      } else {
        message.warning(options?.errorTip || '复制失败，请手动选择文本复制')
      }
      return ok
    },
    [options?.tip, options?.errorTip],
  )

  return { copy, copied }
}
