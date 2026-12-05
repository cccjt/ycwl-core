import { ElDatePicker } from 'element-plus'
import type { DatePickerProps } from 'element-plus'
import { VxeUI } from 'vxe-table'

type ElDatePickerType = NonNullable<DatePickerProps['type']>

// 日期区间选择渲染
VxeUI.renderer.add('XDataTimePicker', {
  // 默认显示模板
  renderTableDefault(renderOpts, renderParams) {
    const { row, column } = renderParams
    const { content } = renderOpts
    const type: ElDatePickerType = content ? (content as ElDatePickerType) : 'datetimerange'
    return (
      <ElDatePicker
        v-model={row[column.field]}
        style="width: 100%"
        type={type}
        value-format="YYYY-MM-DD HH:mm:ss"
        range-separator="-"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
      ></ElDatePicker>
    )
  },
})
