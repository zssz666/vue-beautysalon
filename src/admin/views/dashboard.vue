<template>
  <div class="dashboard-page">
    <!-- 欢迎语 -->
    <div class="welcome-bar">
      <div class="welcome-left">
        <h1 class="welcome-title">早上好，管理员</h1>
        <p class="welcome-date">{{ currentDate }}</p>
      </div>
      <div class="welcome-right">
        <el-tag type="danger" effect="dark" size="large" round>
          <el-icon><Bell /></el-icon>
          {{ stats.pendingOrders }} 条待处理申请
        </el-tag>
      </div>
    </div>

    <!-- 统计卡片 2x2 -->
    <el-row :gutter="24" class="stat-row">
      <el-col :xs="24" :sm="12" :md="12" :lg="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #ff6b81, #ff8a9b);">
              <el-icon :size="28" color="white"><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">今日收入</div>
              <div class="stat-value income">¥{{ stats.todayIncome.toLocaleString() }}</div>
              <div class="stat-trend up">
                <el-icon><TrendCharts /></el-icon>
                较昨日 +12.5%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="12" :lg="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #409EFF, #79bbff);">
              <el-icon :size="28" color="white"><Calendar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">今日预约</div>
              <div class="stat-value orders">{{ stats.todayOrders }}</div>
              <div class="stat-trend down">
                <el-icon><TrendCharts /></el-icon>
                较昨日 -5.2%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="12" :lg="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #E6A23C, #f0b15a);">
              <el-icon :size="28" color="white"><Bell /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">待处理申请</div>
              <div class="stat-value pending">{{ stats.pendingOrders }}</div>
              <div class="stat-trend neutral">
                <el-icon><More /></el-icon>
                请及时处理
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :sm="12" :md="12" :lg="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: linear-gradient(135deg, #67C23A, #8ed876);">
              <el-icon :size="28" color="white"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">会员总数</div>
              <div class="stat-value members">{{ stats.memberCount }}</div>
              <div class="stat-trend up">
                <el-icon><TrendCharts /></el-icon>
                较上月 +8.1%
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表 + 快捷操作 -->
    <el-row :gutter="24" class="chart-section">
      <!-- 收入趋势图 -->
      <el-col :xs="24" :lg="16">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header-inner">
              <span class="card-title">近7天收入趋势</span>
              <el-radio-group v-model="chartRange" size="small">
                <el-radio-button value="week">近7天</el-radio-button>
                <el-radio-button value="month">近30天</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div class="chart-wrap">
            <div ref="chartRef" class="echarts" :style="{ height: '350px' }"></div>
          </div>
        </el-card>
      </el-col>

      <!-- 快捷操作 / 待办 -->
      <el-col :xs="24" :lg="8">
        <!-- 待审核预约 -->
        <el-card shadow="hover" class="todo-card">
          <template #header>
            <div class="card-header-inner">
              <span class="card-title">待审核预约</span>
              <el-badge :value="pendingList.length" type="warning" />
            </div>
          </template>
          <div class="todo-list">
            <div v-for="item in pendingList" :key="item.id" class="todo-item">
              <div class="todo-info">
                <div class="todo-name">{{ item.customer }}</div>
                <div class="todo-service">{{ item.service }} · {{ item.time }}</div>
              </div>
              <div class="todo-actions">
                <el-button type="primary" size="small" plain @click="handleApprove(item)">通过</el-button>
                <el-button type="danger" size="small" plain @click="handleReject(item)">拒绝</el-button>
              </div>
            </div>
            <el-empty v-if="pendingList.length === 0" description="暂无待审核" :image-size="60" />
          </div>
        </el-card>

        <!-- 系统通知 -->
        <el-card shadow="hover" class="notice-card">
          <template #header>
            <div class="card-header-inner">
              <span class="card-title">系统通知</span>
              <el-tag type="info" size="small">3 条新消息</el-tag>
            </div>
          </template>
          <div class="notice-list">
            <div class="notice-item">
              <div class="notice-dot danger"></div>
              <div class="notice-text">美容师「李美容师」提交了请假申请</div>
            </div>
            <div class="notice-item">
              <div class="notice-dot warning"></div>
              <div class="notice-text">本月会员积分即将到期：12 位会员</div>
            </div>
            <div class="notice-item">
              <div class="notice-dot info"></div>
              <div class="notice-text">系统将于本周日凌晨 02:00 进行维护</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近预约表格 -->
    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header-inner">
          <span class="card-title">最近预约</span>
          <el-button type="primary" size="small" text @click="$router.push('/admin/appointments')">
            查看全部 <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </el-button>
        </div>
      </template>
      <el-table :data="recentOrders" stripe style="width: 100%" :row-class-name="tableRowClassName">
        <el-table-column prop="customer" label="顾客姓名" min-width="120" />
        <el-table-column prop="service" label="服务项目" min-width="140" />
        <el-table-column prop="beautician" label="美容师" min-width="120" />
        <el-table-column prop="time" label="预约时间" min-width="160" />
        <el-table-column prop="status" label="状态" width="120" align="center">
          <template #default="{ row }">
            <span class="status-pill" :class="row.status">
              {{ getStatusText(row.status) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center">
          <template #default="{ row }">
            <el-button type="primary" size="small" plain @click="handleDetail(row)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch } from 'vue'
import { Calendar, Money, Bell, User, ArrowRight, TrendCharts, More } from '@element-plus/icons-vue'
import * as echarts from 'echarts/core'
import { LineChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { ElMessage, ElMessageBox } from 'element-plus'

echarts.use([GridComponent, TooltipComponent, LegendComponent, LineChart, CanvasRenderer])

const chartRange = ref<'week' | 'month'>('week')
const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

const currentDate = new Date().toLocaleDateString('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'long',
})

const stats = reactive({
  todayOrders: 12,
  todayIncome: 2580,
  pendingOrders: 3,
  memberCount: 156,
})

const pendingList = ref([
  { id: 1, customer: '张女士', service: '深层清洁', time: '10:00' },
  { id: 2, customer: '王女士', service: '肩颈SPA', time: '14:00' },
  { id: 3, customer: '李女士', service: '玻尿酸补水', time: '16:30' },
])

const recentOrders = [
  { customer: '张女士', service: '深层清洁', beautician: '李美容师', time: '2026-03-24 10:00', status: 'pending' },
  { customer: '王女士', service: '肩颈SPA', beautician: '王美容师', time: '2026-03-24 14:00', status: 'pending' },
  { customer: '李女士', service: '玻尿酸补水', beautician: '李美容师', time: '2026-03-24 16:30', status: 'pending' },
  { customer: '赵女士', service: '深层清洁', beautician: '张美容师', time: '2026-03-23 10:00', status: 'completed' },
  { customer: '陈女士', service: '日式美甲', beautician: '王美容师', time: '2026-03-23 15:00', status: 'completed' },
  { customer: '孙女士', service: '面部护理', beautician: '李美容师', time: '2026-03-22 11:00', status: 'completed' },
  { customer: '周女士', service: '光子嫩肤', beautician: '张美容师', time: '2026-03-22 15:00', status: 'cancelled' },
]

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    completed: '已完成',
    pending: '待服务',
    cancelled: '已取消',
  }
  return map[status] || status
}

