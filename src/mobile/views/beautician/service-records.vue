<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import XhCard from '@mobile/components/XhCard.vue'

const router = useRouter()

// ===== 顶部 Tab 筛选 =====
type FilterStatus = 'all' | 'completed' | 'cancelled'
const activeFilter = ref<FilterStatus>('all')
const filterTabs = [
  { name: 'all' as FilterStatus, title: '全部' },
  { name: 'completed' as FilterStatus, title: '已完成' },
  { name: 'cancelled' as FilterStatus, title: '已取消' },
]

// ===== Mock 数据 =====
interface RecordItem {
  id: string
  date: string
  weekday: string
  customer: string
  avatar: string
  service: string
  amount: number
  status: 'completed' | 'cancelled'
}

const allRecords: RecordItem[] = [
  { id: 'r1', date: '2026-03-24', weekday: '周一', customer: '张女士', avatar: '张', service: '深层清洁', amount: 299, status: 'completed' },
  { id: 'r2', date: '2026-03-23', weekday: '周日', customer: '李女士', avatar: '李', service: '肩颈SPA', amount: 399, status: 'completed' },
  { id: 'r3', date: '2026-03-23', weekday: '周日', customer: '王女士', avatar: '王', service: '深层清洁', amount: 299, status: 'completed' },
  { id: 'r4', date: '2026-03-22', weekday: '周六', customer: '赵女士', avatar: '赵', service: '日式美甲', amount: 199, status: 'cancelled' },
  { id: 'r5', date: '2026-03-21', weekday: '周五', customer: '陈女士', avatar: '陈', service: '玻尿酸补水', amount: 599, status: 'completed' },
  { id: 'r6', date: '2026-03-20', weekday: '周四', customer: '周女士', avatar: '周', service: '深层清洁', amount: 299, status: 'completed' },
  { id: 'r7', date: '2026-03-20', weekday: '周四', customer: '吴女士', avatar: '吴', service: '肩颈SPA', amount: 399, status: 'completed' },
  { id: 'r8', date: '2026-03-19', weekday: '周三', customer: '郑女士', avatar: '郑', service: '玻尿酸补水', amount: 599, status: 'completed' },
  { id: 'r9', date: '2026-03-18', weekday: '周二', customer: '钱女士', avatar: '钱', service: '深层清洁', amount: 299, status: 'completed' },
  { id: 'r10', date: '2026-03-17', weekday: '周一', customer: '孙女士', avatar: '孙', service: '日式美甲', amount: 199, status: 'cancelled' },
  { id: 'r11', date: '2026-03-16', weekday: '周日', customer: '李女士', avatar: '李', service: '全身按摩', amount: 499, status: 'completed' },
  { id: 'r12', date: '2026-03-15', weekday: '周六', customer: '王女士', avatar: '王', service: '眼部护理', amount: 249, status: 'completed' },
]

// ===== 统计 =====
const monthStats = computed(() => {
  const completed = allRecords.filter(r => r.status === 'completed')
  const income = completed.reduce((sum, r) => sum + r.amount, 0)
  return {
    count: completed.length,
    income,
  }
})

// ===== 筛选后列表 =====
const filteredRecords = computed(() => {
  if (activeFilter.value === 'all') return allRecords
  return allRecords.filter(r => r.status === activeFilter.value)
})

// ===== 状态映射 =====
const getStatusTag = (status: 'completed' | 'cancelled') => {
  const map = {
    completed: { type: 'success' as const, text: '已完成' },
    cancelled: { type: 'default' as const, text: '已取消' },
  }
  return map[status]
}

const formatDate = (dateStr: string) => {
  const parts = dateStr.split('-')
  return `${parseInt(parts[1])}/${parseInt(parts[2])}`
}

const formatAmount = (val: number) =>
  val.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })

onMounted(() => {})
</script>

