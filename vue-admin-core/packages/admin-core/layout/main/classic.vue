<template>
  <el-container class="admin-layout admin-layout--classic" direction="vertical">
    <Header />
    <el-container class="admin-layout__classic-body">
      <Aside />
      <div class="admin-layout__body admin-layout__backtop">
        <TagsView v-if="isShowTagNav" />
        <Main />
      </div>
    </el-container>
    <el-backtop target=".admin-layout--classic .admin-layout-main__scrollbar .el-scrollbar__wrap" />
  </el-container>
</template>

<script setup lang="ts">
import { useAdminLayoutContext } from '../context'
import Aside from '../components/aside.vue'
import Header from '../components/header.vue'
import Main from '../components/main.vue'
import TagsView from '../navBars/tagsView/tagsView.vue'
import { ElContainer, ElBacktop } from 'element-plus'

const { isShowTagNav } = useAdminLayoutContext()
</script>
