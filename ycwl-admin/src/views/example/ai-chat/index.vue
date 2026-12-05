<template>
  <div class="chat-page">
    <section class="chat-card">
      <!-- 左侧会话列表 -->
      <aside class="chat-sessions">
        <div class="chat-sessions__head">
          <span>会话</span>
          <XIconButton name="ep:plus" size="16" title="新建对话" @click="createSession" />
        </div>
        <button
          v-for="session in sessions"
          :key="session.id"
          type="button"
          class="chat-session"
          :class="{ 'is-active': session.id === activeSessionId }"
          @click="switchSession(session)"
        >
          <span class="chat-session__title">{{ session.title }}</span>
          <span class="chat-session__time">{{ session.updatedAt }}</span>
        </button>
        <p class="chat-sessions__note">会话仅保存在当前页面，刷新后重置。</p>
      </aside>

      <!-- 右侧对话区 -->
      <div class="chat-main">
        <header class="chat-head">
          <div class="chat-identity">
            <div class="chat-avatar">AI</div>
            <div>
              <strong>YCWL Copilot</strong>
              <span><i></i>本地模拟 · 不调用模型服务</span>
            </div>
          </div>
          <XButton link title="清空对话" @click="clearMessages" />
        </header>

        <div ref="scrollerRef" class="chat-messages">
          <article v-for="message in messages" :key="message.id" class="chat-row" :class="`chat-row--${message.role}`">
            <div v-if="message.role === 'assistant'" class="chat-avatar chat-avatar--small">AI</div>
            <div class="chat-bubble-wrap">
              <div v-if="message.role === 'assistant'" class="chat-bubble chat-bubble--assistant">
                <div class="chat-markdown" v-html="renderMarkdown(message.content)"></div>
              </div>
              <div v-else class="chat-bubble chat-bubble--user">{{ message.content }}</div>
              <time class="chat-time">{{ message.time }}</time>
            </div>
          </article>

          <!-- 打字状态 -->
          <article v-if="typing" class="chat-row chat-row--assistant">
            <div class="chat-avatar chat-avatar--small">AI</div>
            <div class="chat-bubble chat-bubble--assistant chat-typing"> <span></span><span></span><span></span> </div>
          </article>
        </div>

        <!-- 快捷提问 -->
        <div v-if="messages.length === 1 && !typing" class="chat-suggestions">
          <button v-for="item in suggestions" :key="item" type="button" @click="send(item)">{{ item }}</button>
        </div>

        <footer class="chat-input">
          <el-input
            v-model="input"
            type="textarea"
            :autosize="{ minRows: 1, maxRows: 4 }"
            resize="none"
            placeholder="输入问题，Enter 发送，Shift + Enter 换行"
            @keydown="handleKeydown"
          />
          <XButton type="primary" :disabled="!input.trim() || typing" title="发送" @click="send()" />
        </footer>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { marked } from 'marked'
import { mockChatSessions, AI_GREETING, getMockReply } from '@/mocks/ai-chat.mock'
import type { AiChatSession } from '@/mocks/ai-chat.mock'
import type { ChatMessage } from './index.d'

defineOptions({ name: 'ExampleAiChat' })

const scrollerRef = ref<HTMLDivElement>()
const sessions = ref<AiChatSession[]>([...mockChatSessions])
const activeSessionId = ref(1)
const messages = ref<ChatMessage[]>([createGreeting()])
const input = ref('')
const typing = ref(false)
let messageId = 2

const suggestions = ['如何接入真实后端？', '菜单和按钮权限怎么配置？', '表格分页参数如何约定？']

/** 生成一条助手开场白 */
function createGreeting(): ChatMessage {
  return { id: 1, role: 'assistant', content: AI_GREETING, time: formatTime() }
}

