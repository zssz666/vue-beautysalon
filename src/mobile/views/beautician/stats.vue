<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, shallowRef } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { BarChart, PieChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'
import XhCard from '@mobile/components/XhCard.vue'

// 注册 ECharts 组件（按需引入，减小打包体积）
use([
  BarChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  CanvasRenderer,
])

const router = useRouter()

// ===== 时间筛选 =====
type TimeRange = 'week' | 'month' | 'year'
const currentRange = ref<TimeRange>('month')
const rangeOptions: { label: string; value: TimeRange }[] = [
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '本年', value: 'year' },
]
const showRangeMenu = ref(false)

const switchRange = (val: TimeRange) => {
  currentRange.value = val
  showToast(`已切换至${rangeOptions.find(o => o.value === val)?.label}`)
}

// ===== Mock 数据 =====
interface WeeklyData { date: string; amount: number; orders: number }
interface ServiceItem { name: string; percent: number; amount: number }
interface RecordItem { id: string; date: string; service: string; customer: string; amount: number }

const mockData: Record<TimeRange, {
  income: number; orders: number; rating: number
  weekly: WeeklyData[]; services: ServiceItem[]; records: RecordItem[]
}> = {
  week: {
    income: 8910, orders: 20, rating: 4.9,
    weekly: [
      { date: '3/18', amount: 1200, orders: 3 },
      { date: '3/19', amount: 800, orders: 2 },
      { date: '3/20', amount: 2000, orders: 5 },
      { date: '3/21', amount: 1800, orders: 4 },
      { date: '3/22', amount: 600, orders: 1 },
      { date: '3/23', amount: 1500, orders: 3 },
      { date: '3/24', amount: 1100, orders: 2 },
    ],
    services: [
      { name: '深层清洁', percent: 42, amount: 3742 },
      { name: '肩颈SPA', percent: 28, amount: 2495 },
      { name: '玻尿酸补水', percent: 18, amount: 1604 },
      { name: '其他项目', percent: 12, amount: 1069 },
    ],
    records: [
      { id: 'r1', date: '3/24', service: '深层清洁', customer: '张女士', amount: 299 },
      { id: 'r2', date: '3/23', service: '肩颈SPA', customer: '李女士', amount: 399 },
      { id: 'r3', date: '3/23', service: '深层清洁', customer: '王女士', amount: 299 },
      { id: 'r4', date: '3/22', service: '日式美甲', customer: '赵女士', amount: 199 },
      { id: 'r5', date: '3/21', service: '玻尿酸补水', customer: '陈女士', amount: 599 },
    ],
  },
  month: {
    income: 12580, orders: 48, rating: 4.9,
    weekly: [
      { date: '第1周', amount: 2800, orders: 7 },
      { date: '第2周', amount: 3200, orders: 9 },
      { date: '第3周', amount: 3500, orders: 10 },
      { date: '第4周', amount: 3080, orders: 8 },
      { date: '第5周', amount: 0, orders: 0 },
      { date: '第6周', amount: 0, orders: 0 },
      { date: '第7周', amount: 0, orders: 0 },
    ],
    services: [
      { name: '深层清洁', percent: 40, amount: 5032 },
      { name: '肩颈SPA', percent: 30, amount: 3774 },
      { name: '玻尿酸补水', percent: 20, amount: 2516 },
      { name: '其他项目', percent: 10, amount: 1258 },
    ],
    records: [
      { id: 'r1', date: '3/24', service: '深层清洁', customer: '张女士', amount: 299 },
      { id: 'r2', date: '3/23', service: '肩颈SPA', customer: '李女士', amount: 399 },
      { id: 'r3', date: '3/23', service: '深层清洁', customer: '王女士', amount: 299 },
      { id: 'r4', date: '3/22', service: '日式美甲', customer: '赵女士', amount: 199 },
      { id: 'r5', date: '3/21', service: '玻尿酸补水', customer: '陈女士', amount: 599 },
      { id: 'r6', date: '3/20', service: '深层清洁', customer: '周女士', amount: 299 },
      { id: 'r7', date: '3/20', service: '肩颈SPA', customer: '吴女士', amount: 399 },
      { id: 'r8', date: '3/19', service: '玻尿酸补水', customer: '郑女士', amount: 599 },
    ],
  },
  year: {
    income: 156800, orders: 486, rating: 4.8,
    weekly: [
      { date: '1月', amount: 12000, orders: 38 },
      { date: '2月', amount: 9800, orders: 30 },
      { date: '3月', amount: 12580, orders: 48 },
      { date: '4月', amount: 14200, orders: 45 },
      { date: '5月', amount: 11500, orders: 36 },
      { date: '6月', amount: 13800, orders: 42 },
      { date: '7月', amount: 0, orders: 0 },
    ],
    services: [
      { name: '深层清洁', percent: 38, amount: 59584 },
      { name: '肩颈SPA', percent: 32, amount: 50176 },
      { name: '玻尿酸补水', percent: 20, amount: 31360 },
      { name: '其他项目', percent: 10, amount: 15680 },
    ],
    records: [
      { id: 'r1', date: '3/24', service: '深层清洁', customer: '张女士', amount: 299 },
      { id: 'r2', date: '3/23', service: '肩颈SPA', customer: '李女士', amount: 399 },
      { id: 'r3', date: '3/23', service: '深层清洁', customer: '王女士', amount: 299 },
      { id: 'r4', date: '3/22', service: '日式美甲', customer: '赵女士', amount: 199 },
      { id: 'r5', date: '3/21', service: '玻尿酸补水', customer: '陈女士', amount: 599 },
    ],
  },
}

