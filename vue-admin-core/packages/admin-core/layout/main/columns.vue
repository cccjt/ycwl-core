<template>
  <el-container class="admin-layout admin-layout--columns">
    <ColumnsAside />
    <div class="admin-layout__columns-wrap">
      <Aside />
      <el-container direction="vertical" class="admin-layout__body admin-layout__backtop">
        <Header v-if="themeConfig.isFixedHeader" />
        <TagsView v-if="themeConfig.isFixedHeader && isShowTagNav" />
        <Main>
          <template v-if="!themeConfig.isFixedHeader" #header>
            <Header />
            <TagsView v-if="isShowTagNav" />
          </template>
        </Main>
      </el-container>
    </div>
    <el-backtop target=".admin-layout--columns .el-scrollbar__wrap" />
  </el-container>
</template>

<script setup lang="ts">
import { ElContainer, ElBacktop } from 'element-plus'
import ColumnsAside from '../components/columnsAside.vue'
import Aside from '../components/aside.vue'
import Header from '../components/header.vue'
import Main from '../components/main.vue'
import TagsView from '../navBars/tagsView/tagsView.vue'
import { useAdminLayoutContext } from '../context'

const { themeConfig, isShowTagNav } = useAdminLayoutContext()
</script>
