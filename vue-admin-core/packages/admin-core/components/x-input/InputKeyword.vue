<script lang="tsx">
import { ElInput, ElTag } from 'element-plus'
import { defineComponent, ref, watch } from 'vue'
import { propTypes } from '../../utils/propTypes'
import { message } from '../../utils/Message'

export default defineComponent({
  name: 'XInputKeyword',
  props: {
    modelValue: propTypes.array.def([]),
    placeholder: propTypes.string.def('请输入关键词,中间用;隔开'),
    validateEvent: {
      type: Boolean,
      default: true,
    },
    max: propTypes.number.def(0),
  },
  emits: ['update:modelValue'],
  // defineExpose:()
  setup(props, { expose, emit, attrs }) {
    const keyword = ref('')
    const keywordTags = ref<string[]>([])
    const inputChange = (value: string) => {
      if (keyword.value !== '') keyword.value += ','
    }
    // 刚加载进来
    watch(
      () => props.modelValue,
      () => {
        const modelValue = props.modelValue as string[]
        if (modelValue && modelValue.length > 0) {
          keywordTags.value = modelValue
          keywordTags.value = Array.from(new Set(keywordTags.value))
        } else {
          keyword.value = ''
          keywordTags.value = []
        }
      },
      { immediate: true },
    )

    watch(
      [keyword],
      () => {
        const _keyword = keyword.value.replace(/[,;，；]/g, ',')
        if (!new RegExp(/[,;，；]$/).test(keyword.value)) {
          return
        }
        const mailArr = _keyword.split(',').filter(Boolean)
        mailArr.forEach((v: string) => {
          if (/^[\u4e00-\u9fa5\w.\/\\\- ]+$/.test(v)) {
            const max = props.max as number
            if (max > 0 && keywordTags.value.length >= max) {
              message.alertError(`超出数量! [${max}]个`)
              return
            }
            keywordTags.value.push(v)
          } else {
            message.error('不支持的字符')
          }
        })
        keywordTags.value = Array.from(new Set(keywordTags.value))
        keyword.value = ''
        emit('update:modelValue', keywordTags.value)
      },
      { immediate: true },
    )

    // 删除
    const tagClose = (v: string) => {
      keywordTags.value = keywordTags.value.filter((x) => x !== v)
      emit('update:modelValue', keywordTags.value)
    }
    // 重置
    expose({
      clear: () => {
        keywordTags.value = []
        keyword.value = ''
      },
    })

    return () => (
      <>
        <div class="x-keyword-input-box flex flex-1 flex-wrap">
          <div class="flex flex-wrap items-center w-full pl-8px">
            {keywordTags.value.map((v) => {
              return (
                <ElTag disable-transitions onClose={() => tagClose(v)} type="info" closable class="mr-6px">
                  {v}
                </ElTag>
              )
            })}
            <ElInput
              v-model={keyword.value}
              onChange={inputChange}
              placeholder={keywordTags.value.length > 0 ? '' : (props.placeholder as string)}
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
.x-keyword-input-box {
  border: 1px solid var(--el-border-color);
  &:hover {
    border: 1px solid var(--el-border-color-hover);
  }
  :deep(.el-input__wrapper) {
    padding-left: 0;
    box-shadow: none !important;
  }
  .el-tag {
    height: 28px;
    font-size: 14px;
  }
}
</style>