const tableRowClassName = ({ rowIndex }: { rowIndex: number }) => {
  return rowIndex % 2 === 0 ? 'even-row' : 'odd-row'
}

const buildChartOption = () => {
  const weekData = [2100, 1850, 2400, 2280, 2650, 2580, 2750]
  const monthData = [1200, 1500, 1800, 1700, 2100, 2300, 2400, 2200, 2500, 2650, 2800, 2750, 2580, 2900, 3100, 2950, 3200, 3100, 3350, 3400, 3200, 3550, 3700, 3580, 3800, 3950, 4100, 4200, 4050, 4250]

  const data = chartRange.value === 'week' ? weekData : monthData
  const xLabels = chartRange.value === 'week'
    ? ['03-18', '03-19', '03-20', '03-21', '03-22', '03-23', '03-24']
    : Array.from({ length: 30 }, (_, i) => `${i + 1}`)

  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#fff',
      borderColor: '#eee',
      borderWidth: 1,
      borderRadius: 8,
      padding: [10, 16],
      textStyle: { color: '#303133', fontSize: 13 },
      formatter: (params: any) => {
        const p = params[0]
        return `<span style="color:#909399;font-size:12px">${p.axisValue}</span><br/><span style="color:#ff6b81;font-weight:700;font-size:16px">¥${p.value.toLocaleString()}</span>`
      },
    },
    grid: { top: 10, right: 20, bottom: 0, left: 10, containLabel: true },
    xAxis: {
      type: 'category',
      data: xLabels,
      axisLine: { lineStyle: { color: '#eee' } },
      axisTick: { show: false },
      axisLabel: {
        color: '#909399',
        fontSize: 12,
        interval: chartRange.value === 'week' ? 0 : 4,
      },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: '#f5f5f5', type: 'dashed' } },
      axisLabel: { color: '#909399', fontSize: 12 },
    },
    series: [{
      type: 'line',
      data,
      smooth: 0.5,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { color: '#ff6b81', width: 3 },
      itemStyle: { color: '#ff6b81', borderColor: '#fff', borderWidth: 2 },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(255,107,129,0.25)' },
          { offset: 1, color: 'rgba(255,107,129,0.02)' },
        ]),
      },
    }],
  }
}

