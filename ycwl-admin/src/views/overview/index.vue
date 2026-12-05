<template>
  <main class="overview-page">
    <!-- 页面标题与当前演示数据说明 -->
    <header class="page-heading">
      <div>
        <p class="eyebrow">YCWL / CONTROL ROOM</p>
        <h1>运营工作台<span class="heading-mark">.</span></h1>
        <p class="page-intro">把每天的运行节奏，整理成一眼可读的信号。</p>
      </div>
      <div class="heading-meta">
        <span class="live-pill"><i></i>本地演示数据</span>
        <span class="date-label">{{ dateLabel }}</span>
      </div>
    </header>

    <!-- 重点提示区，展示后台首页的品牌与快捷入口 -->
    <section class="welcome-banner">
      <div class="welcome-copy">
        <p class="banner-kicker">MONDAY BRIEF · 09:00</p>
        <h2>早上好，<span>知夏</span></h2>
        <p>今天的运营状态稳定。先看看本周的关键变化，再继续处理待办。</p>
        <button class="banner-link" type="button" @click="handleOpenUsers">
          查看成员动态 <span aria-hidden="true">→</span>
        </button>
      </div>
      <div class="banner-art" aria-hidden="true">
        <div class="orbit orbit--outer"></div>
        <div class="orbit orbit--inner"></div>
        <div class="sun-disc"></div>
        <span class="art-caption">SYSTEM<br />IN RHYTHM</span>
        <span class="art-index">01 — 04</span>
      </div>
      <div class="banner-stamp" aria-hidden="true">YC</div>
    </section>

    <!-- 汇总指标卡片 -->
    <section class="metric-grid" aria-label="运营指标">
      <article v-for="(metric, index) in metrics" :key="metric.label" class="metric-card" :class="`metric-card--${metric.tone}`">
        <div class="metric-card__top">
          <span class="metric-index">0{{ index + 1 }}</span>
          <span class="metric-label">{{ metric.label }}</span>
          <span class="metric-spark" aria-hidden="true">↗</span>
        </div>
        <strong class="metric-value">{{ metric.value }}</strong>
        <div class="metric-foot">
          <span class="metric-change">+ {{ metric.change }}</span>
          <span>{{ metric.note }}</span>
        </div>
      </article>
    </section>

    <!-- 趋势图与每日目标进度 -->
    <section class="insight-grid">
      <article class="panel trend-panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">WEEKLY PULSE</p>
            <h2>活跃趋势</h2>
          </div>
          <span class="panel-period">近 7 天 <span>⌄</span></span>
        </div>
        <div class="chart-summary">
          <strong>8,426</strong>
          <span>次访问</span>
          <span class="summary-change">↑ 12.8%</span>
        </div>
        <div class="bar-chart" role="img" aria-label="近七日访问量趋势图">
          <div v-for="bar in bars" :key="bar.label" class="bar-column">
            <div class="bar-track">
              <span class="bar-fill" :style="{ height: `${bar.value}%` }"></span>
            </div>
            <span class="bar-label">{{ bar.label }}</span>
          </div>
        </div>
        <div class="chart-legend"><i></i>访问量 <span>数据仅用于界面演示</span></div>
      </article>

      <article class="panel goal-panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">WEEKLY TARGET</p>
            <h2>本周进度</h2>
          </div>
          <span class="goal-week">第 49 周</span>
        </div>
        <div class="goal-ring" role="img" aria-label="本周目标完成百分之七十八">
          <div class="goal-ring__center">
            <strong>78<span>%</span></strong>
            <small>目标完成</small>
          </div>
        </div>
        <div class="goal-caption">
          <span>距离周目标还差 <strong>22%</strong></span>
          <span class="goal-dot"></span>
        </div>
        <div class="goal-note"><span>●</span> 按当前节奏，预计周五达成</div>
      </article>
    </section>

    <!-- 最近动态，帮助项目使用者检查布局中的列表密度 -->
    <section class="panel activity-panel">
      <div class="panel-heading">
        <div>
          <p class="eyebrow">LATEST SIGNALS</p>
          <h2>最近动态</h2>
        </div>
        <button class="quiet-action" type="button" @click="handleOpenUsers">查看成员 <span aria-hidden="true">→</span></button>
      </div>
      <div class="activity-list">
        <article v-for="activity in activities" :key="activity.title" class="activity-row">
          <div class="activity-avatar" :class="`activity-avatar--${activity.tone}`">{{ activity.initials }}</div>
          <div class="activity-copy">
            <strong>{{ activity.title }}</strong>
            <span>{{ activity.detail }}</span>
          </div>
          <time>{{ activity.time }}</time>
        </article>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { OverviewActivity, OverviewBar, OverviewMetric } from './index.d'

