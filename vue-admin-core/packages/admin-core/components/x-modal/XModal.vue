<template>
  <div ref="vxeModalRef">
    <vxe-modal
      v-bind="getBindValue"
      :destroy-on-close="false"
      :show-zoom="resize"
      :mask-closable="false"
      :esc-closable="false"
      @close="$emit('close')"
    >
      <template v-if="slots.header" #header>
        <slot name="header"></slot>
      </template>
      <template v-if="slots.corner" #corner>
        <slot name="corner"></slot>
      </template>
      <el-scrollbar>
        <template v-if="slots.default" #default>
          <slot name="default"></slot>
        </template>
      </el-scrollbar>
      <template v-if="slots.footer" #footer>
        <slot name="footer"></slot>
      </template>
    </vxe-modal>
  </div>
</template>

<script setup lang="ts">
import { useSlots, useAttrs, computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { VxeModal } from 'vxe-pc-ui'
import { useCssVar } from '@vueuse/core'
import { XModalProps } from '.'

const MOBILE_BREAKPOINT = 768
const MOBILE_MODAL_GUTTER = 24

const slots = useSlots()
const attrs = useAttrs()

const emit = defineEmits(['close'])

const props = withDefaults(defineProps<XModalProps>(), {
  id: 'model_1',
  modelValue: false,
  fullscreen: false,
  loading: false,
  title: '弹窗',
  width: '40%',
  height: 'auto',
  minWidth: '460px',
  minHeight: '320px',
  showFooter: true,
  destroyOnClose: true,
  escClosable: false,
  maskClosable: false,
  resize: true,
  lockScroll: true,
})

const vxeModalRef = ref()
const viewportWidth = ref(typeof window === 'undefined' ? 0 : window.innerWidth)

const updateViewportWidth = () => {
  if (typeof window === 'undefined') {
    return
  }
  viewportWidth.value = window.innerWidth
}

const isMobile = computed(() => viewportWidth.value > 0 && viewportWidth.value <= MOBILE_BREAKPOINT)

const resolveMobileWidth = (width?: string) => {
  const normalizedWidth = String(width || '').trim()
  const normalizedCssWidth = /^\d+(\.\d+)?$/.test(normalizedWidth) ? `${normalizedWidth}px` : normalizedWidth
  if (!normalizedCssWidth || normalizedCssWidth.endsWith('%')) {
    return `calc(100vw - ${MOBILE_MODAL_GUTTER}px)`
  }
  return `min(${normalizedCssWidth}, calc(100vw - ${MOBILE_MODAL_GUTTER}px))`
}

const getBindValue = computed(() => {
  const obj = { ...attrs, ...props }
  if (props.fullscreen || !isMobile.value) {
    return obj
  }

  obj.width = resolveMobileWidth(String(obj.width ?? props.width))
  obj.minWidth = '0'
  const marginSize = Number(obj.marginSize)
  obj.marginSize = Number.isFinite(marginSize) ? Math.max(marginSize, MOBILE_MODAL_GUTTER / 2) : MOBILE_MODAL_GUTTER / 2

  return obj
})

let originalBodyOverflow = ''
watch(
  () => props.modelValue,
  (visible) => {
    if (typeof document === 'undefined') return
    if (visible && props.lockScroll) {
      originalBodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    } else if (!visible && props.lockScroll) {
      document.body.style.overflow = originalBodyOverflow
      originalBodyOverflow = ''
    }
  },
)

onMounted(() => {
  updateViewportWidth()
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', updateViewportWidth)
  }
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updateViewportWidth)
  }
  if (props.lockScroll && originalBodyOverflow !== '') {
    document.body.style.overflow = originalBodyOverflow
    originalBodyOverflow = ''
  }
})

useCssVar('--vxe-modal-minHeight', vxeModalRef).value = props.minHeight
</script>

<style lang="scss">
.vxe-modal--wrapper {
  .vxe-modal--box {
    max-height: 80%;
    min-height: var(--vxe-modal-minHeight);
  }
  .vxe-modal--header {
    background-color: #fff !important;
    line-height: 42px;
    touch-action: none;
    .vxe-modal--header-title {
      font-size: 18px;
      letter-spacing: 2px;
    }
  }
  .vxe-modal--content {
    padding: 0;
  }
  .vxe-modal--footer {
    text-align: center !important;
    border-top: 1px solid #e5e6eb;
    padding: 20px !important;
  }
}

@media (max-width: 768px) {
  .vxe-modal--wrapper {
    .vxe-modal--box {
      max-width: calc(100vw - 24px);
      min-width: 0 !important;
      max-height: calc(100dvh - 24px);
    }

    .vxe-modal--footer {
      padding: 16px !important;
    }
  }
}
</style>
