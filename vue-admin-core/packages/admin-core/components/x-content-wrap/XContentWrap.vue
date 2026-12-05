<template>
  <el-card shadow="never" class="admin-content-wrap" v-bind="$attrs">
    <div v-if="title || message" class="admin-content-wrap__header">
      <span v-if="title" class="admin-content-wrap__title">{{ title }}</span>
      <el-tooltip v-if="message" effect="dark" placement="right">
        <template #content>
          <div style="max-width: 200px">{{ message }}</div>
        </template>
        <x-icon name="ep:question-filled" :size="14" class="ml-2" />
      </el-tooltip>
    </div>
    <div class="admin-content-wrap__content">
      <slot></slot>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ElCard, ElTooltip } from 'element-plus'
defineProps({
  title: String,
  message: String,
})
</script>

<style scoped>
.admin-content-wrap__header {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.admin-content-wrap__title {
  font-size: 16px;
  font-weight: 700;
}
</style>
