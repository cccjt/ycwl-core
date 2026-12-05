<template>
  <el-badge :value="0" class="admin-layout-user-news">
    <el-button circle text>
      <el-icon><Bell /></el-icon>
    </el-button>
  </el-badge>
</template>

<script setup lang="ts">
import { ElBadge, ElButton, ElIcon } from 'element-plus'
import { Bell } from '@element-plus/icons-vue'
</script>
