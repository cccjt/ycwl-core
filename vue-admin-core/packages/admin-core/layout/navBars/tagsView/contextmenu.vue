<template>
  <teleport to="body">
    <transition name="el-zoom-in-center">
      <ul
        v-show="visible"
        ref="menuRef"
        class="el-dropdown-menu el-popper el-dropdown-menu--medium custom-contextmenu"
        :style="styleObject"
        x-placement="bottom-end"
      >
        <template v-for="item in menus" :key="item.id">
          <li v-if="!item.affix" class="el-dropdown-menu__item" @click="emit('currentContextmenuClick', item)">
            <el-icon v-if="item.icon" class="custom-contextmenu__icon"><component :is="item.icon" /></el-icon>
            <span>{{ item.label }}</span>
          </li>
        </template>
        <div x-arrow class="popper__arrow" :style="{ left: '10px' }"></div>
      </ul>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Component, CSSProperties } from 'vue'
import { ElIcon } from 'element-plus'

type ContextMenuItem = {
  id: string | number
  label: string
  affix?: boolean
  icon?: Component
}

const props = withDefaults(
  defineProps<{
    x?: number
    y?: number
    visible?: boolean
    menus?: ContextMenuItem[]
  }>(),
  {
    x: 0,
    y: 0,
    visible: false,
    menus: () => [],
  },
)

const emit = defineEmits<{
  (e: 'currentContextmenuClick', item: ContextMenuItem): void
  (e: 'close'): void
}>()

const menuRef = ref<HTMLElement>()

const closeContextMenu = () => {
  if (props.visible) {
    emit('close')
  }
}

const handlePointerDown = (event: MouseEvent) => {
  const target = event.target as Node | null
  if (!props.visible || !target || menuRef.value?.contains(target)) {
    return
  }
  closeContextMenu()
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    closeContextMenu()
  }
}

onMounted(() => {
  document.addEventListener('mousedown', handlePointerDown, true)
  document.addEventListener('contextmenu', handlePointerDown, true)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handlePointerDown, true)
  document.removeEventListener('contextmenu', handlePointerDown, true)
  document.removeEventListener('keydown', handleKeydown)
})

const styleObject = computed<CSSProperties>(() => ({
  position: 'fixed',
  left: `${props.x}px`,
  top: `${props.y}px`,
}))
</script>

<style scoped lang="scss">
.custom-contextmenu {
  transform-origin: center top;
  z-index: 99999;
  position: fixed;

  :deep(.el-dropdown-menu__item) {
    font-size: 12px !important;
    white-space: nowrap;
  }

  &__icon {
    margin-right: 6px;
    font-size: 12px;
  }
}
</style>
