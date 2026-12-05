<template>
  <div class="admin-top-search">
    <el-form ref="formRef" :model="formData" class="admin-top-search__form">
      <template v-for="item in Object.keys($slots)" :key="item">
        <slot :name="item" :form-data="formData"></slot>
      </template>
      <el-form-item v-for="item in searchSchemas" :key="item.field" :prop="item.field" :label="item.label">
        <el-select v-if="item.component === 'Select'" v-model="formData[item.field]" clearable :style="{ width: item.width || '200px' }">
          <el-option v-for="(option, index) in item.options" :key="index" :label="option.label" :value="option.value ?? ''" />
        </el-select>
        <component
          v-else
          :is="item.component"
          v-model="formData[item.field]"
          clearable
          v-bind="item.props"
          :style="{ width: item.width || '200px' }"
        />
      </el-form-item>
      <div class="admin-top-search__actions">
        <el-button type="primary" @click="handleSearch">
          <XIcon name="ep:search" />
          搜索
        </el-button>
        <el-button @click="handleReset">
          <XIcon name="ep:refresh-right" />
          清除
        </el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, useSlots, watch } from 'vue'
import type { Component } from 'vue'
import type { FormInstance } from 'element-plus'
import { ElForm, ElFormItem, ElSelect, ElOption, ElButton } from 'element-plus'
import XIcon from '../x-icon/XIcon.vue'
import type { TopSearchSchema } from './index.d'
type ModelValue = string | number | boolean | Record<string, unknown> | undefined
type OptionValue = Exclude<ModelValue, undefined>

type SelectOption = { label: string; value: OptionValue }

const slots = useSlots()

const props = defineProps<{ schemas?: TopSearchSchema[] }>()

const emit = defineEmits(['search'])

const formRef = ref<FormInstance | null>(null)
const formData = ref<Record<string, ModelValue>>({})

watch(
  () => props.schemas,
  (schemas) => {
    if (!schemas) return
    schemas.forEach((item) => {
      if (item.field && formData.value[item.field] === undefined) {
        formData.value[item.field] = item.defaultValue ?? undefined
      }
    })
  },
  { immediate: true },
)

const searchSchemas = computed(() => {
  if (!props.schemas) return []
  return props.schemas
    .filter((v) => !Object.keys(slots).includes(v.field || ''))
    .map((x) => ({
      ...x,
      width: x.width || '200px',
    }))
    .sort((a, b) => Number(a.order) - Number(b.order))
})

const handleSearch = () => {
  emit('search', formData.value)
}

const handleReset = () => {
  if (!formRef.value) return
  formRef.value.resetFields()
  // 确保手动清空，防止 resetFields 没覆盖到的情况
  Object.keys(formData.value).forEach((key) => {
    formData.value[key] = undefined
  })
  emit('search', formData.value, true)
}
</script>

<style scoped>
.admin-top-search {
  display: flex;
}

.admin-top-search__form {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
}

.admin-top-search__actions {
  display: flex;
  margin-left: 10px;
}
</style>