// ===== 当前展示数据 =====
const currentData = computed(() => mockData[currentRange.value])

// ===== ECharts 配置 =====
const barOption = shallowRef<EChartsOption>({})
const pieOption = shallowRef<EChartsOption>({})

const buildBarOption = (data: WeeklyData[]) => {
  const validData = data.filter(d => d.amount > 0)
  const xData = validData.map(d => d.date)
  const yData = validData.map(d => d.amount)
  const orderData = validData.map(d => d.orders)

  barOption.value = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0,0,0,0.75)',
      borderColor: 'transparent',
      borderRadius: 8,
      padding: [8, 12],
      textStyle: { color: '#fff', fontSize: 12 },
      axisPointer: { type: 'shadow' },
      formatter: (params: any) => {
        const p = Array.isArray(params) ? params[0] : params
        const d = validData[p.dataIndex]
        return `<div style="font-weight:600">${p.name}</div>
                <div style="color:#ff8e9e">收入 ¥${d.amount.toLocaleString()}</div>
                <div style="color:#ccc;font-size:11px">${d.orders} 单</div>`
      },
    },
    grid: {
      left: 0,
      right: 0,
      top: 10,
      bottom: 0,
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: xData,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#999', fontSize: 11, margin: 6 },
    },
    yAxis: {
      type: 'value',
      show: false,
      min: 0,
    },
    series: [
      {
        name: '收入',
        type: 'bar',
        data: yData,
        barWidth: '36%',
        itemStyle: {
          borderRadius: [6, 6, 0, 0],
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#ff8e9e' },
              { offset: 1, color: '#ff6b81' },
            ],
          },
        },
        emphasis: {
          itemStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: '#ffa0b0' },
                { offset: 1, color: '#ff5070' },
              ],
            },
          },
        },
      },
    ],
    animation: true,
    animationDuration: 800,
    animationEasing: 'cubicOut',
  }
}

