import type { Component } from 'vue'
import {
  ElCascader,
  ElCheckboxGroup,
  ElColorPicker,
  ElDatePicker,
  ElInput,
  // ElInputNumber,
  ElRadioGroup,
  ElRate,
  ElSelect,
  ElTreeSelect,
  ElSlider,
  ElSwitch,
  ElTimePicker,
  ElTimeSelect,
  ElTransfer,
  ElAutocomplete,
  ElDivider,
} from 'element-plus'
import { Editor } from '@wangeditor/editor-for-vue'
import { ComponentName } from './index.d'
import VxeInput from 'vxe-table'
import InputNumber from '../x-input/InputNumber.vue'

const componentMap: Record<ComponentName, Component> = {
  Radio: ElRadioGroup,
  Checkbox: ElCheckboxGroup,
  CheckboxButton: ElCheckboxGroup,
  Input: ElInput,
  Autocomplete: ElAutocomplete,
  Select: ElSelect,
  Cascader: ElCascader,
  Switch: ElSwitch,
  Slider: ElSlider,
  TimePicker: ElTimePicker,
  DatePicker: ElDatePicker,
  Rate: ElRate,
  ColorPicker: ElColorPicker,
  Transfer: ElTransfer,
  Divider: ElDivider,
  TimeSelect: ElTimeSelect,
  TreeSelect: ElTreeSelect,
  RadioButton: ElRadioGroup,
  Editor: Editor,

  InputNumber: InputNumber,
  InputPassword: VxeInput as unknown as Component,
}

export { componentMap }
