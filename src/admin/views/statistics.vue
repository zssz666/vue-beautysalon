<template>
  <div class="statistics-page">

    <!-- 页面标题 -->
    <div class="page-header">
      <div>
        <h2 class="page-title">数据统计</h2>
        <span class="page-sub">数据更新至：{{ updateTime }}</span>
      </div>
      <el-button type="primary" :icon="Download" @click="handleExport">导出报表</el-button>
    </div>

    <!-- 时间筛选栏 -->
    <div class="filter-bar">
      <el-radio-group v-model="timeRange" size="large" @change="handleTimeChange">
        <el-radio-button value="today">今日</el-radio-button>
        <el-radio-button value="week">近7天</el-radio-button>
        <el-radio-button value="month">本月</el-radio-button>
        <el-radio-button value="year">本年</el-radio-button>
      </el-radio-group>
      <el-date-picker
        v-model="customDateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
        style="width: 260px; margin-left: 16px;"
        @change="handleCustomDate"
      />
      <div class="filter-spacer" />
      <el-select
        v-model="filterBeautician"
        placeholder="全部美容师"
        clearable
        style="width: 140px;"
        @change="handleFilter"
      >
        <el-option label="全部美容师" value="" />
        <el-option v-for="b in beauticians" :key="b.id" :label="b.name" :value="b.id" />
      </el-select>
    </div>

    <!-- 核心指标卡片 -->
    <el-row :gutter="20" class="metric-row">
      <el-col :xs="24" :sm="12" :md="6" v-for="(item, idx) in coreMetrics" :key="idx">
        <div class="metric-card">
          <div class="metric-left">
            <div class="metric-title">{{ item.title }}</div>
            <div class="metric-value">{{ item.value }}</div>
            <div class="metric-trend">
              <span class="trend-tag" :class="item.trend > 0 ? 'up' : 'down'">
                <el-icon :size="12"><Top v-if="item.trend > 0" /><Bottom v-else /></el-icon>
                {{ Math.abs(item.trend) }}%
              </span>
              <span class="trend-text">环比{{ compareText }}</span>
            </div>
          </div>
          <div class="metric-icon" :style="{ background: item.bgColor }">
            <el-icon :size="26" color="white"><component :is="item.icon" /></el-icon>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <!-- 收入趋势图 -->
      <el-col :xs="24" :md="16">
        <div class="chart-card">
          <div class="chart-header">
            <span class="chart-title">收入趋势</span>
            <el-radio-group v-model="chartType" size="small">
              <el-radio-button value="day">按日</el-radio-button>
              <el-radio-button value="week">按周</el-radio-button>
            </el-radio-group>
          </div>
          <div ref="trendChartRef" class="chart-container"></div>
        </div>
      </el-col>

      <!-- 服务类型占比 -->
      <el-col :xs="24" :md="8">
        <div class="chart-card">
          <div class="chart-header">
            <span class="chart-title">服务类型占比</span>
          </div>
          <div ref="pieChartRef" class="chart-container"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 美容师业绩排行 -->
    <div class="rank-card">
      <div class="rank-header">
        <span class="rank-title">美容师业绩排行</span>
        <el-radio-group v-model="rankType" size="small">
          <el-radio-button value="amount">按金额</el-radio-button>
          <el-radio-button value="count">按单量</el-radio-button>
        </el-radio-group>
      </div>

      <el-table :data="beauticianRank" style="width: 100%" class="rank-table">
        <el-table-column type="index" label="排名" width="80" align="center">
          <template #default="{ $index }">
            <div v-if="$index < 3" class="rank-badge" :class="['gold', 'silver', 'bronze'][$index]">
              {{ $index + 1 }}
            </div>
            <span v-else class="rank-num">{{ $index + 1 }}</span>
          </template>
        </el-table-column>

        <el-table-column label="美容师" min-width="160">
          <template #default="{ row }">
            <div class="rank-beautician">
              <el-avatar :size="40" :src="row.avatar" />
              <span class="rank-name">{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="业绩金额" min-width="220">
          <template #default="{ row }">
            <div class="rank-amount">
              <span class="amount-val">¥{{ row.amount.toLocaleString() }}</span>
              <el-progress
                :percentage="row.percentage"
                :color="getRankColor(row.percentage)"
                :stroke-width="8"
                :show-text="false"
                style="flex: 1;"
              />
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="orderCount" label="服务单量" width="120" align="center">
          <template #default="{ row }">
            <span class="rank-count">{{ row.orderCount }} 单</span>
          </template>
        </el-table-column>

        <el-table-column label="客单价" width="120" align="center">
          <template #default="{ row }">
            <span class="rank-avg">¥{{ row.avgPrice }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 导出进度提示（占位） -->
    <el-dialog v-model="exportDialogVisible" title="导出报表" width="400px">
      <div class="export-content">
        <el-progress :percentage="exportProgress" :stroke-width="10" color="#ff6b81" />
        <p class="export-tip">正在生成 Excel 报表，请稍候...</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import * as echarts from 'echarts'
import {
  Download, Money, Calendar, User, Wallet, Top, Bottom
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

// ============ 常量 ============
const today = '2026-03-24'

const beauticians = [
  { id: 1, name: '李雅琪', avatar: 'https://i.pravatar.cc/150?img=1' },
  { id: 2, name: '王思琪', avatar: 'https://i.pravatar.cc/150?img=2' },
  { id: 3, name: '张美玲', avatar: 'https://i.pravatar.cc/150?img=3' },
  { id: 4, name: '陈丽娜', avatar: 'https://i.pravatar.cc/150?img=4' },
  { id: 5, name: '吴欣怡', avatar: 'https://i.pravatar.cc/150?img=6' },
]

// ============ 状态 ============
const updateTime = ref('2026-03-24 10:00')
const timeRange = ref('week')
const customDateRange = ref<string[]>([])
const filterBeautician = ref('')
const chartType = ref('day')
const rankType = ref('amount')
const exportDialogVisible = ref(false)
const exportProgress = ref(0)

// ============ 图表 refs ============
const trendChartRef = ref<HTMLElement>()
const pieChartRef = ref<HTMLElement>()
let trendChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null

// ============ Mock 数据 ============
const weekDates = ['3-18', '3-19', '3-20', '3-21', '3-22', '3-23', '3-24']
const weekIncome = [3200, 2800, 4500, 4200, 3100, 3800, 2560]
const weekOrders = [12, 10, 15, 14, 11, 13, 9]

const serviceData = [
  { name: '深层清洁护理', value: 35, color: '#ff6b81' },
  { name: '肩颈舒压SPA', value: 25, color: '#409eff' },
  { name: '玻尿酸补水', value: 20, color: '#67c23a' },
  { name: '日式美睫', value: 12, color: '#e6a23c' },
  { name: '其他', value: 8, color: '#909399' },
]

const mockRank = [
  { id: 1, name: '吴欣怡', avatar: 'https://i.pravatar.cc/150?img=6', amount: 15800, orderCount: 42, avgPrice: 376 },
  { id: 2, name: '李雅琪', avatar: 'https://i.pravatar.cc/150?img=1', amount: 12500, orderCount: 38, avgPrice: 329 },
  { id: 3, name: '张美玲', avatar: 'https://i.pravatar.cc/150?img=3', amount: 9800, orderCount: 30, avgPrice: 327 },
  { id: 4, name: '王思琪', avatar: 'https://i.pravatar.cc/150?img=2', amount: 7200, orderCount: 22, avgPrice: 327 },
  { id: 5, name: '陈丽娜', avatar: 'https://i.pravatar.cc/150?img=4', amount: 5600, orderCount: 18, avgPrice: 311 },
]

// ============ 计算指标 ============
const todayMetrics = {
  income: 25680,
  orders: 86,
  customers: 92,
  avgPrice: 279,
}

const coreMetrics = computed(() => [
  {
    title: '营业收入',
    value: `¥${todayMetrics.income.toLocaleString()}`,
    trend: 12.5,
    icon: Money,
    bgColor: 'linear-gradient(135deg, #ff6b81, #ffb3c1)',
  },
  {
    title: '预约订单',
    value: `${todayMetrics.orders} 单`,
    trend: 8.3,
    icon: Calendar,
    bgColor: 'linear-gradient(135deg, #409eff, #79bbff)',
  },
  {
    title: '服务人次',
    value: `${todayMetrics.customers} 人`,
    trend: -2.1,
    icon: User,
    bgColor: 'linear-gradient(135deg, #67c23a, #8ed876)',
  },
  {
    title: '客单价',
    value: `¥${todayMetrics.avgPrice}`,
    trend: 5.7,
    icon: Wallet,
    bgColor: 'linear-gradient(135deg, #8e44ad, #c39bd3)',
  },
])

const compareText = computed(() => {
  if (timeRange.value === 'today') return '昨日'
  if (timeRange.value === 'week') return '上期'
  if (timeRange.value === 'month') return '上月'
  return '上年'
})

// ============ 美容师排行 ============
const beauticianRank = computed(() => {
  const list = [...mockRank]
  if (filterBeautician.value) {
    const fid = Number(filterBeautician.value)
    const target = list.find(b => b.id === fid)
    if (target) {
      const others = list.filter(b => b.id !== fid)
      const total = todayMetrics.income
      return [{ ...target, percentage: Math.round((target.amount / total) * 100) }, ...others.map(b => ({ ...b, percentage: Math.round((b.amount / total) * 100) }))]
    }
  }
  const max = list[0]?.amount || 1
  return list.map(b => ({ ...b, percentage: Math.round((b.amount / max) * 100) }))
    .sort((a, b) => rankType.value === 'amount' ? b.amount - a.amount : b.orderCount - a.orderCount)
})

const getRankColor = (pct: number) => {
  if (pct >= 70) return '#ff6b81'
  if (pct >= 40) return '#409eff'
  return '#67c23a'
}

// ============ 图表初始化 ============
const initTrendChart = () => {
  if (!trendChartRef.value) return
  if (trendChart) { trendChart.dispose(); trendChart = null }

  trendChart = echarts.init(trendChartRef.value)
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
      backgroundColor: 'rgba(255,255,255,0.98)',
      borderColor: '#f0f0f0',
      borderWidth: 1,
      textStyle: { color: '#303133', fontSize: 13 },
      formatter: (params: any) => {
        const date = params[0]?.name || ''
        const income = params.find((p: any) => p.seriesName === '收入')
        const orders = params.find((p: any) => p.seriesName === '订单')
        return `<div style="padding:4px 2px">
          <div style="font-weight:600;margin-bottom:6px">${date}</div>
          ${income ? `<div style="color:#ff6b81">收入：¥${(income.value as number).toLocaleString()}</div>` : ''}
          ${orders ? `<div style="color:#409eff">订单：${orders.value} 单</div>` : ''}
        </div>`
      },
    },
    grid: { left: '3%', right: '4%', bottom: '8%', top: '8%', containLabel: true },
    xAxis: {
      type: 'category',
      data: weekDates,
      axisLine: { lineStyle: { color: '#ebeef5' } },
      axisLabel: { color: '#909399', fontSize: 12 },
      axisTick: { show: false },
    },
    yAxis: [
      {
        type: 'value',
        name: '收入(元)',
        nameTextStyle: { color: '#909399', fontSize: 12 },
        axisLabel: { formatter: '¥{value}', color: '#909399', fontSize: 12 },
        splitLine: { lineStyle: { color: '#f5f5f5' } },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      {
        type: 'value',
        name: '订单数',
        nameTextStyle: { color: '#909399', fontSize: 12 },
        axisLabel: { formatter: '{value}', color: '#909399', fontSize: 12 },
        splitLine: { show: false },
        axisLine: { show: false },
        axisTick: { show: false },
        minInterval: 1,
      },
    ],
    series: [
      {
        name: '收入',
        type: 'bar',
        barWidth: '40%',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#ff6b81' },
            { offset: 1, color: '#ffb3c1' },
          ]),
          borderRadius: [4, 4, 0, 0],
        },
        data: weekIncome,
      },
      {
        name: '订单',
        type: 'line',
        yAxisIndex: 1,
        smooth: 0.4,
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { color: '#409eff', width: 3 },
        itemStyle: { color: '#409eff', borderWidth: 2, borderColor: '#fff' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64,158,255,0.15)' },
            { offset: 1, color: 'rgba(64,158,255,0)' },
          ]),
        },
        data: weekOrders,
      },
    ],
  }
  trendChart.setOption(option)
}