const initChart = () => {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption(buildChartOption())
}

const handleApprove = (item: any) => {
  ElMessage.success(`已通过「${item.customer}」的预约`)
  pendingList.value = pendingList.value.filter(i => i.id !== item.id)
}

const handleReject = async (item: any) => {
  await ElMessageBox.confirm(`确定拒绝「${item.customer}」的预约吗？`, '提示', { type: 'warning' })
  ElMessage.success('已拒绝该预约')
  pendingList.value = pendingList.value.filter(i => i.id !== item.id)
}

const handleDetail = (row: any) => {
  ElMessageBox.alert(`顾客：${row.customer}\n服务：${row.service}\n美容师：${row.beautician}\n时间：${row.time}`, '预约详情')
}

watch(chartRange, () => {
  chartInstance?.setOption(buildChartOption())
})

onMounted(() => {
  initChart()
  window.addEventListener('resize', () => chartInstance?.resize())
})

onUnmounted(() => {
  chartInstance?.dispose()
  window.removeEventListener('resize', () => chartInstance?.resize())
})
</script>

<style scoped>
.dashboard-page {
  padding: 28px 32px 40px;
  max-width: 1440px;
  margin: 0 auto;
  background: #f0f2f5;
  min-height: 100vh;
}

/* 欢迎语 */
.welcome-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}

.welcome-title {
  font-size: 26px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 6px;
  letter-spacing: 0.5px;
}

.welcome-date {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

/* 统计卡片 */
.stat-row {
  margin-bottom: 24px;
}

.stat-card {
  border: none;
  border-radius: 12px;
  margin-bottom: 0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.1) !important;
}

:deep(.el-card__body) {
  padding: 24px 20px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 18px;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-info {
  flex: 1;
  min-width: 0;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 6px;
  font-weight: 500;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.1;
  margin-bottom: 6px;
  font-family: 'DIN Alternate', 'Helvetica Neue', Arial, sans-serif;
  letter-spacing: -0.5px;
}

.stat-value.income { color: #ff6b81; }
.stat-value.orders { color: #409EFF; }
.stat-value.pending { color: #E6A23C; }
.stat-value.members { color: #67C23A; }

.stat-trend {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 13px;
  font-weight: 500;
}

.stat-trend.up { color: #67C23A; }
.stat-trend.down { color: #f56c6c; }
.stat-trend.neutral { color: #909399; }

/* 图表区域 */
.chart-section {
  margin-bottom: 24px;
}

.chart-card {
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
}

:deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.card-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.chart-wrap {
  width: 100%;
}

.echarts {
  width: 100%;
}

/* 待办卡片 */
.todo-card {
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
}

:deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.todo-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.todo-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #f9f9f9;
  border-radius: 8px;
  transition: background 0.2s;
}

.todo-item:hover {
  background: #f0f0f0;
}

.todo-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 2px;
}

.todo-service {
  font-size: 12px;
  color: #909399;
}

.todo-actions {
  display: flex;
  gap: 6px;
}

/* 通知卡片 */
.notice-card {
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

:deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.notice-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.notice-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.notice-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 5px;
  flex-shrink: 0;
}

.notice-dot.danger { background: #f56c6c; }
.notice-dot.warning { background: #E6A23C; }
.notice-dot.info { background: #409EFF; }

.notice-text {
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
}

/* 表格卡片 */
.table-card {
  border: none;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

:deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

:deep(.el-table th) {
  background: #f5f7fa !important;
  color: #606266;
  font-weight: 600;
  font-size: 13px;
  padding: 14px 0;
}

:deep(.el-table td) {
  padding: 16px 0 !important;
  font-size: 14px;
  color: #606266;
}

:deep(.el-table tr:hover > td) {
  background: #fdf6f7 !important;
}

:deep(.el-table .odd-row td) {
  background: #fff;
}

:deep(.el-table .even-row td) {
  background: #fafafa;
}

/* 状态标签 */
.status-pill {
  display: inline-block;
  padding: 3px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.status-pill.completed {
  background: rgba(103, 194, 58, 0.12);
  color: #67C23A;
}

.status-pill.pending {
  background: rgba(230, 162, 60, 0.12);
  color: #E6A23C;
}

.status-pill.cancelled {
  background: rgba(144, 147, 153, 0.12);
  color: #909399;
}

/* 响应式 */
@media (max-width: 768px) {
  .dashboard-page {
    padding: 16px;
  }

  .welcome-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .stat-value {
    font-size: 22px;
  }
}
</style>
