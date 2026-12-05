<template>
  <div class="flex">
    <div v-for="i in 9" :key="i" class="x-color-view" :style="{ backgroundColor: `var(--el-color-primary-dark-${i})` }">{{ i }}</div>
    <div v-for="i in 9" :key="i" class="x-color-view" :style="{ backgroundColor: `var(--el-color-primary-light-${i})` }">{{ i }}</div>
  </div>
</template>

<script setup lang="ts" name="ColorView"></script>

<style lang="scss">
.x-color-view {
  width: 28px;
  height: 28px;
  border: 1px solid #e5e6eb;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}
</style>