<template>
  <div class="records-page">
    <!-- 顶部导航 -->
    <div class="page-header">
      <div class="header-left" @click="router.back()">
        <van-icon name="arrow-left" size="20" color="#333" />
      </div>
      <div class="header-title">服务记录</div>
      <div class="header-right"></div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-row">
      <XhCard :padding="true" :margin="false" class="stat-card">
        <div class="stat-value">{{ monthStats.count }}<span class="unit">单</span></div>
        <div class="stat-label">本月完成</div>
      </XhCard>
      <XhCard :padding="true" :margin="false" class="stat-card">
        <div class="stat-value">
          <span class="yen">¥</span>{{ formatAmount(monthStats.income) }}
        </div>
        <div class="stat-label">本月收入</div>
      </XhCard>
    </div>

    <!-- 筛选标签 -->
    <div class="filter-tabs">
      <div
        v-for="tab in filterTabs"
        :key="tab.name"
        class="filter-tab"
        :class="{ active: activeFilter === tab.name }"
        @click="activeFilter = tab.name"
      >
        {{ tab.title }}
      </div>
    </div>

    <!-- 记录列表 -->
    <div class="records-list">
      <transition-group name="list">
        <div
          v-for="record in filteredRecords"
          :key="record.id"
          class="record-item"
          :class="{ cancelled: record.status === 'cancelled' }"
        >
          <!-- 左侧日期 -->
          <div class="record-date-col">
            <div class="record-day">{{ formatDate(record.date) }}</div>
            <div class="record-weekday">{{ record.weekday }}</div>
          </div>

          <!-- 中间用户信息 -->
          <div class="record-center">
            <div class="customer-avatar">{{ record.avatar }}</div>
            <div class="customer-info">
              <div class="customer-name">{{ record.customer }}</div>
              <div class="customer-service">{{ record.service }}</div>
            </div>
          </div>

          <!-- 右侧金额+状态 -->
          <div class="record-right">
            <div class="record-amount">+¥{{ record.amount }}</div>
            <van-tag
              :type="getStatusTag(record.status).type"
              round
              size="small"
            >
              {{ getStatusTag(record.status).text }}
            </van-tag>
          </div>
        </div>
      </transition-group>

      <!-- 空状态 -->
      <div v-if="filteredRecords.length === 0" class="empty-state">
        <van-icon name="records" size="48" color="#ddd" />
        <div class="empty-text">暂无记录</div>
      </div>
    </div>

    <!-- 底部占位 -->
    <div style="height: 80px"></div>
  </div>
</template>

<style scoped>
.records-page {
  width: 100%;
  min-height: 100vh;
  background: var(--xh-bg);
  overflow-x: hidden;
  box-sizing: border-box;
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

.header-title {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  text-align: center;
}

/* 统计卡片 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding: 12px 16px;
}

:deep(.stat-card) {
  border-radius: 14px !important;
  padding: 14px !important;
  margin: 0 !important;
  text-align: center;
  box-shadow: 0 2px 10px rgba(255,107,129,0.08) !important;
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
.unit { font-size: 12px; font-weight: 500; color: #999; margin-left: 2px; }
.stat-label { font-size: 11px; color: #999; }

/* 筛选标签 */
.filter-tabs {
  display: flex;
  gap: 8px;
  padding: 0 16px 12px;
}

.filter-tab {
  flex: 1;
  text-align: center;
  padding: 8px 0;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  background: #fff;
  border: 1px solid #f0f0f0;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-tab:active {
  transform: scale(0.97);
}

.filter-tab.active {
  background: linear-gradient(135deg, #ff6b81, #ff8a9b);
  border-color: transparent;
  color: #fff;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(255,107,129,0.3);
}

/* 记录列表 */
.records-list {
  padding: 0 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.record-item {
  background: #fff;
  border-radius: 14px;
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  transition: all 0.2s;
}

.record-item:active {
  transform: scale(0.99);
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}

.record-item.cancelled {
  opacity: 0.65;
}

/* 左侧日期 */
.record-date-col {
  min-width: 40px;
  text-align: center;
}

.record-day {
  font-size: 14px;
  font-weight: 700;
  color: #333;
}

.record-weekday {
  font-size: 11px;
  color: #bbb;
  margin-top: 2px;
}

/* 中间用户信息 */
.record-center {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.customer-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff6b81, #ff8a9b);
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.customer-info {
  flex: 1;
  min-width: 0;
}

.customer-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-service {
  font-size: 12px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 右侧 */
.record-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  flex-shrink: 0;
}

.record-amount {
  font-size: 15px;
  font-weight: 700;
  color: var(--xh-primary);
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 0;
  gap: 12px;
}

.empty-text {
  font-size: 14px;
  color: #bbb;
}

/* 列表过渡动画 */
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}

.list-move {
  transition: transform 0.3s ease;
}
</style>
