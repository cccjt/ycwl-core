<template>
  <a v-if="href" class="admin-layout-link" :href="href" target="_blank" rel="noreferrer">
    <slot>{{ href }}</slot>
  </a>
  <span v-else class="admin-layout-link">
    <slot />
  </span>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    href?: string
  }>(),
  {
    href: '',
  },
)

const href = props.href
</script>

<style scoped lang="scss">
.admin-layout-link {
  color: var(--el-color-primary);
}
</style>