const initPieChart = () => {
  if (!pieChartRef.value) return
  if (pieChart) { pieChart.dispose(); pieChart = null }

  pieChart = echarts.init(pieChartRef.value)
  const total = todayMetrics.income
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255,255,255,0.98)',
      borderColor: '#f0f0f0',
      textStyle: { color: '#303133' },
      formatter: (params: any) =>
        `${params.name}<br/>占比：${params.value}%<br/>¥${Math.round(total * params.value / 100).toLocaleString()}`,
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: { color: '#606266', fontSize: 12 },
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 12,
    },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['35%', '50%'],
        avoidLabelOverlap: false,
        label: { show: false },
        labelLine: { show: false },
        data: serviceData.map(s => ({
          name: s.name,
          value: s.value,
          itemStyle: { color: s.color },
        })),
      },
    ],
    graphic: [
      {
        type: 'group',
        left: '20%',
        top: 'middle',
        children: [
          {
            type: 'text',
            style: {
              text: '¥',
              x: -8,
              y: -22,
              fill: '#909399',
              font: '14px Arial',
            },
          },
          {
            type: 'text',
            style: {
              text: (total / 1000).toFixed(1) + 'k',
              x: 0,
              y: 0,
              fill: '#303133',
              font: 'bold 22px DIN Alternate, Arial',
            },
          },
        ],
      },
    ],
  }
  pieChart.setOption(option)
}