defineOptions({ name: 'AdminOverview' })

const router = useRouter()
const dateLabel = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long' }).format(new Date())

const metrics: OverviewMetric[] = [
  { label: '今日访问', value: '2,480', change: '8.2%', note: '较昨日', tone: 'forest' },
  { label: '活跃成员', value: '1,286', change: '4.6%', note: '较上周', tone: 'amber' },
  { label: '任务成功率', value: '98.6%', change: '1.4%', note: '较上周', tone: 'blue' },
  { label: '待处理事项', value: '18', change: '3 项', note: '需要关注', tone: 'rose' },
]

const bars: OverviewBar[] = [
  { label: '周一', value: 44 },
  { label: '周二', value: 62 },
  { label: '周三', value: 55 },
  { label: '周四', value: 78 },
  { label: '周五', value: 66 },
  { label: '周六', value: 92 },
  { label: '周日', value: 72 },
]

const activities: OverviewActivity[] = [
  { initials: '陈', title: '陈予安更新了运营公告', detail: '公告中心 · 春季服务更新说明', time: '09:42', tone: 'forest' },
  { initials: '许', title: '许闻溪加入了内容团队', detail: '成员管理 · 新成员已邀请', time: '09:18', tone: 'amber' },
  { initials: '周', title: '周屿白完成了服务巡检', detail: '系统监控 · 6 项检查全部通过', time: '08:56', tone: 'blue' },
]

/** 从工作台跳转到成员管理示例页。 */
function handleOpenUsers() {
  void router.push({ name: 'AdminUsers' })
}
</script>

<style scoped>
.overview-page {
  display: grid;
  gap: 22px;
  padding: 30px clamp(18px, 3vw, 42px) 42px;
  color: #23332f;
}

.page-heading,
.panel-heading,
.metric-card__top,
.metric-foot,
.chart-legend,
.goal-caption,
.activity-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.page-heading {
  gap: 20px;
  min-height: 70px;
}

.eyebrow {
  margin: 0 0 7px;
  color: #81918b;
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 0.18em;
}

h1,
h2,
p {
  margin-top: 0;
}

.page-heading h1 {
  margin-bottom: 5px;
  color: #1c302b;
  font-size: clamp(25px, 3vw, 33px);
  font-weight: 680;
  letter-spacing: -0.045em;
}

.heading-mark {
  color: #bc8e3f;
}

.page-intro {
  margin: 0;
  color: #7d8b85;
  font-size: 13px;
}

.heading-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #89958f;
  font-size: 12px;
  white-space: nowrap;
}

.live-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 10px;
  border: 1px solid #dfe9e1;
  border-radius: 99px;
  background: #fbfdfb;
  color: #5d7468;
}

.live-pill i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #63a77e;
  box-shadow: 0 0 0 3px #e6f2e9;
}

