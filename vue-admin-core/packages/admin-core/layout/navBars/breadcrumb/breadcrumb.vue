<template>
  <div class="admin-layout-breadcrumb">
    <el-button v-if="showCollapse" text class="admin-layout-breadcrumb__toggle" @click="toggleCollapse">
      <el-icon :size="18">
        <Expand v-if="themeConfig.isCollapse" />
        <Fold v-else />
      </el-icon>
    </el-button>
    <el-breadcrumb separator="/">
      <el-breadcrumb-item
        v-for="(item, index) in breadcrumbItems"
        :key="item.path"
        :to="index < breadcrumbItems.length - 1 ? { path: item.path } : undefined"
      >
        <span class="admin-layout-breadcrumb__label" :class="{ 'is-current': index === breadcrumbItems.length - 1 }">
          <XIcon v-if="themeConfig.isBreadcrumbIcon && item.icon" :name="item.icon" class="admin-layout-breadcrumb__icon" />
          <span>{{ item.title }}</span>
        </span>
      </el-breadcrumb-item>
    </el-breadcrumb>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElButton, ElIcon, ElBreadcrumb, ElBreadcrumbItem } from 'element-plus'
import { Expand, Fold } from '@element-plus/icons-vue'
import XIcon from '../../../components/x-icon'
import { useAdminLayoutContext } from '../../context'

const { breadcrumbItems, themeConfig, handleCollapseChange } = useAdminLayoutContext()

const showCollapse = computed(() => ['defaults', 'columns'].includes(themeConfig.value.layout))

const toggleCollapse = () => {
  handleCollapseChange(!themeConfig.value.isCollapse)
}
</script>

<style scoped lang="scss">
.admin-layout-breadcrumb {
  height: 100%;
  display: flex;
  align-items: center;
  min-width: 0;

  &__toggle {
    margin-right: 15px;
    color: #515a6e;
    padding: 0;
  }

  &__label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  &__icon {
    font-size: 14px;
  }

  :deep(.el-breadcrumb) {
    min-width: 0;
  }

  :deep(.el-breadcrumb__inner) {
    font-weight: 400;
    color: #606266;
  }

  :deep(.el-breadcrumb__inner.is-link:hover),
  :deep(.el-breadcrumb__inner a:hover) {
    color: var(--el-color-primary);
  }

  .is-current {
    color: #909399;
  }
}
</style>
