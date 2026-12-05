<template>
  <el-cascader :props="cascaderProps" v-model="value" :options="options" class="w-full" @change="handleChange" />
</template>

<script lang="ts" setup>
import data from 'province-city-china/dist/level.json'
import { computed, onMounted, ref } from 'vue'

const emits = defineEmits(['change'])
const props = defineProps({
  value: {
    type: Array,
    default: () => [],
  },
  // 控制是否每一级都可以选择
  checkStrictly: {
    type: Boolean,
    default: false,
  },
})

const cascaderProps = computed(() => {
  return {
    checkStrictly: props.checkStrictly,
  }
})

const value = computed(() => {
  const areaIndex = [] as any[]
  return props.value.map((v, k) => {
    if (k === 0) {
      areaIndex[0] = data.findIndex((x) => x.name === v)
      return data[areaIndex[0]]?.code
    }
    if (k === 1) {
      const parent = data[areaIndex[0]] as any
      areaIndex[1] = parent?.children?.findIndex((x: any) => x.name === v)
      return parent?.children?.[areaIndex[1]]?.code
    }
    if (k === 2) {
      const parent = (data[areaIndex[0]] as any)?.children?.[areaIndex[1]]
      areaIndex[2] = parent?.children?.findIndex((x: any) => x.name === v)
      return parent?.children?.[areaIndex[2]]?.code
    }
  })
})

const options = ref<any[]>([])

const handleChange = (value: any[]) => {
  const areaIndex = [] as any[]
  const area = value.map((v, k) => {
    if (k === 0) {
      areaIndex[0] = data.findIndex((x) => x.code === v)
      return data[areaIndex[0]]?.name
    }
    if (k === 1) {
      const parent = data[areaIndex[0]] as any
      areaIndex[1] = parent?.children?.findIndex((x: any) => x.code === v)
      return parent?.children?.[areaIndex[1]]?.name
    }
    if (k === 2) {
      const parent = (data[areaIndex[0]] as any)?.children?.[areaIndex[1]]
      areaIndex[2] = parent?.children?.findIndex((x: any) => x.code === v)
      return parent?.children?.[areaIndex[2]]?.name
    }
  })
  emits('change', area)
}

onMounted(() => {
  options.value = data.map((item: any) => {
    return {
      value: item.code,
      label: item.name,
      children: item.children?.map((item2: any) => {
        return {
          value: item2.code,
          label: item2.name,
          children: item2.children?.map((item3: any) => {
            return {
              value: item3.code,
              label: item3.name,
            }
          }),
        }
      }),
    }
  })
  // value.value = getAreaCode().codes
})
</script>
