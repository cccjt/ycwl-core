<template>
  <XIcon name="ep:user" />
  <div v-if="userInfo.roleTitle && !isMobile" class="admin-layout-user__role">{{ userInfo.roleTitle }}</div>
  <el-dropdown trigger="hover">
    <div class="admin-layout-user">
      <div class="admin-layout-user__name">{{ displayName }}</div>
      <XIcon name="ep:arrow-down" class="" />
    </div>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item v-for="item in dropdownList" :key="item.label" :divided="item.divided" @click="item.onClick?.()">
          {{ item.label }}
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElDropdown, ElDropdownMenu, ElDropdownItem } from 'element-plus'
import XIcon from '../../../components/x-icon'
import { useAdminLayoutContext } from '../../context'

const { userInfo, isMobile, userOptions } = useAdminLayoutContext()

const displayName = computed(() => userInfo.value.realName || userInfo.value.username || '管理员')

const dropdownList = computed(() => {
  if (userOptions?.value && userOptions.value.length > 0) {
    return userOptions.value
  }
  return []
})
</script>

<style scoped lang="scss">
.admin-layout-user {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #515a6e;

  &__name {
    font-size: 14px;
    white-space: nowrap;
    max-width: 96px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__role {
    padding: 2px 6px;
    background: var(--el-color-primary-light-8);
    color: var(--el-color-primary);
    font-size: 12px;
  }

  .admin-layout-user__role {
    display: flex;
    align-items: center;
    padding: 8px 10px;
  }
}
</style>