/** HH:mm 时间标签 */
function formatTime(): string {
  const date = new Date()
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

/** 渲染 Markdown；内容全部来自本地 mock，不接受外部 HTML */
function renderMarkdown(content: string): string {
  return marked.parse(content, { async: false }) as string
}

/** 滚动到底部 */
function scrollToBottom() {
  nextTick(() => {
    const element = scrollerRef.value
    if (element) element.scrollTop = element.scrollHeight
  })
}

/** 发送消息并模拟助手回复 */
async function send(content?: string) {
  const text = (content ?? input.value).trim()
  if (!text || typing.value) return

  messages.value.push({ id: messageId++, role: 'user', content: text, time: formatTime() })
  input.value = ''
  typing.value = true
  scrollToBottom()

  // 固定延迟模拟思考过程，接入真实模型时替换为流式响应
  await new Promise<void>((resolve) => setTimeout(resolve, 650))
  typing.value = false
  messages.value.push({ id: messageId++, role: 'assistant', content: getMockReply(text), time: formatTime() })
  scrollToBottom()
}

/** Enter 发送，Shift + Enter 保留换行 */
function handleKeydown(event: KeyboardEvent | Event) {
  const keyboardEvent = event as KeyboardEvent
  if (keyboardEvent.key !== 'Enter' || keyboardEvent.shiftKey) return
  keyboardEvent.preventDefault()
  void send()
}

/** 切换历史会话：重置为对应开场白 */
function switchSession(session: AiChatSession) {
  activeSessionId.value = session.id
  messages.value = [
    {
      id: messageId++,
      role: 'assistant',
      content: `### ${session.title}\n\n这是历史会话「${session.title}」的演示内容，实际项目请从接口加载消息记录。`,
      time: formatTime(),
    },
  ]
  typing.value = false
  scrollToBottom()
}

/** 新建会话 */
function createSession() {
  const nextId = Math.max(0, ...sessions.value.map((item) => item.id)) + 1
  sessions.value.unshift({ id: nextId, title: '新的对话', updatedAt: '刚刚' })
  activeSessionId.value = nextId
  messages.value = [createGreeting()]
  input.value = ''
  typing.value = false
  scrollToBottom()
}

/** 清空当前会话消息 */
function clearMessages() {
  messages.value = [createGreeting()]
  typing.value = false
  scrollToBottom()
}
</script>

<style scoped lang="scss">
.chat-page {
  padding: 10px;
}

.chat-card {
  display: grid;
  height: min(680px, calc(100vh - 92px));
  min-height: 480px;
  grid-template-columns: 220px minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid #e4eae5;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 6px 22px rgba(36, 60, 45, 0.04);
}

.chat-sessions {
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  padding: 12px 10px;
  border-right: 1px solid #eef2ee;
  background: #fbfcfb;

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 2px 8px 10px;
    color: #7d8c84;
    font-size: 11px;
    font-weight: 600;
  }

  &__note {
    margin: auto 8px 0;
    padding-top: 12px;
    color: #a8b3ac;
    font-size: 10px;
    line-height: 1.7;
  }
}

.chat-session {
  display: flex;
  flex-direction: column;
  gap: 3px;
  width: 100%;
  padding: 9px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  text-align: left;

  &:hover {
    background: #f1f6f3;
  }

  &.is-active {
    background: #eaf2ee;
    box-shadow: inset 2px 0 0 var(--el-color-primary);
  }

  &__title {
    overflow: hidden;
    color: #3d5147;
    font-size: 11px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__time {
    color: #a3aea7;
    font-size: 9px;
  }
}

.chat-main {
  display: flex;
  min-width: 0;
  flex-direction: column;
}

.chat-head {
  display: flex;
  height: 56px;
  flex: 0 0 56px;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  border-bottom: 1px solid #eef2ee;
}

.chat-identity {
  display: flex;
  align-items: center;
  gap: 10px;

  strong {
    display: block;
    font-size: 12px;
    font-weight: 680;
  }

  span {
    display: flex;
    align-items: center;
    gap: 5px;
    margin-top: 2px;
    color: #97a39b;
    font-size: 9px;
  }

  i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #5aa87c;
  }
}

