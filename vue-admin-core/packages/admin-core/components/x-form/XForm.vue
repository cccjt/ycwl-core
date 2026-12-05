<script lang="tsx">
import { PropType, defineComponent, ref, computed, unref, watch, onMounted, Ref } from 'vue'
import type { DefineComponent } from 'vue'
import { ElForm, ElFormItem, ElRow, ElCol, ElTooltip, FormInstance } from 'element-plus'

import { componentMap } from './componentMap'
import { propTypes } from '../../utils/propTypes'
import { getSlot } from '../../utils/helper'
import { setTextPlaceholder, setGridProp, setComponentProps, setItemComponentSlots, initModel, setFormItemSlots } from './helper'
import { useRenderSelect } from './components/useRenderSelect'
import { useRenderRadio } from './components/useRenderRadio'
import { useRenderCheckbox } from './components/useRenderCheckbox'
import XIcon from '../x-icon/XIcon.vue'
import { isNumber } from '../../utils/regex'
import type { FormSchema, FormProps, FormSetPropsType, ComponentName } from './index.d'

type Recordable<T = unknown> = Record<string, T>

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

const isComponentName = (v: unknown): v is ComponentName => typeof v === 'string' && v in componentMap

const setByPath = (target: Record<string, unknown>, path: string, value: unknown) => {
  if (!path) return
  const keys = path.split('.')
  let cur: Record<string, unknown> = target
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i]
    const next = cur[k]
    if (!isRecord(next)) {
      cur[k] = {}
    }
    cur = cur[k] as Record<string, unknown>
  }
  cur[keys[keys.length - 1]] = value
}

type AnyComponent = DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>

