<template>
  <el-container class="admin-layout admin-layout--mobile-shell" direction="vertical">
    <Header />
    <TagsView v-if="isShowTagNav" />
    <Main />
    <MobileMenuDrawer />
    <el-backtop target=".admin-layout--mobile-shell .admin-layout-main__scrollbar .el-scrollbar__wrap" />
  </el-container>
</template>

<script setup lang="ts">
import { ElContainer, ElBacktop } from 'element-plus'
import { useAdminLayoutContext } from '../context'
import Header from '../components/header.vue'
import Main from '../components/main.vue'
import MobileMenuDrawer from '../components/mobileMenuDrawer.vue'
import TagsView from '../navBars/tagsView/tagsView.vue'

const { isShowTagNav } = useAdminLayoutContext()
</script>
