import { Col, Divider, Form, Row, Tooltip } from 'antd'
import type { FormItemProps as AntdFormItemProps, FormProps as AntdFormProps, Rule } from 'antd/es/form'
import type { ReactNode } from 'react'
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { isNumber } from '../../utils/regex'
import { XIcon } from '../x-icon'
import { renderFieldControl } from './fields'
import { initModel, resolveLabelCol, setByPath, setGridProp } from './helper'
import type { FormProps, FormSchema, FormSetPropsType, Recordable, XFormProps, XFormRef } from './types'

const cloneSchema = (list: FormSchema[] = []): FormSchema[] => list.map((item) => ({ ...item }))

/**
 * schema 驱动表单。
 *
 * 与 Vue 版的差异（必要且已最小化）：
 * 1. addSchema/delSchema 操作内部 state，React 无法通过原地 splice 触发重渲染；
 * 2. Vue 的具名插槽改为 renderField / renderCustom 回调；
 * 3. antd Form 内部托管值，getFormData 直接读 Form 实例，语义一致。
 */
export const XForm = forwardRef<XFormRef, XFormProps>(function XForm(props, ref) {
  const {
    schema = [],
    model = {},
    isCol = true,
    autoSetPlaceholder = true,
    isCustom = false,
    labelWidth = 'auto',
    size = 18,
    layout = 'horizontal',
    className = '',
    style,
    renderCustom,
    renderField,
    onRegister,
    onSubmit,
  } = props

  const [form] = Form.useForm()
  const [mergeProps, setMergeProps] = useState<FormProps>({})
  const [schemaList, setSchemaList] = useState<FormSchema[]>(() => cloneSchema(schema))
  // 记录上一次外部 schema 引用，避免每次渲染都重置内部新增的结构。
  const lastSchemaRef = useRef(schema)

  useEffect(() => {
    if (lastSchemaRef.current === schema) return
    lastSchemaRef.current = schema
    setSchemaList(cloneSchema(schema))
  }, [schema])

  // 合并 setProps 传入的属性，优先级高于初始化 props。
  const effective = useMemo<FormProps>(() => ({ ...props, ...mergeProps }), [props, mergeProps])

  // 初始值：hidden 字段剔除，schema.value 与 valueFormat 生效。
  const initialValues = useMemo(() => initModel(schemaList, model), [schemaList, model])

  useEffect(() => {
    form.setFieldsValue(initialValues)
  }, [form, initialValues])

  useEffect(() => {
    onRegister?.(form)
  }, [form, onRegister])

  /** 按字段设置 schema 属性，path 支持 a.b.c。 */
  const setSchema = (schemaProps: FormSetPropsType[]) => {
    setSchemaList((prev) =>
      prev.map((item) => {
        const target = schemaProps.find((entry) => entry.field === item.field)
        if (!target) return item
        const next = { ...item } as Record<string, unknown>
        setByPath(next, target.path, target.value)
        return next as FormSchema
      }),
    )
  }

  useImperativeHandle(ref, () => ({
    setValues: (data: Recordable = {}) => {
      form.setFieldsValue(data)
    },
    getFormData: () => form.getFieldsValue(true) as Recordable,
    setProps: (next: FormProps = {}) => {
      setMergeProps((prev) => ({ ...prev, ...next }))
    },
    delSchema: (field: string) => {
      setSchemaList((prev) => prev.filter((item) => item.field !== field))
    },
    addSchema: (formSchema: FormSchema, index?: number) => {
      setSchemaList((prev) => {
        const next = [...prev]
        if (isNumber(index)) {
          next.splice(index as number, 0, { ...formSchema })
        } else {
          next.push({ ...formSchema })
        }
        return next
      })
    },
    setSchema,
    getElFormRef: () => form,
    validate: async () => (await form.validateFields()) as Recordable,
    resetFields: (fields?: string[]) => form.resetFields(fields),
    setFieldsValue: (values: Recordable) => form.setFieldsValue(values),
    getFieldsValue: () => form.getFieldsValue(true) as Recordable,
  }))

  const renderLabel = (item: FormSchema): ReactNode => {
    if (!item.labelMessage) return item.label || ''
    return (
      <span className="x-form__label">
        <span>{item.label}</span>
        <Tooltip title={<span dangerouslySetInnerHTML={{ __html: item.labelMessage }} />} placement="right" color="#303030">
          <XIcon name="ep:warning" size={size} color="var(--el-color-primary)" className="x-form__label-icon" />
        </Tooltip>
      </span>
    )
  }

  const renderItem = (item: FormSchema): ReactNode => {
    if (item.component === 'Divider') {
      return <Divider key={item.field || item.label} orientation="left">{item.label}</Divider>
    }

    const field = item.field || ''
    const formItemProps = (item.formItemProps || {}) as AntdFormItemProps

    return (
      <Form.Item
        key={field}
        name={field}
        label={renderLabel(item)}
        rules={formItemProps.rules as Rule[]}
        required={formItemProps.required}
        style={formItemProps.style}
        valuePropName={item.component === 'Switch' ? 'checked' : undefined}
      >
        {renderFieldControl(item, renderField ? (next) => renderField(next, form) : undefined, autoSetPlaceholder)}
      </Form.Item>
    )
  }

  const renderBody = (): ReactNode => {
    if (isCustom) {
      return renderCustom ? renderCustom() : props.children
    }
    const visible = schemaList.filter((item) => !item.hidden)
    if (!isCol) {
      return visible.map((item) => renderItem(item))
    }
    return (
      <Row gutter={20}>
        {visible.map((item) => (
          <Col key={item.field || item.label} {...(setGridProp(item.colProps) as Record<string, number>)}>
            {renderItem(item)}
          </Col>
        ))}
      </Row>
    )
  }

  // 透传 antd Form 的其余配置（colon、onValuesChange、labelAlign 等）。
  const formRest = (effective.formProps || {}) as AntdFormProps

  return (
    <Form
      form={form}
      layout={effective.layout ?? layout}
      labelCol={resolveLabelCol(effective.labelWidth ?? labelWidth)}
      disabled={effective.disabled}
      className={`x-form${className ? ` ${className}` : ''}`}
      style={style}
      initialValues={initialValues}
      onFinish={(values) => onSubmit?.(values as Recordable)}
      {...formRest}
    >
      {renderBody()}
    </Form>
  )
})

export default XForm