export default defineComponent({
  name: 'XForm',
  props: {
    // 生成Form的布局结构数组
    schema: {
      type: Array as PropType<FormSchema[]>,
      default: () => [],
    },
    // 表单数据对象
    model: {
      type: Object as PropType<Record<string, unknown>>,
      default: () => ({}),
    },
    // 是否需要栅格布局
    isCol: propTypes.bool.def(true),
    // 是否自动设置placeholder
    autoSetPlaceholder: propTypes.bool.def(true),
    // 是否自定义内容
    isCustom: propTypes.bool.def(false),
    // 表单label宽度
    labelWidth: {
      type: [String, Number] as PropType<string | number>,
      default: 'auto',
    },
    // 表格尺寸
    size: propTypes.number.def(18),
  },
  emits: ['register'],
  setup(props, { slots, expose, emit }) {
    // element form 实例
    const elFormRef = ref<FormInstance>()
    // useForm传入的props
    const outsideProps = ref<FormProps>({})
    // 合并的属性
    const mergeProps = ref<FormProps>({})
    // 获取props
    const getProps = computed(() => {
      const propsObj = { ...props }
      Object.assign(propsObj, unref(mergeProps))
      return propsObj
    })
    // 表单数据
    const formModel = ref<Recordable>({})

    // 用于设置表单值	(data: Recordable) => void
    const setValues = (data: Recordable = {}) => {
      formModel.value = Object.assign(unref(formModel), data)
    }
    const getFormData = (): Recordable => {
      return unref(formModel)
    }

    // 用于设置表单属性	(props: Recordable) => void
    const setProps = (props: FormProps = {}) => {
      mergeProps.value = Object.assign(unref(mergeProps), props)
      outsideProps.value = props
    }

    // 用于删除表单结构	(field: string) => void
    const delSchema = (field: string) => {
      const schema = (unref(getProps).schema || []) as FormSchema[]
      const index = schema.findIndex((v) => v.field === field)
      if (index > -1) {
        schema.splice(index, 1)
      }
    }

    // 用于新增表单结构	(formSchema: FormSchema, index?: number) => void
    const addSchema = (formSchema: FormSchema, index?: number) => {
      const schema = (unref(getProps).schema || []) as FormSchema[]
      if (isNumber(index)) {
        schema.splice(index as number, 0, formSchema)
        return
      }
      schema.push(formSchema)
    }

    // 用于编辑表单结构	(schemaProps: FormSetPropsType[]) => void
    const setSchema = (schemaProps: FormSetPropsType[]) => {
      const schema = (unref(getProps).schema || []) as FormSchema[]
      schema.forEach((v) => {
        const findType = schemaProps.find((x) => x.field === v.field)
        if (findType) {
          setByPath(v as unknown as Record<string, unknown>, findType.path, findType.value)
        }
      })
    }

    // 用于获取表单数据	<T = Recordable>() => Promise<T>
    const getElFormRef = (): Ref<FormInstance | undefined> => elFormRef

    expose({
      setValues,
      getFormData,
      formModel,
      setProps,
      delSchema,
      addSchema,
      setSchema,
      getElFormRef,
    })

    // 监听表单结构化数组，重新生成formModel
    watch(
      () => unref(getProps).schema as unknown as FormSchema[],
      (schema = []) => {
        formModel.value = initModel(schema, unref(formModel))
      },
      {
        immediate: true,
        deep: true,
      },
    )

    watch(
      () => unref(getProps).model as unknown as Recordable,
      () => {
        formModel.value = unref(getProps).model as unknown as Recordable
      },
      {
        immediate: true,
        deep: true,
      },
    )

    // 渲染包裹标签，是否使用栅格布局
    const renderFormRowWrap = () => {
      const { isCol } = unref(getProps)
      return isCol ? <ElRow gutter={20}>{renderFormColWrap()}</ElRow> : renderFormColWrap()
    }

    // 是否要渲染el-col
    const renderFormColWrap = () => {
      // hidden属性表示隐藏，不做渲染
      const { schema = [], isCol } = unref(getProps) as unknown as { schema: FormSchema[]; isCol: boolean }
      return schema
        .filter((v) => !v.hidden)
        .map((item) => (isCol ? <ElCol {...setGridProp(item.colProps)}>{renderFormItem(item)}</ElCol> : renderFormItem(item)))
    }

    // 渲染formItem
    const renderFormItem = (item: FormSchema) => {
      const field = item.field || ''
      // 单独给只有options属性的组件做判断
      const notRenderOptions = ['Cascader', 'Transfer']
      const slotsMap: Recordable = {
        ...setItemComponentSlots(slots, item?.inputProps?.slots || {}, field),
      }
      if (item?.component !== 'Cascader' && item?.inputProps?.options) {
        slotsMap.default = () => renderOptions(item)
      }
      const formItemSlots: Recordable = setFormItemSlots(slots, field)
      // 如果有 labelMessage，自动使用插槽渲染
      if (item?.labelMessage) {
        formItemSlots.label = () => {
          return (
            <>
              <span>{item.label}</span>
              <ElTooltip placement="right" raw-content>
                {{
                  content: () => <span v-html={item.labelMessage}></span>,
                  default: () => (
                    <XIcon name="ep:warning" size={props.size} color="var(--el-color-primary)" class="relative top-1px ml-2px"></XIcon>
                  ),
                }}
              </ElTooltip>
            </>
          )
        }
      }
      return (
        <ElFormItem {...(item.formItemProps || {})} prop={field} label={item.label || ''}>
          {{
            ...formItemSlots,
            default: () => {
              const key = item.component
              const Com: AnyComponent | null = key && isComponentName(key) ? (componentMap[key] as unknown as AnyComponent) : null
              return field && slots[field] ? (
                getSlot(slots, field, formModel.value)
              ) : Com ? (
                <Com
                  vModel={formModel.value[field]}
                  {...setTextPlaceholder(item)}
                  {...setComponentProps(item)}
                  style={item.inputProps?.style}
                  {...(notRenderOptions.includes(item?.component as string) && item?.inputProps?.options
                    ? { options: item?.inputProps?.options || [] }
                    : {})}
                >
                  {{ ...slotsMap }}
                </Com>
              ) : null
            },
          }}
        </ElFormItem>
      )
    }

    // 渲染options
    const renderOptions = (item: FormSchema) => {
      switch (item.component) {
        case 'Select':
          const { renderSelectOptions } = useRenderSelect(slots)
          return renderSelectOptions(item)
        case 'Radio':
        case 'RadioButton':
          const { renderRadioOptions } = useRenderRadio()
          return renderRadioOptions(item)
        case 'Checkbox':
        case 'CheckboxButton':
          const { renderCheckboxOptions } = useRenderCheckbox()
          return renderCheckboxOptions(item)
        default:
          break
      }
    }

    // 过滤传入Form组件的属性
    const getFormBindValue = () => {
      const { schema: _s, isCol: _c, autoSetPlaceholder: _a, isCustom: _i, model: _m, ...rest } = unref(getProps)
      return rest
    }

    onMounted(() => {
      emit('register', unref(elFormRef)?.$parent, unref(elFormRef))
    })

    return () => (
      <ElForm
        class="v-x-form"
        ref={elFormRef}
        {...getFormBindValue()}
        size="default"
        model={props.isCustom ? (props.model as Record<string, unknown>) : (formModel.value as Record<string, unknown>)}
      >
        {{
          // 如果需要自定义，就什么都不渲染，而是提供默认插槽
          default: () => {
            const { isCustom } = unref(getProps)
            return isCustom ? getSlot(slots, 'default') : renderFormRowWrap()
          },
        }}
      </ElForm>
    )
  },
})
</script>

<style lang="scss">
.vxe-modal--content {
  .el-row {
    margin-right: 0 !important;
    margin-left: 0 !important;
    padding: 10px 30px;

    .el-col {
      padding-bottom: 4px;
    }
  }
  :deep(.el-input--large .el-input__wrapper) {
    background-color: var(--xmodal-input-bg-color) !important;
  }
}
</style>