.welcome-banner {
  position: relative;
  display: flex;
  min-height: 205px;
  align-items: center;
  overflow: hidden;
  padding: 28px clamp(24px, 4vw, 52px);
  border-radius: 18px;
  background:
    radial-gradient(circle at 81% 42%, rgb(148 190 139 / 20%), transparent 25%),
    linear-gradient(112deg, #183d37 0%, #235c4e 58%, #357765 100%);
  color: #f7f8ef;
  box-shadow: 0 14px 36px rgb(34 76 63 / 15%);
}

.welcome-copy {
  position: relative;
  z-index: 2;
  max-width: 470px;
}

.banner-kicker {
  margin: 0 0 14px;
  color: #bed6c3;
  font-size: 9px;
  font-weight: 750;
  letter-spacing: 0.2em;
}

.welcome-copy h2 {
  margin: 0 0 9px;
  font-size: clamp(25px, 3vw, 34px);
  font-weight: 560;
  letter-spacing: -0.04em;
}

.welcome-copy h2 span {
  color: #dfc681;
}

.welcome-copy > p:not(.banner-kicker) {
  max-width: 390px;
  margin: 0;
  color: #c5d6ca;
  font-size: 12px;
  line-height: 1.8;
}

.banner-link,
.quiet-action {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: 18px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #f0d99a;
  cursor: pointer;
  font-size: 12px;
  font-weight: 650;
}

.banner-link span,
.quiet-action span {
  transition: transform 180ms ease;
}

.banner-link:hover span,
.quiet-action:hover span {
  transform: translateX(4px);
}

.banner-art {
  position: absolute;
  top: 50%;
  right: 12%;
  width: 190px;
  height: 190px;
  transform: translateY(-50%);
}

.orbit {
  position: absolute;
  inset: 12px;
  border: 1px solid rgb(222 231 204 / 24%);
  border-radius: 50%;
  transform: rotate(-28deg) scaleY(0.45);
}

.orbit--inner {
  inset: 36px;
  border-color: rgb(222 231 204 / 37%);
  transform: rotate(38deg) scaleY(0.48);
}

.sun-disc {
  position: absolute;
  top: 42px;
  left: 50px;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: linear-gradient(145deg, #e6d28f, #a4b77a 80%);
  box-shadow: 0 0 40px rgb(226 209 143 / 23%);
}

.art-caption,
.art-index {
  position: absolute;
  z-index: 1;
  color: rgb(247 248 239 / 70%);
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.16em;
  line-height: 1.7;
}

.art-caption {
  top: 17px;
  right: -20px;
}

.art-index {
  bottom: 10px;
  left: 0;
}

.banner-stamp {
  position: absolute;
  right: 27px;
  bottom: -34px;
  color: rgb(240 246 230 / 5%);
  font-family: Georgia, serif;
  font-size: 150px;
  font-weight: 700;
  letter-spacing: -0.12em;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.metric-card,
.panel {
  border: 1px solid #e4e9e3;
  border-radius: 15px;
  background: #fff;
  box-shadow: 0 5px 18px rgb(43 67 52 / 3%);
}

.metric-card {
  min-height: 139px;
  padding: 17px 18px 15px;
  transition:
    transform 180ms ease,
    box-shadow 180ms ease;
}

.metric-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 11px 26px rgb(43 67 52 / 8%);
}

.metric-card__top {
  justify-content: flex-start;
  gap: 8px;
}

.metric-index {
  color: #b7c1ba;
  font-family: Georgia, serif;
  font-size: 11px;
  font-style: italic;
}

.metric-label {
  color: #788780;
  font-size: 11px;
}

.metric-spark {
  margin-left: auto;
  color: #78a68e;
  font-size: 16px;
}

.metric-card--amber .metric-spark {
  color: #c39a4f;
}

.metric-card--blue .metric-spark {
  color: #719bb1;
}

.metric-card--rose .metric-spark {
  color: #cc8e7c;
}

.metric-value {
  display: block;
  margin: 11px 0 9px;
  color: #263a33;
  font-family: 'Bahnschrift', 'Aptos Display', sans-serif;
  font-size: 27px;
  font-weight: 650;
  letter-spacing: -0.035em;
}

.metric-foot {
  justify-content: flex-start;
  gap: 7px;
  color: #9aa49e;
  font-size: 10px;
}

.metric-change {
  color: #4a9670;
  font-weight: 700;
}

.metric-card--amber .metric-change {
  color: #b18437;
}

.metric-card--blue .metric-change {
  color: #588aa5;
}

.metric-card--rose .metric-change {
  color: #bd7560;
}

.insight-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.75fr) minmax(250px, 0.85fr);
  gap: 14px;
}

.panel {
  padding: 21px 23px;
}

.panel-heading {
  gap: 12px;
}

.panel-heading .eyebrow {
  margin-bottom: 5px;
}

.panel-heading h2 {
  margin: 0;
  color: #2b3d36;
  font-size: 15px;
  font-weight: 680;
}

.panel-period,
.goal-week {
  padding: 7px 10px;
  border: 1px solid #e9eee9;
  border-radius: 8px;
  color: #78867f;
  font-size: 10px;
}

.panel-period span {
  margin-left: 9px;
  color: #a4aea7;
}

.chart-summary {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 22px 0 12px;
  color: #89958f;
  font-size: 10px;
}

.chart-summary strong {
  color: #2c4138;
  font-family: 'Bahnschrift', 'Aptos Display', sans-serif;
  font-size: 24px;
}

.summary-change {
  margin-left: 4px;
  color: #4a9670;
  font-weight: 700;
}

