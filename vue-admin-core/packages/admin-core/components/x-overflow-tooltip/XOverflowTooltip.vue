<template>
  <el-tooltip :disabled="tooltipDisabled" :placement="placement" effect="dark">
    <template #content>
      <div class="text-overflow-tooltip__content" :style="tooltipContentStyle">
        <template v-if="useTextContent">
          {{ displayText }}
        </template>
        <slot v-else></slot>
      </div>
    </template>
    <div ref="contentRef" :style="contentStyle" @mouseenter="handleMouseenter">
      <template v-if="useTextContent">
        {{ displayText }}
      </template>
      <slot v-else></slot>
    </div>
  </el-tooltip>
</template>

<script setup lang="ts">
import {
  Comment,
  computed,
  Fragment,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  Text,
  useSlots,
  watch,
  type CSSProperties,
  type VNode,
} from 'vue'
import { XOverflowTooltipProps } from '.'
import { ElTooltip } from 'element-plus'

defineOptions({ name: 'XOverflowTooltip' })

const props = withDefaults(defineProps<XOverflowTooltipProps>(), {
  text: '',
  lines: 1,
  tooltipMaxWidth: 360,
  placement: 'top-start',
  disabled: false,
})

const contentRef = ref<HTMLElement>()
const isOverflow = ref(false)
let resizeObserver: ResizeObserver | null = null
let rafId = 0

const slots = useSlots()
const displayText = computed(() => String(props.text ?? ''))

const hasRenderableSlotContent = (nodes?: VNode[]): boolean => {
  if (!nodes?.length) {
    return false
  }

  return nodes.some((node) => {
    if (node.type === Comment) {
      return false
    }

    if (node.type === Text) {
      return String(node.children ?? '').trim().length > 0
    }

    if (node.type === Fragment) {
      return hasRenderableSlotContent(Array.isArray(node.children) ? (node.children as VNode[]) : undefined)
    }

    return true
  })
}

const hasTextContent = computed(() => displayText.value.trim().length > 0)
const hasSlotContent = computed(() => hasRenderableSlotContent(slots.default?.() as VNode[] | undefined))
const useTextContent = computed(() => hasTextContent.value)
const hasContent = computed(() => hasTextContent.value || hasSlotContent.value)

const tooltipDisabled = computed(() => {
  return props.disabled || !hasContent.value || !isOverflow.value
})

const contentStyle = computed<CSSProperties>(() => {
  return {
    display: '-webkit-box',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: String(Math.max(props.lines, 1)),
  }
})

const tooltipContentStyle = computed<CSSProperties>(() => {
  const maxWidth = typeof props.tooltipMaxWidth === 'number' ? `${props.tooltipMaxWidth}px` : props.tooltipMaxWidth

  return {
    maxWidth,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  }
})

const checkOverflow = () => {
  if (!contentRef.value) {
    isOverflow.value = false
    return
  }

  isOverflow.value = contentRef.value.scrollHeight > contentRef.value.clientHeight + 1
}

const scheduleCheckOverflow = () => {
  nextTick(() => {
    if (rafId) {
      cancelAnimationFrame(rafId)
    }

    rafId = requestAnimationFrame(() => {
      checkOverflow()
      rafId = 0
    })
  })
}

const handleMouseenter = () => {
  scheduleCheckOverflow()
}

watch(
  () => [displayText.value, props.lines, hasSlotContent.value],
  () => {
    scheduleCheckOverflow()
  },
  { immediate: true },
)

onUpdated(() => {
  scheduleCheckOverflow()
})

onMounted(() => {
  resizeObserver = new ResizeObserver(() => {
    scheduleCheckOverflow()
  })

  if (contentRef.value) {
    resizeObserver.observe(contentRef.value)
  }

  scheduleCheckOverflow()
})

onBeforeUnmount(() => {
  if (rafId) {
    cancelAnimationFrame(rafId)
  }

  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<style scoped lang="scss">
.text-overflow-tooltip__content {
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