const buildPieOption = (services: ServiceItem[]) => {
  const PINK_COLORS = ['#ff6b81', '#ff8e9e', '#ffa8b4', '#ffc0cb']
  pieOption.value = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0,0,0,0.75)',
      borderColor: 'transparent',
      borderRadius: 8,
      padding: [8, 12],
      textStyle: { color: '#fff', fontSize: 12 },
      formatter: (p: any) =>
        `<div style="font-weight:600">${p.name}</div>
         <div style="color:#ff8e9e">${p.value}%</div>
         <div style="color:#ccc;font-size:11px">¥${p.data.amount.toLocaleString()}</div>`,
    },
    legend: { show: false },
    series: [
      {
        name: '服务类型',
        type: 'pie',
        radius: ['42%', '68%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        label: { show: false },
        labelLine: { show: false },
        data: services.map((s, i) => ({
          name: s.name,
          value: s.percent,
          amount: s.amount,
          itemStyle: { color: PINK_COLORS[i % PINK_COLORS.length] },
        })),
        emphasis: {
          scale: true,
          scaleSize: 6,
          itemStyle: { shadowBlur: 12, shadowColor: 'rgba(255,107,129,0.4)' },
        },
      },
    ],
    animation: true,
    animationDuration: 800,
    animationEasing: 'cubicOut',
  }
}

// 初始化 / 切换数据时重建图表
watch(currentRange, () => {
  buildBarOption(currentData.value.weekly)
  buildPieOption(currentData.value.services)
  loadRecords(true)
}, { immediate: false })

// ===== 数字滚动动画 =====
const displayIncome = ref(0)
const displayOrders = ref(0)
let animFrameId: number | null = null

const animateNumber = (target: number, setter: (v: number) => void, duration = 800) => {
  if (animFrameId) cancelAnimationFrame(animFrameId)
  const start = Date.now()
  const step = () => {
    const elapsed = Date.now() - start
    const progress = Math.min(elapsed / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    setter(Math.round(target * eased))
    if (progress < 1) animFrameId = requestAnimationFrame(step)
  }
  animFrameId = requestAnimationFrame(step)
}

const startAnimations = () => {
  animateNumber(currentData.value.income, v => { displayIncome.value = v })
  animateNumber(currentData.value.orders, v => { displayOrders.value = v })
}

onMounted(() => {
  buildBarOption(currentData.value.weekly)
  buildPieOption(currentData.value.services)
  startAnimations()
  loadRecords(false)
})

onUnmounted(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId)
})

// ===== 近期记录列表 =====
const listLoading = ref(false)
const listFinished = ref(false)
const displayRecords = ref<RecordItem[]>([])
const currentPage = ref(1)
const pageSize = 5

const loadRecords = (reset: boolean = false) => {
  if (reset) {
    displayRecords.value = []
    currentPage.value = 1
    listFinished.value = false
  }
  if (listLoading.value || listFinished.value) return
  listLoading.value = true
  setTimeout(() => {
    const start = (currentPage.value - 1) * pageSize
    const end = start + pageSize
    const slice = currentData.value.records.slice(start, end)
    displayRecords.value.push(...slice)
    currentPage.value++
    listLoading.value = false
    if (end >= currentData.value.records.length) listFinished.value = true
  }, 600)
}

const handleRangeSwitch = (val: TimeRange) => {
  showRangeMenu.value = false
  switchRange(val)
  startAnimations()
}

// ===== 工具函数 =====
const formatAmount = (val: number) =>
  val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
</script>

