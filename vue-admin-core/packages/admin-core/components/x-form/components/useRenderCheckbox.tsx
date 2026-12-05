import { defineComponent } from 'vue'
import { ElCheckbox, ElCheckboxButton } from 'element-plus'
import { FormSchema } from '../index.d'

export const useRenderCheckbox = () => {
  const renderCheckboxOptions = (item: FormSchema) => {
    // 如果有别名，就取别名
    const labelAlias = item?.inputProps?.optionsAlias?.labelField
    const valueAlias = item?.inputProps?.optionsAlias?.valueField
    const Com = (item.component === 'Checkbox' ? ElCheckbox : ElCheckboxButton) as ReturnType<typeof defineComponent>
    return item?.inputProps?.options?.map((option) => {
      const { ...other } = option
      return (
        <Com {...other} label={option[valueAlias || 'value']}>
          {option[labelAlias || 'label']}
        </Com>
      )
    })
  }

  return {
    renderCheckboxOptions,
  }
}
