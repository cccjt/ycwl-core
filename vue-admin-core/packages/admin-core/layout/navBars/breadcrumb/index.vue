<template>
  <div class="admin-layout-breadcrumb-wrap">
    <Breadcrumb />
  </div>
</template>

<script setup lang="ts">
import Breadcrumb from './breadcrumb.vue'
</script>

<style scoped lang="scss">
.admin-layout-breadcrumb-wrap {
  display: flex;
  align-items: center;
  min-width: 0;
  flex: 1;
  height: 100%;
}
</style>