<template>
  <div class="stats-page">
    <!-- 顶部导航 -->
    <div class="page-header">
      <div class="header-left" @click="router.back()">
        <van-icon name="arrow-left" size="20" color="#333" />
      </div>
      <div class="header-title">业绩统计</div>
      <div class="header-right">
        <div class="range-selector" @click="showRangeMenu = true">
          <span>{{ rangeOptions.find(o => o.value === currentRange)?.label }}</span>
          <van-icon name="arrow-down" size="12" />
        </div>
      </div>
    </div>

    <!-- 核心数据卡片 -->
    <div class="stats-cards">
      <XhCard :padding="true" :margin="false" class="stat-card">
        <div class="stat-value">
          <span class="yen">¥</span>{{ formatAmount(displayIncome) }}
        </div>
        <div class="stat-label">收入</div>
      </XhCard>
      <XhCard :padding="true" :margin="false" class="stat-card">
        <div class="stat-value">{{ displayOrders }}<span class="unit">单</span></div>
        <div class="stat-label">完成订单</div>
      </XhCard>
      <XhCard :padding="true" :margin="false" class="stat-card">
        <div class="stat-value">
          {{ currentData.rating }}<span class="unit">分</span>
        </div>
        <div class="stat-label">顾客评分</div>
        <div class="rating-stars">
          <van-rate
            :model-value="currentData.rating"
            :size="12"
            color="#ffd21e"
            void-icon="star"
            void-color="#eee"
            readonly
            allow-half
          />
        </div>
      </XhCard>
    </div>

    <!-- 收入趋势图 -->
    <div class="chart-section">
      <XhCard :padding="true" :margin="false" class="chart-card">
        <div class="chart-header">
          <span class="chart-title">收入趋势</span>
          <span class="chart-subtitle">
            {{ currentRange === 'week' ? '近7天' : currentRange === 'month' ? '近4周' : '近7月' }}
          </span>
        </div>
        <v-chart
          class="bar-chart"
          :option="barOption"
          autoresize
        />
      </XhCard>
    </div>

    <!-- 服务类型分布 -->
    <div class="service-section">
      <XhCard :padding="true" :margin="false" class="service-card">
        <div class="section-title">服务类型占比</div>

        <!-- 左侧饼图 + 右侧图例 -->
        <div class="service-layout">
          <div class="pie-wrap">
            <v-chart
              class="pie-chart"
              :option="pieOption"
              autoresize
            />
          </div>
          <div class="service-legend">
            <div
              v-for="(item, i) in currentData.services"
              :key="i"
              class="legend-row"
            >
              <div class="legend-dot" :style="{ background: ['#ff6b81','#ff8e9e','#ffa8b4','#ffc0cb'][i] }"></div>
              <div class="legend-name">{{ item.name }}</div>
              <div class="legend-value">{{ item.percent }}%</div>
            </div>
          </div>
        </div>

        <div class="service-total">
          共 {{ currentData.orders }} 单 · 收入 ¥{{ formatAmount(currentData.income) }}
        </div>
      </XhCard>
    </div>

    <!-- 近期服务记录 -->
    <div class="records-section">
      <div class="section-header">
        <span class="section-title">近期服务记录</span>
        <span class="view-all" @click="showToast('历史记录页面开发中')">
          查看全部 <van-icon name="arrow" size="13" />
        </span>
      </div>

      <div class="records-list">
        <div
          v-for="record in displayRecords"
          :key="record.id"
          class="record-item"
          @click="showToast(`${record.service} - ${record.customer}`)"
        >
          <div class="record-date">{{ record.date }}</div>
          <div class="record-info">
            <div class="record-service">{{ record.service }}</div>
            <div class="record-customer">{{ record.customer }}</div>
          </div>
          <div class="record-amount">+¥{{ record.amount }}</div>
        </div>

        <div v-if="listLoading" class="list-loading">
          <van-loading size="16px" color="#ff6b81" />加载中...
        </div>

        <div v-if="listFinished && displayRecords.length > 0" class="list-finished">
          已加载全部 {{ displayRecords.length }} 条记录
        </div>

        <div v-if="!listLoading && !listFinished" class="load-more" @click="loadRecords(false)">
          加载更多
        </div>
      </div>
    </div>

    <!-- 底部占位 -->
    <div style="height: 80px" />

    <!-- 时间筛选弹出层 -->
    <van-popup v-model:show="showRangeMenu" round position="bottom" style="max-height: 40vh">
      <div class="range-popup">
        <div class="popup-title">选择时间范围</div>
        <div class="range-options">
          <div
            v-for="opt in rangeOptions"
            :key="opt.value"
            class="range-option"
            :class="{ active: currentRange === opt.value }"
            @click="handleRangeSwitch(opt.value)"
          >
            {{ opt.label }}
            <van-icon v-if="currentRange === opt.value" name="success" size="16" color="#ff6b81" />
          </div>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.stats-page {
  min-height: 100vh;
  background: var(--xh-bg);
  overflow-x: hidden;
  width: 100%;
}

