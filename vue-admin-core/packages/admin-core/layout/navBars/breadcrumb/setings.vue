<template>
  <div class="layout-breadcrumb-seting">
    <el-button text circle @click="openDrawer">
      <el-icon><Setting /></el-icon>
    </el-button>
    <el-drawer
      :model-value="visible"
      title="主题编辑"
      direction="rtl"
      destroy-on-close
      size="320px"
      @close="closeDrawer"
      @update:model-value="setDrawerVisible"
      class="layout-drawer-seting"
    >
      <el-scrollbar class="layout-breadcrumb-seting-bar">
        <el-divider :content-position="contentPosition">布局切换</el-divider>
        <div class="layout-drawer-content-flex">
          <div
            v-for="item in layoutOptions"
            :key="item.value"
            class="layout-drawer-content-item"
            :class="{ 'drawer-layout-active': themeConfig.layout === item.value }"
            @click="onSetLayout(item.value)"
          >
            <section v-if="item.value === 'defaults'" class="el-container el-circular">
              <aside class="el-aside w-10px mr-5px" style="width: 17px"></aside>
              <section class="el-container is-vertical">
                <header class="el-header mb5" style="height: 10px"></header>
                <main class="el-main"></main>
              </section>
            </section>
            <section v-else-if="item.value === 'columns'" class="el-container el-circular">
              <aside class="el-aside mr5" style="width: 10px"></aside>
              <aside class="el-aside-dark mr5" style="width: 17px"></aside>
              <section class="el-container is-vertical">
                <header class="el-header mb5" style="height: 10px"></header>
                <main class="el-main"></main>
              </section>
            </section>
            <section v-else-if="item.value === 'classic'" class="el-container is-vertical el-circular">
              <header class="el-aside mb5" style="height: 10px"></header>
              <section class="el-container">
                <aside class="el-aside-dark mr5" style="width: 17px"></aside>
                <section class="el-container is-vertical">
                  <main class="el-main"></main>
                </section>
              </section>
            </section>
            <section v-else class="el-container is-vertical el-circular">
              <header class="el-aside mb5" style="height: 10px"></header>
              <section class="el-container">
                <section class="el-container is-vertical">
                  <main class="el-main"></main>
                </section>
              </section>
            </section>
          </div>
        </div>

        <el-divider :content-position="contentPosition">界面设置</el-divider>
        <div class="layout-breadcrumb-seting-bar-flex mb10">
          <div class="layout-breadcrumb-seting-bar-flex-label">颜色模式</div>
          <div class="layout-breadcrumb-seting-bar-flex-value">
            <el-select
              :model-value="themeConfig.themeStyle"
              placeholder="请选择"
              size="small"
              style="width: 90px"
              @update:model-value="setThemeStyleValue($event)"
            >
              <el-option label="浅色模式" value="light"></el-option>
              <el-option label="深色模式" value="dark"></el-option>
              <el-option label="灰色模式" value="gray"></el-option>
              <el-option label="色弱模式" value="weak"></el-option>
            </el-select>
          </div>
        </div>

        <div v-if="['columns', 'defaults'].includes(themeConfig.layout)" class="layout-breadcrumb-seting-bar-flex">
          <div class="layout-breadcrumb-seting-bar-flex-label">菜单水平折叠</div>
          <div class="layout-breadcrumb-seting-bar-flex-value">
            <el-switch
              :model-value="themeConfig.isCollapse"
              :width="35"
              @update:model-value="setBoolThemeValue('isCollapse', $event)"
            ></el-switch>
          </div>
        </div>
        <div class="layout-breadcrumb-seting-bar-flex">
          <div class="layout-breadcrumb-seting-bar-flex-label">菜单手风琴</div>
          <div class="layout-breadcrumb-seting-bar-flex-value">
            <el-switch
              :model-value="themeConfig.isUniqueOpened"
              :width="35"
              @update:model-value="setBoolThemeValue('isUniqueOpened', $event)"
            ></el-switch>
          </div>
        </div>
        <div class="layout-breadcrumb-seting-bar-flex">
          <div class="layout-breadcrumb-seting-bar-flex-label">固定 Header</div>
          <div class="layout-breadcrumb-seting-bar-flex-value">
            <el-switch
              :model-value="themeConfig.isFixedHeader"
              :width="35"
              @update:model-value="setBoolThemeValue('isFixedHeader', $event)"
            ></el-switch>
          </div>
        </div>
        <div v-show="themeConfig.layout !== 'columns'" class="layout-breadcrumb-seting-bar-flex">
          <div class="layout-breadcrumb-seting-bar-flex-label">侧边栏 Logo</div>
          <div class="layout-breadcrumb-seting-bar-flex-value">
            <el-switch :model-value="themeConfig.isShowLogo" :width="35" @update:model-value="setShowLogo"></el-switch>
          </div>
        </div>
        <div class="layout-breadcrumb-seting-bar-flex" :style="{ opacity: breadcrumbDisabled ? 0.5 : 1 }">
          <div class="layout-breadcrumb-seting-bar-flex-label">面包屑</div>
          <div class="layout-breadcrumb-seting-bar-flex-value">
            <el-switch
              :model-value="themeConfig.isBreadcrumb"
              :disabled="breadcrumbDisabled"
              :width="35"
              @update:model-value="setBoolThemeValue('isBreadcrumb', $event)"
            ></el-switch>
          </div>
        </div>
        <div class="layout-breadcrumb-seting-bar-flex">
          <div class="layout-breadcrumb-seting-bar-flex-label">面包屑图标</div>
          <div class="layout-breadcrumb-seting-bar-flex-value">
            <el-switch
              :model-value="themeConfig.isBreadcrumbIcon"
              :width="35"
              @update:model-value="setBoolThemeValue('isBreadcrumbIcon', $event)"
            ></el-switch>
          </div>
        </div>
        <div class="layout-breadcrumb-seting-bar-flex">
          <div class="layout-breadcrumb-seting-bar-flex-label">Footer</div>
          <div class="layout-breadcrumb-seting-bar-flex-value">
            <el-switch
              :model-value="themeConfig.isFooter"
              :width="35"
              @update:model-value="setBoolThemeValue('isFooter', $event)"
            ></el-switch>
          </div>
        </div>
        <el-divider :content-position="contentPosition">其它设置</el-divider>
        <div class="layout-breadcrumb-seting-bar-flex">
          <div class="layout-breadcrumb-seting-bar-flex-label">历史菜单</div>
          <div class="layout-breadcrumb-seting-bar-flex-value">
            <el-select
              :model-value="themeConfig.tagsStyle"
              size="small"
              style="width: 90px"
              @update:model-value="setTagsStyleValue($event)"
            >
              <el-option label="关闭" value="hidden"></el-option>
              <el-option label="卡片" value="tags-style-one"></el-option>
              <el-option label="灵动" value="tags-style-four"></el-option>
              <el-option label="圆滑" value="tags-style-five"></el-option>
            </el-select>
          </div>
        </div>
        <!--        <div class="layout-breadcrumb-seting-bar-flex">-->
        <!--          <div class="layout-breadcrumb-seting-bar-flex-label">历史菜单风格</div>-->
        <!--          <div class="layout-breadcrumb-seting-bar-flex-value">-->
        <!--            <el-radio-group-->
        <!--              :model-value="themeConfig.tagsStyle"-->
        <!--              :disabled="themeConfig.tagsStyle === 'hidden'"-->
        <!--              size="small"-->
        <!--              @update:model-value="setThemeValue('tagsStyle', $event)"-->
        <!--            >-->
        <!--              <el-radio-button value="tags-style-one">卡片</el-radio-button>-->
        <!--              <el-radio-button value="tags-style-four">灵动</el-radio-button>-->
        <!--              <el-radio-button value="tags-style-five">圆滑</el-radio-button>-->
        <!--            </el-radio-group>-->
        <!--          </div>-->
        <!--        </div>-->
        <div class="layout-breadcrumb-seting-bar-flex mt-10px">
          <div class="layout-breadcrumb-seting-bar-flex-label">主页面切换动画</div>
          <div class="layout-breadcrumb-seting-bar-flex-value">
            <el-radio-group :model-value="themeConfig.animation" size="small" @update:model-value="setAnimationValue($event)">
              <el-radio-button value="slide-left">左滑</el-radio-button>
              <el-radio-button value="slide-up">上滑</el-radio-button>
              <el-radio-button value="opacitys">透明</el-radio-button>
              <el-radio-button value="slide-right">右滑</el-radio-button>
            </el-radio-group>
          </div>
        </div>
        <div
          class="layout-breadcrumb-seting-bar-flex mt-10px"
          :class="{ mb28: themeConfig.layout !== 'columns' && themeConfig.layout !== 'classic' }"
        >
          <div class="layout-breadcrumb-seting-bar-flex-label">菜单高亮风格</div>
          <div class="layout-breadcrumb-seting-bar-flex-value">
            <el-radio-group
              :model-value="themeConfig.columnsAsideStyle"
              size="small"
              @update:model-value="setColumnsAsideStyleValue($event)"
            >
              <el-radio-button value="columns-round">圆角</el-radio-button>
              <el-radio-button value="columns-card">横条</el-radio-button>
            </el-radio-group>
          </div>
        </div>
      </el-scrollbar>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElButton, ElIcon, ElDrawer, ElScrollbar, ElDivider, ElSelect, ElOption, ElSwitch, ElRadioGroup, ElRadioButton } from 'element-plus'
