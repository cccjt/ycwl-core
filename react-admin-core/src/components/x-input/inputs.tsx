import { Input, Tag } from 'antd'
import type { InputRef } from 'antd'
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { message } from '../../utils/message'
import { regexp_config } from '../../utils/regex'

export interface XInputKeywordProps {
  /** 关键词数组 */
  value?: string[]
  /** 兼容 Vue 版的 v-model 命名 */
  modelValue?: string[]
  placeholder?: string
  /** 最大数量，0 表示不限制 */
  max?: number
  disabled?: boolean
  className?: string
  /** 值变化回调 */
  onChange?: (value: string[]) => void
  /** 兼容 Vue 版的 update:modelValue */
  onUpdateModelValue?: (value: string[]) => void
}

export interface XInputKeywordRef {
  clear: () => void
}

const SPLIT_PATTERN = /[,;，；]$/

/**
 * 关键词输入：逗号/分号/中文逗号分隔成标签。
 * 输入过程中的末尾分隔符即触发提交，与 Vue 版 watch 行为一致。
 */
export const XInputKeyword = forwardRef<XInputKeywordRef, XInputKeywordProps>(function XInputKeyword(props, ref) {
  const { modelValue, value, placeholder = '请输入关键词,中间用;隔开', max = 0, disabled, className = '', onChange, onUpdateModelValue } = props
  const external = value ?? modelValue ?? []
  const [tags, setTags] = useState<string[]>(external)
  const [draft, setDraft] = useState('')

  // 用内容指纹比较数组：父组件每次渲染都会传新数组引用，直接依赖会不断重置内部标签。
  const externalKey = external.join('\u0001')
  useEffect(() => {
    setTags(Array.from(new Set(external)))
    if (external.length === 0) setDraft('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalKey])

  const commit = (next: string[]) => {
    setTags(next)
    onChange?.(next)
    onUpdateModelValue?.(next)
  }

  const pushTokens = (raw: string) => {
    const normalized = raw.replace(/[,;，；]/g, ',')
    const parts = normalized.split(',').filter(Boolean)
    if (parts.length === 0) return
    const next = [...tags]
    for (const part of parts) {
      if (!/^[\u4e00-\u9fa5\w./\\\- ]+$/.test(part)) {
        message.error('不支持的字符')
        continue
      }
      if (max > 0 && next.length >= max) {
        message.alertError(`超出数量! [${max}]个`)
        break
      }
      if (!next.includes(part)) next.push(part)
    }
    commit(next)
    setDraft('')
  }

  const handleChange = (text: string) => {
    setDraft(text)
    // 末尾出现分隔符即提交，等价于 Vue 版对 keyword 的 watch。
    if (SPLIT_PATTERN.test(text)) {
      pushTokens(text)
    }
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      pushTokens(draft)
    }
    // 空输入时按退格删除最后一个标签。
    if (event.key === 'Backspace' && !draft && tags.length > 0) {
      commit(tags.slice(0, -1))
    }
  }

  useImperativeHandle(ref, () => ({
    clear: () => {
      setTags([])
      setDraft('')
      onChange?.([])
      onUpdateModelValue?.([])
    },
  }))

  return (
    <div className={`x-keyword-input-box${className ? ` ${className}` : ''}`}>
      {tags.map((tag) => (
        <Tag
          key={tag}
          closable={!disabled}
          onClose={(event) => {
            event.preventDefault()
            commit(tags.filter((item) => item !== tag))
          }}
          className="x-keyword-input-box__tag"
        >
          {tag}
        </Tag>
      ))}
      <Input
        variant="borderless"
        value={draft}
        disabled={disabled}
        placeholder={tags.length > 0 ? '' : placeholder}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={handleKeyDown}
        className="x-keyword-input-box__input"
      />
    </div>
  )
})

export interface XInputMailProps {
  value?: string[]
  modelValue?: string[]
  placeholder?: string
  max?: number
  disabled?: boolean
  className?: string
  onChange?: (value: string[]) => void
  onUpdateModelValue?: (value: string[]) => void
}

export interface XInputMailRef {
  clear: () => void
}

const MAIL_SPLIT_PATTERN = /[\s+,;；，]$/

/** 邮箱输入：空格/逗号/分号分隔，逐个校验后生成标签。 */
export const XInputMail = forwardRef<XInputMailRef, XInputMailProps>(function XInputMail(props, ref) {
  const { modelValue, value, placeholder = '', max = 0, disabled, className = '', onChange, onUpdateModelValue } = props
  const external = value ?? modelValue ?? []
  const [tags, setTags] = useState<string[]>(external)
  const [draft, setDraft] = useState('')

  const externalKey = external.join('\u0001')
  useEffect(() => {
    setTags(Array.from(new Set(external)))
    if (external.length === 0) setDraft('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalKey])

  const commit = (next: string[]) => {
    setTags(next)
    onChange?.(next)
    onUpdateModelValue?.(next)
  }

  const pushTokens = (raw: string) => {
    const parts = raw
      .replace(/[\s+,;；，]/g, ',')
      .split(',')
      .filter(Boolean)
    if (parts.length === 0) return
    const next = [...tags]
    for (const part of parts) {
      if (!regexp_config.email.test(part)) {
        message.error(`邮箱格式不正确: ${part}`)
        continue
      }
      if (max > 0 && next.length >= max) {
        message.alertError(`超出数量! [${max}]个`)
        break
      }
      if (!next.includes(part)) next.push(part)
    }
    commit(next)
    setDraft('')
  }

  const handleChange = (text: string) => {
    setDraft(text)
    if (MAIL_SPLIT_PATTERN.test(text)) {
      pushTokens(text)
    }
  }

  useImperativeHandle(ref, () => ({
    clear: () => {
      setTags([])
      setDraft('')
      onChange?.([])
      onUpdateModelValue?.([])
    },
  }))

  return (
    <div className={`x-input-box${className ? ` ${className}` : ''}`}>
      {tags.map((tag) => (
        <Tag
          key={tag}
          closable={!disabled}
          onClose={(event) => {
            event.preventDefault()
            commit(tags.filter((item) => item !== tag))
          }}
          className="x-input-box__tag"
        >
          {tag}
        </Tag>
      ))}
      <Input
        variant="borderless"
        value={draft}
        disabled={disabled}
        placeholder={tags.length > 0 ? '' : placeholder}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            pushTokens(draft)
          }
        }}
        onBlur={() => {
          if (draft) pushTokens(draft)
        }}
        className="x-input-box__input"
      />
    </div>
  )
})

export interface XInputNumberProps {
  value?: string | number
  modelValue?: string | number
  placeholder?: string
  /** number：仅整数；float：允许小数；price：保留两位小数 */
  type?: 'number' | 'float' | 'price'
  max?: number
  min?: number
  disabled?: boolean
  className?: string
  /** 后置内容，等价于 Vue 版的 append 插槽 */
  addonAfter?: ReactNode
  onChange?: (value: string | number | undefined) => void
  onUpdateModelValue?: (value: string | number | undefined) => void
}

export interface XInputNumberRef {
  clear: () => void
  focus: () => void
}

/** 数字输入：按 type 过滤字符并夹紧到 [min, max]。 */
export const XInputNumber = forwardRef<XInputNumberRef, XInputNumberProps>(function XInputNumber(props, ref) {
  const { type = 'number', max = 0, min, disabled, placeholder = '', className = '', addonAfter, onChange, onUpdateModelValue } = props
  const external = props.value ?? props.modelValue ?? ''
  const [text, setText] = useState(String(external ?? ''))
  const inputRef = useRef<InputRef>(null)

  useEffect(() => {
    setText(String(external ?? ''))
  }, [external])

  const sanitize = (raw: string): string => {
    const val = raw ?? ''
    switch (type) {
      case 'number':
        return val.replace(/[^\d]/g, '')
      case 'float': {
        const next = val
          .replace(/[^\d.]+/g, '')
          .replace('.', '$#$')
          .replace(/\./g, '')
          .replace('$#$', '.')
        return next.length > 1 && next.indexOf('.') === 0 ? `0${next}` : next
      }
      case 'price': {
        let next = val
          .replace(/[^\d.]+/g, '')
          .replace('.', '$#$')
          .replace(/\./g, '')
          .replace('$#$', '.')
        if (next.length > 1 && next.indexOf('.') === 0) next = `0${next}`
        if (next.indexOf('.') !== -1) next = next.substring(0, next.indexOf('.') + 3)
        return next
      }
      default:
        return val
    }
  }

  const handleChange = (raw: string) => {
    const cleaned = sanitize(raw)
    let finalValue: string | number = cleaned
    if (max > 0 && Number(cleaned) > max) finalValue = max
    if (typeof min === 'number' && cleaned !== '' && Number(cleaned) < min) finalValue = min
    const next = finalValue === '' ? undefined : (typeof finalValue === 'number' ? finalValue : Number(finalValue))
    setText(String(finalValue ?? ''))
    onChange?.(next)
    onUpdateModelValue?.(next)
  }

  useImperativeHandle(ref, () => ({
    clear: () => {
      setText('')
      onChange?.(undefined)
      onUpdateModelValue?.(undefined)
    },
    focus: () => inputRef.current?.focus(),
  }))

  return (
    <div className={`x-input-number${className ? ` ${className}` : ''}`}>
      <Input
        ref={inputRef}
        value={text}
        inputMode="decimal"
        disabled={disabled}
        placeholder={placeholder}
        onChange={(event) => handleChange(event.target.value)}
        addonAfter={addonAfter}
      />
    </div>
  )
})

export default XInputNumber
