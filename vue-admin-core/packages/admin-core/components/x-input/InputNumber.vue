<script lang="tsx">
import { defineComponent, ref, watch, Ref, unref } from 'vue'
import { ElInput, ElTag } from 'element-plus'
import { propTypes } from '../../utils/propTypes'
import { getSlot } from '../../utils/helper'
import { isNumber } from '../../utils/regex'

export default defineComponent({
  name: 'InputNumber',
  props: {
    modelValue: {
      type: [String, Number],
      default: '',
    },
    placeholder: propTypes.string.def(''),
    type: propTypes.oneOf(['number', 'float', 'price']).def('number'),
    validateEvent: {
      type: Boolean,
      default: true,
    },
    max: propTypes.number.def(0),
    min: {
      type: Number,
      default: undefined,
    },
  },
  emits: ['update:modelValue'],
  // defineExpose:()
  setup(props, { expose, emit, attrs, slots }) {
    const inputNumberRef = ref<{ focus: () => void } | null>(null)
    const modelValue = props.modelValue as string | number
    const value = ref<string | number>(modelValue)

    const onInput = (input: string) => {
      const val = input ?? ''
      let data: string = val.replace(/[^\d|\\.]/g, '')
      switch (props.type) {
        case 'number':
          data = val.replace(/[^\d]/g, '')
          break
        case 'float':
          data = val
            .replace(/[^\d.]+/g, '')
            .replace('.', '$#$')
            .replace(/\./g, '')
            .replace('$#$', '.')
          if (data.length > 1 && data.indexOf('.') === 0) {
            data = '0' + data
          }
          break
        case 'price':
          data = val
            .replace(/[^\d.]+/g, '')
            .replace('.', '$#$')
            .replace(/\./g, '')
            .replace('$#$', '.')
          if (data.length > 1 && data.indexOf('.') === 0) {
            data = '0' + data
          }
          if (data.indexOf('.') !== -1) {
            data = data.substring(0, data.indexOf('.') + 3)
          }
          break
      }
      const next: string | number = isNumber(data) ? Number(data) : data
      let finalVal: string | number = next
      const max = props.max as number
      if (max > 0 && Number(data) > max) {
        finalVal = max
      }
      if (typeof props.min === 'number' && Number(data) < props.min) {
        finalVal = props.min
      }
      value.value = finalVal
      emit('update:modelValue', finalVal === '' ? undefined : finalVal)
    }

    watch(
      () => props.modelValue,
      (val) => {
        value.value = val
      },
    )

    expose({
      clear: () => {},
      focus: () => {
        inputNumberRef.value?.focus()
      },
    })

    const getAppend = () => {
      if (!getSlot(slots, 'append')) {
        return null
      }
      return {
        append: () => {
          return getSlot(slots, 'append')
        },
      }
    }
    return () => (
      <>
        <div class={'flex w-full ' + attrs.class}>
          <ElInput
            ref={inputNumberRef}
            {...attrs}
            type="text"
            modelValue={String(value.value ?? '')}
            onInput={onInput}
            placeholder={props.placeholder}
          >
            {getAppend()}
          </ElInput>
        </div>
      </>
    )
  },
})
</script>

<style lang="scss" scoped>
:deep(.el-input-group__prepend) {
  padding: 0 !important;
  background: #fff;
}
</style>