const handleResize = () => {
  trendChart?.resize()
  pieChart?.resize()
}

// ============ 操作 ============
const handleTimeChange = () => {
  customDateRange.value = []
  handleFilter()
  nextTick(() => { initTrendChart() })
}

const handleCustomDate = (val: string[] | null) => {
  if (val) {
    timeRange.value = ''
    handleFilter()
    nextTick(() => { initTrendChart() })
  }
}

const handleFilter = () => {
  // 根据筛选重新计算数据
}

const handleExport = async () => {
  exportDialogVisible.value = true
  exportProgress.value = 0
  const interval = setInterval(() => {
    exportProgress.value += Math.random() * 20
    if (exportProgress.value >= 100) {
      exportProgress.value = 100
      clearInterval(interval)
      setTimeout(() => {
        exportDialogVisible.value = false
        exportProgress.value = 0
        ElMessage.success('报表已生成，点击下载')
      }, 300)
    }
  }, 200)
}

// ============ 生命周期 ============
onMounted(() => {
  nextTick(() => {
    initTrendChart()
    initPieChart()
    window.addEventListener('resize', handleResize)
  })
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  pieChart?.dispose()
})

watch(chartType, () => {
  nextTick(() => { initTrendChart() })
})

watch(rankType, () => {
  nextTick(() => { initTrendChart() })
})
</script>

