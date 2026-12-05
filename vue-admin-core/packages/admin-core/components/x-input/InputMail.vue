<script lang="tsx">
import { defineComponent, ref, watch } from 'vue'
import { regexp_config } from '../../utils/regex'
import { ElInput, ElTag } from 'element-plus'
import { propTypes } from '../../utils/propTypes'

export default defineComponent({
  name: 'InputMail',
  props: {
    modelValue: propTypes.array.def([]),
    placeholder: propTypes.string.def(''),
    validateEvent: {
      type: Boolean,
      default: true,
    },
  },
  emits: ['update:modelValue'],
  // defineExpose:()
  setup(props, { expose, emit, attrs }) {
    const email = ref('')
    const mailTags = ref<string[]>([])
    const inputChange = (value: string) => {
      if (email.value !== '') email.value += ';'
    }
    watch(
      () => props.modelValue,
      () => {
        const modelValue = props.modelValue as string[]
        if (modelValue && modelValue.length > 0) {
          mailTags.value = modelValue
          mailTags.value = Array.from(new Set(mailTags.value))
        } else {
          email.value = ''
          mailTags.value = []
        }
      },
      { immediate: true },
    )

    watch(
      [email],
      () => {
        const mail = email.value.replace(/[\s+,; ；，]/g, ',')
        if (!new RegExp(/[\s+,; ；，]$/).test(email.value)) {
          return
        }
        const mailArr = mail.split(',').filter(Boolean)
        mailArr.forEach((v: string) => {
          if (regexp_config.email.test(v)) {
            mailTags.value.push(v)
          }
        })
        mailTags.value = Array.from(new Set(mailTags.value))
        email.value = ''
        emit('update:modelValue', mailTags.value)
      },
      { immediate: true },
    )

    // 删除
    const tagClose = (v: string) => {
      mailTags.value = mailTags.value.filter((x) => x !== v)
      emit('update:modelValue', mailTags.value)
    }
    // 重置
    expose({
      clear: () => {
        mailTags.value = []
        email.value = ''
      },
    })

    return () => (
      <>
        <div class="x-input-box flex flex-1 flex-wrap">
          <div class="flex flex-wrap items-center w-full pl-8px">
            {mailTags.value.map((v) => {
              return (
                <ElTag disable-transitions onClose={() => tagClose(v)} type="info" closable class="mr-6px">
                  {v}
                </ElTag>
              )
            })}
            <ElInput
              v-model={email.value}
              onChange={inputChange}
              placeholder={mailTags.value.length > 0 ? '' : (props.placeholder as string)}
              class="flex-1"
            />
          </div>
        </div>
      </>
    )
  },
})
</script>

<style lang="scss">
.x-input-box {
  border: 1px solid var(--el-border-color);
  &:hover {
    border: 1px solid var(--el-border-color-hover);
  }
  :deep(.el-input__wrapper) {
    padding-left: 0;
    box-shadow: none !important;
  }
}
</style>
