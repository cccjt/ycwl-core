<template>
  <XModal title="修改内容" width="1000">
    <div class="px-30 py-10">
      <div class="flex items-center">
        <div>内容</div>
      </div>
      <div class="document-content" v-html="htmlContent"></div>

      <div class="mt-20">
        <div>提示词</div>
        <div>
          <el-input type="textarea" v-model="promptValue" placeholder="需要AI怎么处理?" />
        </div>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button :loading="loading" @click="emit('close', false)">关闭</el-button>
        <XButton :loading="loading" type="primary" @click="sendToAi">处理</XButton>
        <el-button :loading="loading" type="warning" @click="confirmHandler"> 使用 </el-button>
      </span>
    </template>
  </XModal>
</template>

<script setup lang="ts" name="AiEditModal">
import emitter from '../../utils/bus'
import type { WebSocketMessage } from '../../utils/WebSockUtil'
import { marked } from 'marked'
import { computed, onMounted, ref } from 'vue'
import XModal from '../x-modal/XModal.vue'
import XButton from '../x-button/XButton.vue'
const emit = defineEmits(['close', 'prompt'])

const props = defineProps({
  content: {
    type: String,
    default: '',
  },
  aiPrompt: {
    type: String,
    default: '',
  },
})

const promptValue = ref(props.aiPrompt)

const tempContent = ref('')
const htmlContent = ref('')
const loading = ref(false)

const sendToAi = async () => {
  if (!props.content) return
  loading.value = true
  tempContent.value = props.content
  // aiRewriteApi(promptValue.value, props.content)
}

// 聊天流
emitter.on('ai-rewrite', async (msg: WebSocketMessage) => {
  const result = await marked.parse(msg.content, {})
  htmlContent.value = typeof result === 'string' ? result : await result
  if (msg.done) {
    loading.value = false
  }
})

const confirmHandler = () => {
  emit('close', htmlContent.value)
}

onMounted(() => {
  htmlContent.value = props.content
})
</script>

<style scoped lang="scss">
.document-content {
  min-height: 200px;
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #ccc;
  margin-top: 10px;
  padding: 10px;
}
</style>