/* 顶部导航 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 44px;
  padding: 0 16px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left,
.header-right { min-width: 60px; display: flex; align-items: center; }
.header-right { justify-content: flex-end; }

.header-title {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  text-align: center;
}

.range-selector {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: var(--xh-primary);
  font-weight: 600;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 14px;
  transition: background 0.2s;
}

.range-selector:active { background: #fff0f2; }

/* 核心数据卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 12px 16px;
}

:deep(.stat-card) {
  border-radius: 14px !important;
  padding: 14px 8px !important;
  margin: 0 !important;
  box-shadow: 0 2px 10px rgba(255,107,129,0.08) !important;
  text-align: center;
}

.stat-value {
  font-size: 22px;
  font-weight: 800;
  color: var(--xh-primary);
  line-height: 1.2;
  margin-bottom: 2px;
  white-space: nowrap;
}

.yen { font-size: 13px; font-weight: 600; }

.unit {
  font-size: 12px;
  font-weight: 500;
  color: #999;
  margin-left: 2px;
}

.stat-label { font-size: 11px; color: #999; margin-bottom: 4px; }

.rating-stars { display: flex; justify-content: center; }

/* 收入趋势图 */
.chart-section { padding: 0 16px 12px; }

:deep(.chart-card) {
  border-radius: 14px !important;
  padding: 14px !important;
  margin: 0 !important;
}

.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.chart-title { font-size: 15px; font-weight: 700; color: #333; }
.chart-subtitle { font-size: 12px; color: #bbb; }

.bar-chart {
  width: 100%;
  height: 180px;
}

/* 服务类型分布 */
.service-section { padding: 0 16px 12px; }

:deep(.service-card) {
  border-radius: 14px !important;
  padding: 14px !important;
  margin: 0 !important;
}

.section-title { font-size: 15px; font-weight: 700; color: #333; margin-bottom: 12px; }

.service-layout {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.pie-wrap { width: 120px; height: 120px; flex-shrink: 0; }

.pie-chart { width: 120px; height: 120px; }

.service-legend {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.legend-row {
  display: flex;
  align-items: center;
  gap: 7px;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-name { flex: 1; font-size: 13px; color: #666; }

.legend-value {
  font-size: 13px;
  font-weight: 700;
  color: var(--xh-primary);
  min-width: 38px;
  text-align: right;
}

.service-total {
  font-size: 12px;
  color: #bbb;
  text-align: center;
  padding-top: 10px;
  border-top: 1px solid #f5f5f5;
}

/* 近期服务记录 */
.records-section { padding: 0 16px; }

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.view-all {
  font-size: 13px;
  color: #bbb;
  display: flex;
  align-items: center;
  gap: 2px;
  cursor: pointer;
}

.records-list {
  background: #fff;
  border-radius: 14px;
  overflow: hidden;
}

.record-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 14px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
}

.record-item:last-child { border-bottom: none; }

.record-date { font-size: 13px; color: #999; min-width: 36px; flex-shrink: 0; }

.record-info { flex: 1; min-width: 0; }

.record-service { font-size: 14px; font-weight: 600; color: #333; margin-bottom: 2px; }

.record-customer { font-size: 12px; color: #999; }

.record-amount {
  font-size: 15px;
  font-weight: 700;
  color: var(--xh-primary);
  flex-shrink: 0;
}

.list-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  padding: 14px;
  font-size: 13px;
  color: #999;
}

.list-finished {
  text-align: center;
  font-size: 12px;
  color: #ccc;
  padding: 12px;
}

.load-more {
  text-align: center;
  font-size: 13px;
  color: var(--xh-primary);
  padding: 13px;
  cursor: pointer;
  border-top: 1px solid #f5f5f5;
}

.load-more:active { background: #fff5f7; }

/* 时间筛选弹窗 */
.range-popup { padding: 20px 16px; }

.popup-title {
  font-size: 16px;
  font-weight: 700;
  color: #333;
  margin-bottom: 16px;
  text-align: center;
}

.range-options { display: flex; flex-direction: column; gap: 2px; }

.range-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-radius: 10px;
  font-size: 15px;
  color: #333;
  cursor: pointer;
  transition: background 0.15s;
}

.range-option:active { background: #f9f9f9; }

.range-option.active {
  color: var(--xh-primary);
  font-weight: 600;
  background: rgba(255,107,129,0.06);
}
</style>
