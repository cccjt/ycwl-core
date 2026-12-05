<template>
  <div>
    <el-button text circle @click="visible = true">
      <el-icon><Search /></el-icon>
    </el-button>
    <el-dialog v-model="visible" title="菜单搜索" width="480px">
      <el-input v-model="keyword" placeholder="请输入菜单名称" clearable />
      <div class="admin-layout-search__list">
        <div v-for="item in filteredMenus" :key="item.path" class="admin-layout-search__item" @click="goPath(item.path)">
          {{ item.title }}
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter, type RouteRecordRaw } from 'vue-router'
import { ElButton, ElIcon, ElDialog, ElInput } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { useAdminLayoutContext } from '../../context'

const router = useRouter()
const { menus } = useAdminLayoutContext()

const visible = ref(false)
const keyword = ref('')

const flattenMenus = (list: RouteRecordRaw[], acc: Array<{ path: string; title: string }> = []) => {
  list.forEach((item) => {
    const meta = item.meta as Record<string, unknown> | undefined
    if (item.path && meta?.title && meta.hidden !== true) {
      acc.push({ path: item.path, title: String(meta.title) })
    }
    if (item.children?.length) {
      flattenMenus(item.children, acc)
    }
  })
  return acc
}

const filteredMenus = computed(() => {
  const list = flattenMenus(menus.value)
  if (!keyword.value) return list
  return list.filter((item) => item.title.includes(keyword.value))
})

const goPath = (path: string) => {
  visible.value = false
  router.push(path)
}
</script>

<style scoped lang="scss">
.admin-layout-search__list {
  margin-top: 12px;
  max-height: 320px;
  overflow: auto;
}

.admin-layout-search__item {
  padding: 8px 10px;
  border-radius: 6px;
  cursor: pointer;

  &:hover {
    background: var(--el-fill-color-light);
  }
}
</style>
