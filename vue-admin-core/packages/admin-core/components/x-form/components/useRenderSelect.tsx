import { Slots } from 'vue'
import { ComponentOptions, FormSchema, FormValueType } from '../index.d'
import { ElOption, ElOptionGroup } from 'element-plus'
import { getSlot } from '../../../utils/helper'

export const useRenderSelect = (slots: Slots) => {
  // 渲染 select options
  const renderSelectOptions = (item: FormSchema) => {
    // 如果有别名，就取别名
    const labelAlias = item?.inputProps?.optionsAlias?.labelField
    return item?.inputProps?.options?.map((option) => {
      if (option?.options?.length) {
        const label = labelAlias ? (option[labelAlias] as string | undefined) : option.label
        return (
          <ElOptionGroup label={label}>
            {() => {
              return option?.options?.map((v) => {
                return renderSelectOptionItem(item, v)
              })
            }}
          </ElOptionGroup>
        )
      } else {
        return renderSelectOptionItem(item, option)
      }
    })
  }

  // 渲染 select option item
  const renderSelectOptionItem = (item: FormSchema, option: ComponentOptions) => {
    // 如果有别名，就取别名
    const labelAlias = item?.inputProps?.optionsAlias?.labelField
    const valueAlias = item?.inputProps?.optionsAlias?.valueField

    const { label, value, ...other } = option

    const optionLabel = labelAlias ? (option[labelAlias] as string | undefined) : label
    const optionValue = (valueAlias ? (option[valueAlias] as FormValueType) : value) as Exclude<FormValueType, undefined | null>

    return (
      <ElOption {...other} label={optionLabel} value={optionValue}>
        {{
          default: () => (item?.inputProps?.optionsSlot ? getSlot(slots, `${item.field}-option`, { item: option }) : undefined),
        }}
      </ElOption>
    )
  }

  return {
    renderSelectOptions,
  }
}