.bar-chart {
  display: flex;
  height: 130px;
  align-items: stretch;
  justify-content: space-around;
  gap: 10px;
  padding: 4px 4px 0;
  border-bottom: 1px solid #edf0ec;
  background: repeating-linear-gradient(to bottom, transparent 0, transparent 31px, #f1f3f0 32px);
}

.bar-column {
  display: flex;
  min-width: 16px;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.bar-track {
  display: flex;
  width: min(25px, 65%);
  height: 100%;
  align-items: flex-end;
  overflow: hidden;
  border-radius: 7px 7px 2px 2px;
  background: #eff4ef;
}

.bar-fill {
  width: 100%;
  border-radius: 7px 7px 2px 2px;
  background: linear-gradient(180deg, #7daf8c, #36745e);
  animation: bar-rise 650ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  transform-origin: bottom;
}

.bar-column:nth-child(2) .bar-fill {
  animation-delay: 50ms;
}

.bar-column:nth-child(3) .bar-fill {
  animation-delay: 100ms;
}

.bar-column:nth-child(4) .bar-fill {
  animation-delay: 150ms;
}

.bar-column:nth-child(5) .bar-fill {
  animation-delay: 200ms;
}

.bar-column:nth-child(6) .bar-fill {
  animation-delay: 250ms;
}

.bar-column:nth-child(7) .bar-fill {
  animation-delay: 300ms;
}

.bar-label {
  color: #98a39c;
  font-size: 9px;
}

.chart-legend {
  justify-content: flex-start;
  gap: 7px;
  margin-top: 13px;
  color: #728078;
  font-size: 10px;
}

.chart-legend i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #4c896c;
}

.chart-legend span {
  margin-left: auto;
  color: #a2aaa4;
}

.goal-panel {
  display: flex;
  flex-direction: column;
}

.goal-ring {
  display: grid;
  width: 142px;
  height: 142px;
  place-items: center;
  align-self: center;
  margin: 18px auto 16px;
  border-radius: 50%;
  background: conic-gradient(#4d8c6d 0 78%, #e8eee8 78% 100%);
  transform: rotate(-35deg);
}

.goal-ring__center {
  display: flex;
  width: 112px;
  height: 112px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #fff;
  transform: rotate(35deg);
}

.goal-ring__center strong {
  color: #294438;
  font-family: 'Bahnschrift', 'Aptos Display', sans-serif;
  font-size: 29px;
  letter-spacing: -0.04em;
}

.goal-ring__center strong span {
  color: #8ca392;
  font-size: 14px;
}

.goal-ring__center small {
  margin-top: 1px;
  color: #99a59d;
  font-size: 9px;
}

.goal-caption {
  color: #87938c;
  font-size: 10px;
}

.goal-caption strong {
  color: #4c8066;
}

.goal-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #c5a765;
}

.goal-note {
  margin-top: 12px;
  padding: 10px;
  border-radius: 8px;
  background: #f5f7f1;
  color: #7d8b7e;
  font-size: 10px;
}

.goal-note span {
  color: #b99c57;
}

.activity-panel {
  padding-bottom: 9px;
}

.activity-panel .panel-heading {
  margin-bottom: 10px;
}

.quiet-action {
  margin: 0;
  color: #5d8a70;
  font-size: 10px;
}

.activity-row {
  justify-content: flex-start;
  gap: 12px;
  min-height: 57px;
  border-top: 1px solid #f0f2ef;
}

.activity-avatar {
  display: grid;
  width: 31px;
  height: 31px;
  flex: 0 0 31px;
  place-items: center;
  border-radius: 10px;
  background: #e7f1e9;
  color: #4b8262;
  font-size: 11px;
  font-weight: 700;
}

.activity-avatar--amber {
  background: #f6f0df;
  color: #a8843f;
}

.activity-avatar--blue {
  background: #e7eff3;
  color: #5a8298;
}

.activity-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 4px;
}

.activity-copy strong {
  overflow: hidden;
  color: #42534b;
  font-size: 11px;
  font-weight: 620;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-copy span,
.activity-row time {
  color: #9aa49d;
  font-size: 9px;
}

.activity-row time {
  flex: 0 0 auto;
}

@keyframes bar-rise {
  from {
    transform: scaleY(0.08);
  }
  to {
    transform: scaleY(1);
  }
}

@media (max-width: 940px) {
  .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .insight-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 600px) {
  .overview-page {
    gap: 15px;
    padding: 22px 14px 30px;
  }

  .page-heading {
    align-items: flex-start;
  }

  .heading-meta {
    flex-direction: column;
    align-items: flex-end;
    gap: 7px;
  }

  .date-label {
    display: none;
  }

  .welcome-banner {
    min-height: 188px;
    padding: 24px 20px;
  }

  .welcome-copy {
    max-width: 70%;
  }

  .banner-art {
    right: -37px;
    transform: translateY(-50%) scale(0.78);
  }

  .metric-grid {
    gap: 10px;
  }

  .metric-card {
    min-height: 126px;
    padding: 14px;
  }

  .metric-value {
    font-size: 23px;
  }

  .panel {
    padding: 17px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
