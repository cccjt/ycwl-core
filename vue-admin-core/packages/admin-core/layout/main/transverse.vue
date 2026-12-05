<template>
  <el-container class="admin-layout admin-layout--transverse admin-layout__backtop" direction="vertical">
    <Header v-if="themeConfig.isFixedHeader" />
    <TagsView v-if="themeConfig.isFixedHeader && isShowTagNav" />
    <Main>
      <template v-if="!themeConfig.isFixedHeader" #header>
        <Header />
        <TagsView v-if="isShowTagNav" />
      </template>
    </Main>
    <el-backtop target=".admin-layout--transverse .admin-layout-main__scrollbar .el-scrollbar__wrap" />
  </el-container>
</template>

<script setup lang="ts">
import { ElContainer, ElBacktop } from 'element-plus'
import { useAdminLayoutContext } from '../context'
import Header from '../components/header.vue'
import Main from '../components/main.vue'
import TagsView from '../navBars/tagsView/tagsView.vue'

const { themeConfig, isShowTagNav } = useAdminLayoutContext()
</script>
