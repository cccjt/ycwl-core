<template>
  <RouterView v-slot="{ Component }">
    <transition :name="transitionName" :mode="transitionMode">
      <keep-alive :include="keepAliveList">
        <component :is="resolveRouteComponent(Component)" :key="componentKey" />
      </keep-alive>
    </transition>
  </RouterView>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useAdminLayoutContext } from '../context'
import { getTagKeepAliveName } from '../tagCache'

const route = useRoute()
const { themeConfig, keepAliveList, refreshViewKey } = useAdminLayoutContext()
const routeKeepAliveName = computed(() =>
  getTagKeepAliveName({
    name: route.name,
    path: route.path,
    fullPath: route.fullPath,
    query: route.query ? { ...route.query } : undefined,
    params: route.params ? { ...route.params } : undefined,
  }),
)
const componentKey = computed(
  () => `${themeConfig.value.tagsStyle === 'hidden' ? route.fullPath : routeKeepAliveName.value}:${refreshViewKey.value}`,
)

const wrappedComponentMap = new Map<string, ReturnType<typeof defineComponent>>()

watch(
  keepAliveList,
  (list) => {
    const keepAliveNameSet = new Set(list)
    wrappedComponentMap.forEach((_, name) => {
      if (!keepAliveNameSet.has(name)) {
        wrappedComponentMap.delete(name)
      }
    })
  },
  { immediate: true },
)

const shouldDisableTransition = computed(() => {
  if (themeConfig.value.tagsStyle === 'hidden') {
    return false
  }
  const cacheName = routeKeepAliveName.value
  return Boolean(cacheName) && keepAliveList.value.includes(cacheName) && wrappedComponentMap.has(cacheName)
})

const transitionName = computed(() => (shouldDisableTransition.value ? undefined : themeConfig.value.animation || 'opacitys'))
const transitionMode = computed(() => (shouldDisableTransition.value ? undefined : 'out-in'))

const resolveRouteComponent = (component: unknown) => {
  if (themeConfig.value.tagsStyle === 'hidden' || !component) {
    return component
  }
  const cacheName = routeKeepAliveName.value
  const cached = wrappedComponentMap.get(cacheName)
  if (cached) {
    return cached
  }
  const wrapped = defineComponent({
    name: cacheName,
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      return () => h(component as never, attrs, slots)
    },
  })
  wrappedComponentMap.set(cacheName, wrapped)
  return wrapped
}
</script>

<style scoped lang="scss">
.slide-right-enter-active,
.slide-right-leave-active,
.slide-left-enter-active,
.slide-left-leave-active,
.slide-up-enter-active,
.slide-up-leave-active,
.opacitys-enter-active,
.opacitys-leave-active {
  transition: all 0.25s ease;
}

.slide-right-enter-from {
  opacity: 0;
  transform: translateX(18px);
}

.slide-right-leave-to {
  opacity: 0;
  transform: translateX(-18px);
}

.slide-left-enter-from {
  opacity: 0;
  transform: translateX(-18px);
}

.slide-left-leave-to {
  opacity: 0;
  transform: translateX(18px);
}

.slide-up-enter-from {
  opacity: 0;
  transform: translateY(18px);
}

.slide-up-leave-to {
  opacity: 0;
  transform: translateY(-18px);
}

.opacitys-enter-from,
.opacitys-leave-to {
  opacity: 0;
}
</style>
