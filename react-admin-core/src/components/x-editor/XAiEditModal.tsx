import { marked } from 'marked'
import { Button, Input } from 'antd'
import { useEffect, useState } from 'react'
import { emitter } from '../../utils/bus'
import type { WebSocketMessage } from '../../utils/webSocket'
import { XModal } from '../x-modal'

export interface XAiEditModalProps {
  /** 是否显示 */
  open?: boolean
  modelValue?: boolean
  /** 待修改的原始 HTML */
  content?: string
  /** 初始提示词 */
  aiPrompt?: string
  onClose?: (result: string | false) => void
}

/**
 * AI 内容改写弹窗。
 * 与 Vue 版一样通过事件总线 `ai-rewrite` 接收流式结果，业务侧只负责
 * 在点击「处理」时发起请求并持续 emit，本组件不绑定任何接口。
 */
export function XAiEditModal(props: XAiEditModalProps) {
  const { open, modelValue, content = '', aiPrompt = '', onClose } = props
  const visible = open ?? modelValue ?? false
  const [prompt, setPrompt] = useState(aiPrompt)
  const [htmlContent, setHtmlContent] = useState(content)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (visible) {
      setHtmlContent(content)
      setPrompt(aiPrompt)
    }
  }, [visible, content, aiPrompt])

  // 订阅业务侧推送的流式改写结果。
  useEffect(() => {
    if (!visible) return undefined
    const handler = (msg: WebSocketMessage) => {
      const parsed = marked.parse(msg.content, {}) as string
      setHtmlContent(parsed)
      if (msg.done) setLoading(false)
    }
    emitter.on('ai-rewrite', handler)
    return () => {
      emitter.off('ai-rewrite', handler)
    }
  }, [visible])

  const handleRequest = () => {
    if (!content) return
    setLoading(true)
    // 业务侧监听该事件后调用 AI 接口，并按流式结果 emit('ai-rewrite', msg)。
    emitter.emit('ai-rewrite-request', { prompt, content } as unknown as WebSocketMessage)
  }

  return (
    <XModal
      open={visible}
      title="修改内容"
      width={1000}
      showFooter={false}
      onClose={() => onClose?.(false)}
      footer={
        <div className="x-ai-edit__footer">
          <Button loading={loading} onClick={() => onClose?.(false)}>
            关闭
          </Button>
          <Button type="primary" loading={loading} onClick={handleRequest}>
            处理
          </Button>
          <Button type="primary" ghost loading={loading} onClick={() => onClose?.(htmlContent)}>
            使用
          </Button>
        </div>
      }
    >
      <div className="x-ai-edit">
        <div className="x-ai-edit__label">内容</div>
        <div className="x-ai-edit__document" dangerouslySetInnerHTML={{ __html: htmlContent }} />
        <div className="x-ai-edit__label" style={{ marginTop: 20 }}>
          提示词
        </div>
        <Input.TextArea rows={3} value={prompt} placeholder="需要AI怎么处理?" onChange={(event) => setPrompt(event.target.value)} />
      </div>
    </XModal>
  )
}

export default XAiEditModal