<style scoped>
/* ============ 页面整体 ============ */
.statistics-page {
  padding: 24px 32px 40px;
  max-width: 1440px;
  margin: 0 auto;
  background: #f5f7fa;
  min-height: 100vh;
}

/* ============ 页面标题 ============ */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.page-title {
  font-size: 18px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 2px;
}

.page-sub {
  font-size: 13px;
  color: #909399;
  display: block;
}

/* ============ 筛选栏 ============ */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 20px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  margin-bottom: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.filter-spacer { flex: 1; }

/* ============ 指标卡片 ============ */
.metric-row {
  margin-bottom: 20px;
}

.metric-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 20px;
  background: #fff;
  border-radius: 10px;
  border: 1px solid #ebeef5;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  margin-bottom: 0;
  transition: transform 0.2s, box-shadow 0.2s;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.metric-left { flex: 1; }

.metric-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.metric-value {
  font-size: 26px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 8px;
  font-family: 'DIN Alternate', Arial, sans-serif;
}

.metric-trend {
  display: flex;
  align-items: center;
  gap: 6px;
}

.trend-tag {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
}

.trend-tag.up { background: #e1f3d8; color: #67c23a; }
.trend-tag.down { background: #fde2e2; color: #f56c6c; }

.trend-text {
  font-size: 12px;
  color: #909399;
}

.metric-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* ============ 图表区域 ============ */
.chart-row {
  margin-bottom: 20px;
}

.chart-card {
  background: #fff;
  border-radius: 10px;
  border: 1px solid #ebeef5;
  padding: 16px 20px 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  height: 100%;
}

.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.chart-title {
  font-size: 15px;
  font-weight: 700;
  color: #303133;
}

.chart-container {
  width: 100%;
  height: 300px;
}

/* ============ 美容师排行 ============ */
.rank-card {
  background: #fff;
  border-radius: 10px;
  border: 1px solid #ebeef5;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.rank-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.rank-title {
  font-size: 15px;
  font-weight: 700;
  color: #303133;
}

.rank-table {
  padding: 0;
}

:deep(.rank-table .el-table__header th) {
  background: #fafafa !important;
  color: #606266;
  font-weight: 600;
  font-size: 13px;
  padding: 12px 0;
  border: none !important;
}

:deep(.rank-table .el-table__body td) {
  padding: 14px 0 !important;
  border: none !important;
}

:deep(.rank-table .el-table__row) {
  border: none !important;
}

:deep(.rank-table .el-table__row:hover td) {
  background: #fdf6f7 !important;
}

.rank-badge {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 700;
  font-size: 13px;
  margin: 0 auto;
}

.rank-badge.gold { background: linear-gradient(135deg, #FFD700, #FFA500); }
.rank-badge.silver { background: linear-gradient(135deg, #C0C0C0, #9ca3af); }
.rank-badge.bronze { background: linear-gradient(135deg, #CD7F32, #b45309); }

.rank-num {
  color: #909399;
  font-size: 13px;
}

.rank-beautician {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rank-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.rank-amount {
  display: flex;
  align-items: center;
  gap: 12px;
}

.amount-val {
  font-size: 14px;
  font-weight: 700;
  color: #ff6b81;
  min-width: 80px;
  font-family: 'DIN Alternate', Arial, sans-serif;
}

.rank-count {
  font-size: 13px;
  color: #606266;
  font-weight: 500;
}

.rank-avg {
  font-size: 13px;
  color: #909399;
}

/* ============ 导出弹窗 ============ */
.export-content {
  padding: 20px 0 10px;
  text-align: center;
}

.export-tip {
  font-size: 13px;
  color: #909399;
  margin-top: 12px;
}

/* ============ 响应式 ============ */
@media (max-width: 1024px) {
  .statistics-page { padding: 16px; }
  .filter-bar { flex-wrap: wrap; }
  .chart-container { height: 240px; }
  .metric-row .el-col { margin-bottom: 12px; }
}
</style>