import { Setting } from '@element-plus/icons-vue'
import type { AdminLayoutThemeType, AdminLayoutType } from '../../types'
import { useAdminLayoutContext } from '../../context'

const { themeConfig, updateThemeConfig } = useAdminLayoutContext()

const visible = ref(Boolean(themeConfig.value.isDrawer))
const contentPosition = 'center'

const layoutOptions: Array<{ value: AdminLayoutType }> = [
  { value: 'defaults' },
  { value: 'columns' },
  { value: 'classic' },
  { value: 'transverse' },
]

const breadcrumbDisabled = computed(() => ['classic', 'transverse'].includes(themeConfig.value.layout))

watch(
  () => themeConfig.value.isDrawer,
  (value) => {
    visible.value = Boolean(value)
  },
)

const setDrawerVisible = (value: boolean) => {
  visible.value = value
  updateThemeConfig?.({ isDrawer: value })
}

const openDrawer = () => {
  setDrawerVisible(true)
}

const closeDrawer = () => {
  setDrawerVisible(false)
}

const setThemeValue = <K extends keyof AdminLayoutThemeType>(key: K, value: AdminLayoutThemeType[K]) => {
  updateThemeConfig?.({ [key]: value })
}

const setBoolThemeValue = (
  key: 'isCollapse' | 'isUniqueOpened' | 'isFixedHeader' | 'isBreadcrumb' | 'isBreadcrumbIcon' | 'isFooter',
  value: unknown,
) => {
  if (typeof value === 'boolean') {
    setThemeValue(key, value)
  }
}

