<template>
  <div ref="chartRef" class="echart" :style="{ height }"></div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts/core'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import { AxisPointerComponent, GridComponent, LegendComponent, TitleComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'
import { useResizeObserver } from '@vueuse/core'

// 只注册示例实际使用的图表与组件，避免全量引入 echarts
echarts.use([
  LineChart,
  BarChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  AxisPointerComponent,
  CanvasRenderer,
])

defineOptions({ name: 'EChart' })

const props = withDefaults(
  defineProps<{
    /** ECharts 配置项 */
    option: EChartsOption
    /** 容器高度，默认 320px */
    height?: string
  }>(),
  { height: '320px' },
)

const chartRef = ref<HTMLDivElement>()
let instance: ReturnType<typeof echarts.init> | null = null

/** 统一使用 notMerge 覆盖，避免旧系列残留 */
const render = () => {
  instance?.setOption(props.option, true)
}

onMounted(() => {
  if (!chartRef.value) return
  instance = echarts.init(chartRef.value)
  render()
})

watch(() => props.option, render, { deep: true })

// 容器尺寸变化时自动重绘，覆盖侧栏收起、窗口缩放等场景
useResizeObserver(chartRef, () => instance?.resize())

onBeforeUnmount(() => {
  instance?.dispose()
  instance = null
})
</script>

<style scoped>
.echart {
  width: 100%;
}
</style>