.chat-avatar {
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  place-items: center;
  border-radius: 11px;
  background: linear-gradient(145deg, #2b7f68, #17473b);
  color: #f0dc9f;
  font-family: 'Bahnschrift', 'Aptos Display', sans-serif;
  font-size: 12px;
  font-weight: 700;

  &--small {
    width: 28px;
    height: 28px;
    flex: 0 0 28px;
    border-radius: 9px;
    font-size: 10px;
  }
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 18px;
  background: #f8faf9;
  scroll-behavior: smooth;
}

.chat-row {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin-bottom: 16px;

  &--user {
    justify-content: flex-end;
  }
}

.chat-bubble-wrap {
  display: flex;
  max-width: 78%;
  flex-direction: column;
  gap: 4px;
}

.chat-row--user .chat-bubble-wrap {
  align-items: flex-end;
}

.chat-bubble {
  padding: 10px 13px;
  border-radius: 12px;
  font-size: 11px;
  line-height: 1.8;
  word-break: break-word;

  &--assistant {
    border: 1px solid #e8ede9;
    border-top-left-radius: 4px;
    background: #fff;
    color: #3c4f45;
  }

  &--user {
    border-top-right-radius: 4px;
    background: linear-gradient(135deg, #2f7a64, #215c4c);
    color: #f3f7f4;
  }
}

.chat-time {
  color: #a6b1aa;
  font-size: 9px;
}

.chat-typing {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 14px 15px;

  span {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #9db3a7;
    animation: chat-bounce 1s infinite ease-in-out;

    &:nth-child(2) {
      animation-delay: 0.15s;
    }

    &:nth-child(3) {
      animation-delay: 0.3s;
    }
  }
}

.chat-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  padding: 0 18px 10px;
  background: #f8faf9;

  button {
    padding: 6px 10px;
    border: 1px solid #e2eae5;
    border-radius: 99px;
    background: #fff;
    color: #5c7a6b;
    cursor: pointer;
    font-size: 10px;

    &:hover {
      border-color: #b7d2c4;
      background: #f2f8f4;
    }
  }
}

.chat-input {
  display: flex;
  align-items: flex-end;
  gap: 9px;
  padding: 12px 18px 14px;
  border-top: 1px solid #eef2ee;

  :deep(.el-textarea__inner) {
    padding: 8px 11px;
    border-radius: 9px;
    font-size: 11px;
    line-height: 1.7;
  }
}

/* Markdown 内容排版 */
.chat-markdown {
  :deep(p) {
    margin: 0 0 7px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  :deep(h3) {
    margin: 0 0 7px;
    color: #24453a;
    font-size: 12px;
    font-weight: 700;
  }

  :deep(ol),
  :deep(ul) {
    margin: 0 0 7px;
    padding-left: 17px;
  }

  :deep(li) {
    margin-bottom: 3px;
  }

  :deep(code) {
    padding: 1px 4px;
    border-radius: 4px;
    background: #eef3ef;
    color: #396b58;
    font-size: 10px;
  }

  :deep(pre) {
    overflow-x: auto;
    margin: 8px 0;
    padding: 10px 12px;
    border-radius: 8px;
    background: #22372f;
    color: #dce9e1;

    code {
      padding: 0;
      background: transparent;
      color: inherit;
      font-size: 10px;
      line-height: 1.7;
    }
  }

  :deep(blockquote) {
    margin: 7px 0 0;
    padding-left: 9px;
    border-left: 2px solid #bcd4c7;
    color: #7d8f84;
  }

  :deep(strong) {
    color: #24453a;
  }
}

@keyframes chat-bounce {
  0%,
  80%,
  100% {
    opacity: 0.35;
    transform: translateY(0);
  }

  40% {
    opacity: 1;
    transform: translateY(-3px);
  }
}

@media (max-width: 900px) {
  .chat-card {
    grid-template-columns: minmax(0, 1fr);
  }

  .chat-sessions {
    display: none;
  }
}

@media (max-width: 640px) {
  .chat-page {
    padding: 8px;
  }

  .chat-card {
    height: calc(100vh - 140px);
    min-height: 420px;
  }

  .chat-bubble-wrap {
    max-width: 88%;
  }
}
</style>