const setAnimationValue = (value: unknown) => {
  if (typeof value === 'string') {
    setThemeValue('animation', value as AdminLayoutThemeType['animation'])
  }
}

const setColumnsAsideStyleValue = (value: unknown) => {
  if (typeof value === 'string') {
    setThemeValue('columnsAsideStyle', value as AdminLayoutThemeType['columnsAsideStyle'])
  }
}

const setTagsStyleValue = (value: unknown) => {
  if (typeof value === 'string') {
    setThemeValue('tagsStyle', value as AdminLayoutThemeType['tagsStyle'])
  }
}

const setThemeStyleValue = (value: unknown) => {
  if (typeof value === 'string') {
    setThemeValue('themeStyle', value)
  }
}

const setShowLogo = (value: boolean) => {
  updateThemeConfig?.({
    isShowLogo: value,
    showLogo: value,
  })
}

const onSetLayout = (layout: AdminLayoutType) => {
  updateThemeConfig?.({ layout })
}
</script>

<style scoped lang="scss">
.layout-breadcrumb-seting {
  color: #888;
  :deep(.el-drawer__header) {
    margin-bottom: 0 !important;
  }
  :deep(.el-drawer__body) {
    padding: 0;
  }

  .w10 {
    width: 10px;
  }

  .mr5 {
    margin-right: 5px;
  }

  .mb5 {
    margin-bottom: 5px;
  }

  .mt15 {
    margin-top: 15px;
  }

  .mb10 {
    margin-bottom: 10px;
  }

  .mb28 {
    margin-bottom: 28px;
  }
  .mt-10px {
    margin-top: 10px;
  }

  :deep(.el-radio-button--small .el-radio-button__inner) {
    padding: 7px 8px;
  }

  .layout-breadcrumb-seting-bar {
    height: 100%;

    :deep(.el-scrollbar__wrap) {
      overflow-x: hidden;
    }

    :deep(.el-scrollbar__view) {
      padding: 0 15px;
      overflow-x: hidden;
    }

    .layout-breadcrumb-seting-bar-flex {
      display: flex;
      align-items: center;

      &-label {
        flex: 1;
        color: var(--el-text-color-primary, #303133);
        font-size: 14px;
      }
    }

    .layout-drawer-content-flex {
      overflow: hidden;
      display: flex;
      flex-wrap: wrap;
      align-content: center;
      justify-content: center;
      margin: 0 -5px;

      .layout-drawer-content-item.drawer-layout-active {
        border: 2px solid;
        border-color: var(--el-color-primary);
      }

      .layout-drawer-content-item:hover {
        transition: all 0.3s ease-in-out;
        border: 1px solid;
        border-color: var(--el-color-primary);
      }

      .layout-drawer-content-item {
        width: 107px;
        height: 70px;
        cursor: pointer;
        border: 1px solid rgb(0 0 0 / 0%);
        position: relative;
        padding: 6px;
        background: #ffffff;
        box-shadow: 0 2px 5px 0 rgb(0 0 0 / 8%);
        border-radius: 6px;
        margin: 10px;
        transition: all 0.3s ease-in-out;

        .el-container {
          height: 100%;

          .el-aside-dark {
            opacity: 0.5;
            background-color: var(--admin-layout-tag-active-color, var(--el-color-primary));
            border-radius: 2px;
          }

          .el-aside {
            background-color: var(--admin-layout-tag-active-color, var(--el-color-primary));
            border-radius: 2px;
          }

          .el-header {
            border-radius: 2px;
            background-color: var(--admin-layout-setting-header-bg, #f5f7fa);
            padding: 0;
          }

          .el-main {
            border-radius: 2px;
            border: 1px dashed var(--el-color-primary);
            padding: 0;
            background-color: var(--admin-layout-setting-main-bg, #fff);
          }
        }

        .el-circular {
          border-radius: 2px;
          overflow: hidden;
          border: 1px solid transparent;
        }
      }
    }
    .copy-config {
      margin: 10px 0;

      .copy-config-btn {
        width: 100%;
        margin-top: 15px;
      }

      .copy-config-btn-reset {
        width: 100%;
        margin: 10px 0 0;
      }
    }
  }
}
</style>
