<template>
  <div class="page-shell">
    <!-- 页头：说明示例范围与切换统计周期 -->
    <header class="page-head">
      <div>
        <p class="page-eyebrow">EXAMPLE / CHART</p>
        <h1>图表示例</h1>
        <p class="page-desc">演示 ECharts 折线图、柱状图与饼图的接入方式，数据为本地示例。</p>
      </div>
      <el-radio-group v-model="range" size="small">
        <el-radio-button value="7d">近 7 天</el-radio-button>
        <el-radio-button value="30d">近 30 天</el-radio-button>
      </el-radio-group>
    </header>

    <div class="chart-grid">
      <!-- 趋势折线图：展示双系列对比与面积渐变 -->
      <section class="chart-panel chart-panel--wide">
        <div class="chart-panel__head">
          <div>
            <h2>访问趋势</h2>
            <p>访问量与活跃用户按天汇总，可切换统计周期</p>
          </div>
          <span class="chart-panel__tag">LINE</span>
        </div>
        <EChart :option="lineOption" height="300px" />
      </section>

      <!-- 渠道柱状图 -->
      <section class="chart-panel">
        <div class="chart-panel__head">
          <div>
            <h2>渠道分布</h2>
            <p>各入口带来的订单量</p>
          </div>
          <span class="chart-panel__tag">BAR</span>
        </div>
        <EChart :option="barOption" height="280px" />
      </section>

      <!-- 终端占比环形图 -->
      <section class="chart-panel">
        <div class="chart-panel__head">
          <div>
            <h2>终端占比</h2>
            <p>桌面端、移动端与其他终端</p>
          </div>
          <span class="chart-panel__tag">PIE</span>
        </div>
        <EChart :option="pieOption" height="280px" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { EChartsOption } from 'echarts'
import type { ChartRange } from './index.d'

defineOptions({ name: 'ExampleChart' })

const range = ref<ChartRange>('7d')

/** 生成近 N 天的横轴标签（月-日） */
const buildLabels = (days: number): string[] => {
  const labels: string[] = []
  const now = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    labels.push(`${date.getMonth() + 1}-${String(date.getDate()).padStart(2, '0')}`)
  }
  return labels
}

/** 生成带轻微波动的演示数据 */
const buildSeries = (days: number, base: number, wave: number): number[] =>
  Array.from({ length: days }, (_, index) => Math.round(base + Math.sin(index / 2.2) * wave + (index % 5) * 7))

const labels = computed(() => buildLabels(range.value === '7d' ? 7 : 30))
const visitData = computed(() => buildSeries(labels.value.length, 520, 86))
const activeData = computed(() => buildSeries(labels.value.length, 320, 54))

/** 折线图：面积渐变 + 平滑曲线 */
const lineOption = computed<EChartsOption>(() => ({
  color: ['#247565', '#c3a25d'],
  tooltip: { trigger: 'axis', axisPointer: { type: 'line' } },
  legend: { data: ['访问量', '活跃用户'], right: 8, top: 4, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11, color: '#7d8b83' } },
  grid: { left: 8, right: 16, top: 44, bottom: 8, containLabel: true },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: labels.value,
    axisLine: { lineStyle: { color: '#e6ece8' } },
    axisTick: { show: false },
    axisLabel: { color: '#9aa79f', fontSize: 10 },
  },
  yAxis: {
    type: 'value',
    axisLabel: { color: '#9aa79f', fontSize: 10 },
    splitLine: { lineStyle: { color: '#eef2ee', type: 'dashed' } },
  },
  series: [
    {
      name: '访问量',
      type: 'line',
      smooth: true,
      showSymbol: false,
      data: visitData.value,
      lineStyle: { width: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(36, 117, 101, 0.22)' },
            { offset: 1, color: 'rgba(36, 117, 101, 0.01)' },
          ],
        },
      },
    },
    {
      name: '活跃用户',
      type: 'line',
      smooth: true,
      showSymbol: false,
      data: activeData.value,
      lineStyle: { width: 2, type: 'dashed' },
    },
  ],
}))

/** 柱状图：横向展示渠道订单量 */
const barOption = computed<EChartsOption>(() => ({
  color: ['#3f8a72'],
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  grid: { left: 8, right: 18, top: 16, bottom: 8, containLabel: true },
  xAxis: {
    type: 'value',
    axisLabel: { color: '#9aa79f', fontSize: 10 },
    splitLine: { lineStyle: { color: '#eef2ee', type: 'dashed' } },
  },
  yAxis: {
    type: 'category',
    data: ['小程序', '公众号', 'PC 后台', '线下扫码', '外部投放'],
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: '#7d8b83', fontSize: 11 },
  },
  series: [
    {
      name: '订单量',
      type: 'bar',
      barWidth: 14,
      data: [1820, 1240, 960, 640, 380],
      itemStyle: {
        borderRadius: [0, 7, 7, 0],
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 1,
          y2: 0,
          colorStops: [
            { offset: 0, color: '#2f6f5c' },
            { offset: 1, color: '#7fb59d' },
          ],
        },
      },
    },
  ],
}))

/** 环形图：终端占比 */
const pieOption = computed<EChartsOption>(() => ({
  color: ['#247565', '#7fb59d', '#d8c289', '#b7c7bf'],
  tooltip: { trigger: 'item', formatter: '{b}：{d}%' },
  legend: { orient: 'vertical', right: 10, top: 'center', itemWidth: 9, itemHeight: 9, textStyle: { fontSize: 11, color: '#7d8b83' } },
  series: [
    {
      name: '终端占比',
      type: 'pie',
      radius: ['48%', '68%'],
      center: ['38%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 6 },
      label: { show: false },
      emphasis: { scaleSize: 4 },
      data: [
        { value: 4860, name: '桌面端' },
        { value: 3720, name: '移动端' },
        { value: 860, name: '平板' },
        { value: 320, name: '其他' },
      ],
    },
  ],
}))
</script>

<style scoped lang="scss">
.page-shell {
  padding: 12px clamp(8px, 1.2vw, 16px) 24px;
}

.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.page-eyebrow {
  margin: 0 0 5px;
  color: #94a29a;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.page-head h1 {
  margin: 0 0 5px;
  color: #263a32;
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.page-desc {
  margin: 0;
  color: #8d9a93;
  font-size: 11px;
}

.chart-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.chart-panel {
  padding: 16px 18px 10px;
  border: 1px solid #e6ebe7;
  border-radius: 13px;
  background: #fff;
  box-shadow: 0 4px 16px rgba(37, 63, 48, 0.03);

  &--wide {
    grid-column: span 2;
  }

  &__head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 4px;

    h2 {
      margin: 0 0 3px;
      color: #2b3d35;
      font-size: 13px;
      font-weight: 680;
    }

    p {
      margin: 0;
      color: #98a49c;
      font-size: 10px;
    }
  }

  &__tag {
    padding: 3px 8px;
    border: 1px solid #e7ede9;
    border-radius: 99px;
    color: #a1ada5;
    font-size: 9px;
    letter-spacing: 0.1em;
  }
}

@media (max-width: 900px) {
  .chart-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .chart-panel--wide {
    grid-column: auto;
  }
}

@media (max-width: 640px) {
  .page-head {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
