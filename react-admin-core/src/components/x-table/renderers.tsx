import { DatePicker, Image } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import type { ReactNode } from 'react'
import { message } from '../../utils/message'
import type { XTableRenderParams, XTableRendererName, Recordable } from './types'

type Renderer = (params: XTableRenderParams) => ReactNode

/** 渲染器注册表：业务侧可注册自己的列渲染方式。 */
const rendererRegistry = new Map<string, Renderer>()

export const registerTableRenderer = (name: XTableRendererName, renderer: Renderer) => {
  rendererRegistry.set(name, renderer)
}

export const getTableRenderer = (name?: XTableRendererName): Renderer | undefined => (name ? rendererRegistry.get(name) : undefined)

/** 单元格通用容器：4 行截断 + 点击查看完整内容。 */
const cellClassName = 'x-cell-text'

const showFullContent = (content: string) => {
  message.content(content)
}

const toText = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  return typeof value === 'string' ? value : String(value)
}

/** 纯文本：超长截断，点击弹窗看全文（对应 Vue 版 XText 渲染器）。 */
registerTableRenderer('text', ({ value }) => {
  const content = toText(value)
  return (
    <div className={cellClassName} onClick={() => content && showFullContent(content)}>
      {content}
    </div>
  )
})

/** HTML：按富文本渲染，点击弹窗看全文（对应 XHtml 渲染器）。 */
registerTableRenderer('html', ({ value }) => {
  const content = toText(value)
  return <div className={cellClassName} dangerouslySetInnerHTML={{ __html: content }} onClick={() => content && showFullContent(content)} />
})

/** 图片：80x50 缩略图，可点击预览（对应 XImg 渲染器）。 */
registerTableRenderer('img', ({ value }) => {
  const src = toText(value)
  if (!src) return null
  return <Image src={src} width={80} height={50} style={{ objectFit: 'contain' }} />
})

/** 附件预览：按 row.type 区分图片/视频/普通链接（对应 XPreview 渲染器）。 */
registerTableRenderer('preview', ({ row, value }) => {
  const src = toText(value)
  const type = toText((row as Recordable).type)
  if (!src) return null

  if (type.indexOf('image/') === 0) {
    return <Image src={src} width={80} height={50} style={{ objectFit: 'contain' }} />
  }
  if (type.indexOf('video/') === 0) {
    return <video src={src} width={160} controls />
  }
  return (
    <a href={src} target="_blank" rel="noreferrer" className={cellClassName}>
      {src}
    </a>
  )
})

/** 日期：行内可编辑（对应 XDataPicker 渲染器）。 */
registerTableRenderer('dataPicker', ({ row, column, value, onCellChange }) => {
  const type = 'datetime'
  return (
    <DatePicker
      showTime={type === 'datetime'}
      style={{ width: '100%' }}
      value={value ? dayjs(toText(value)) : undefined}
      onChange={(date: Dayjs | null) => onCellChange?.(row, column.field, date ? date.format('YYYY-MM-DD HH:mm:ss') : undefined)}
    />
  )
})

/** 日期区间：行内可编辑（对应 XDataTimePicker 渲染器）。 */
registerTableRenderer('dataTimePicker', ({ row, column, value, onCellChange }) => {
  const range = Array.isArray(value) ? (value as unknown[]) : []
  const dates = range.length === 2 ? ([dayjs(toText(range[0])), dayjs(toText(range[1]))] as [Dayjs, Dayjs]) : undefined
  return (
    <DatePicker.RangePicker
      style={{ width: '100%' }}
      value={dates}
      placeholder={['开始日期', '结束日期']}
      onChange={(next) => {
        if (!next || !next[0] || !next[1]) {
          onCellChange?.(row, column.field, undefined)
          return
        }
        onCellChange?.(row, column.field, [next[0].format('YYYY-MM-DD HH:mm:ss'), next[1].format('YYYY-MM-DD HH:mm:ss')])
      }}
    />
  )
})

/** 金额：千分位 + 两位小数（等价 Vue 版的 formatAmount）。 */
registerTableRenderer('amount', ({ value }) => {
  const num = Number(value)
  if (!Number.isFinite(num)) return ''
  return <span>{num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
})

/** 银行卡：每 4 位空格分隔（等价 formatBankcard）。 */
registerTableRenderer('bankcard', ({ value }) => toText(value).replace(/(\d{4})(?=\d)/g, '$1 '))

export { rendererRegistry }
