import { Button, DatePicker, Form, Input, InputNumber, Select, Space } from 'antd'
import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { XIcon } from '../x-icon'

export type SelectOption = { label: string; value: string | number | boolean | null | undefined }

export interface TopSearchSchema {
  field: string
  label?: string
  /** 组件名：Select / Input / DatePicker / 自定义 ReactNode */
  component: string | ReactNode
  props?: Record<string, unknown>
  options?: SelectOption[]
  width?: string
  order?: number | string
  defaultValue?: string | number | boolean | null | undefined
}

export interface XTopSearchProps {
  /** 搜索项配置 */
  schemas?: TopSearchSchema[]
  /** 初始值 */
  initialValues?: Record<string, unknown>
  className?: string
  loading?: boolean
  /** reset 为 true 表示点击清除后的搜索 */
  onSearch?: (value: Record<string, unknown>, reset?: boolean) => void
}

/** 支持的内置控件；其余名称按自定义组件处理。 */
const BUILTIN_COMPONENTS = new Set(['Select', 'Input', 'DatePicker', 'InputNumber'])

/**
 * 顶部搜索栏：schema 驱动。
 * 字段顺序按 order 升序；清除时把所有字段置空再触发一次 search(reset=true)。
 */
export function XTopSearch(props: XTopSearchProps) {
  const { schemas = [], initialValues, className = '', loading, onSearch } = props
  const [form] = Form.useForm()
  const [values, setValues] = useState<Record<string, unknown>>({})

  // schema 变化时补齐默认值，不覆盖用户已输入内容。
  useEffect(() => {
    setValues((prev) => {
      const next = { ...prev }
      for (const item of schemas) {
        if (next[item.field] === undefined && item.defaultValue !== undefined) {
          next[item.field] = item.defaultValue
        }
      }
      return next
    })
  }, [schemas])

  const sortedSchemas = useMemo(() => {
    return [...schemas].map((item) => ({ ...item, width: item.width || '200px' })).sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0))
  }, [schemas])

  const handleSearch = () => {
    onSearch?.({ ...(initialValues || {}), ...values }, false)
  }

  const handleReset = () => {
    const next: Record<string, unknown> = {}
    for (const item of schemas) {
      next[item.field] = undefined
    }
    setValues(next)
    form.resetFields()
    onSearch?.(next, true)
  }

  const renderControl = (item: TopSearchSchema) => {
    const commonProps = {
      style: { width: item.width },
      allowClear: true,
      value: values[item.field] as never,
      onChange: (value: unknown) => setValues((prev) => ({ ...prev, [item.field]: value })),
      ...(item.props || {}),
    }

    if (typeof item.component !== 'string') {
      return item.component
    }

    if (BUILTIN_COMPONENTS.has(item.component)) {
      switch (item.component) {
        case 'Select':
          return (
            <Select {...commonProps} options={(item.options || []).map((option) => ({ label: option.label, value: option.value as never }))} />
          )
        case 'DatePicker':
          return <DatePicker {...commonProps} />
        case 'InputNumber':
          return <InputNumber {...commonProps} />
        default:
          return <Input {...commonProps} placeholder={item.props?.placeholder as string | undefined} />
      }
    }

    // 非内置名称无法在 React 中按字符串渲染，退化为输入框并给出提示。
    console.warn(`[x-top-search] 未识别的组件 "${item.component}"，已降级为 Input`)
    return <Input {...commonProps} />
  }

  return (
    <div className={`admin-top-search${className ? ` ${className}` : ''}`}>
      <Form form={form} className="admin-top-search__form" layout="inline" onFinish={handleSearch}>
        {sortedSchemas.map((item) => (
          <Form.Item key={item.field} label={item.label} className="admin-top-search__item">
            {renderControl(item)}
          </Form.Item>
        ))}
        <div className="admin-top-search__actions">
          <Space>
            <Button type="primary" loading={loading} onClick={handleSearch}>
              <XIcon name="ep:search" size={14} />
              搜索
            </Button>
            <Button onClick={handleReset}>
              <XIcon name="ep:refresh-right" size={14} />
              清除
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  )
}

export default XTopSearch
