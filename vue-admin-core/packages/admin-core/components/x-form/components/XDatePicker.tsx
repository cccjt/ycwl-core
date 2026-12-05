import { FormSchema } from '../index.d'
import { ElCheckbox, ElCheckboxButton, ElRadio, ElRadioButton } from 'element-plus'
import { defineComponent, PropType, ref, reactive, h } from 'vue'
import type { Component } from 'vue'
import VxeInput from 'vxe-table'

export default defineComponent({
  name: 'XDatePicker',
  props: {
    modelValue: {
      type: String,
      default: '',
    },
  },
  setup(props, { attrs }) {
    const options = reactive({
      type: 'date',
      valueFormat: 'YYYY',
    })
    Object.assign(options, props)

    const datePackRef = ref<unknown>(null)

    const onChange = (val: unknown) => {
      void val
    }

    const Comp = VxeInput as unknown as Component
    return () => h(Comp, { ref: datePackRef, type: 'date', onChange, transfer: true })
  },
})
