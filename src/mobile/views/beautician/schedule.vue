<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import XhNavBar from '@mobile/components/XhNavBar.vue'
import XhCard from '@mobile/components/XhCard.vue'

const router = useRouter()

// ===== 类型定义 =====
type AppointmentStatus = 'completed' | 'pending' | 'cancelled'
type DayStatus = 'has_orders' | 'rest_day' | 'available'

interface DayAppointment {
  date: string       // '2026-03-25'
  count: number
  status: DayStatus
}

interface DayDetail {
  id: string
  time: string
  customer: string
  service: string
  status: AppointmentStatus
}

// ===== 日期状态 =====
const now = new Date()
const currentYear = ref(now.getFullYear())
const currentMonth = ref(now.getMonth() + 1) // 1-12
const selectedDate = ref('')

// ===== Mock 当月排班数据（2026年3月）=====
const appointmentsMap: Record<string, DayAppointment> = {
  '2026-03-23': { date: '2026-03-23', count: 2, status: 'has_orders' },
  '2026-03-24': { date: '2026-03-24', count: 1, status: 'has_orders' },
  '2026-03-25': { date: '2026-03-25', count: 3, status: 'has_orders' },
  '2026-03-27': { date: '2026-03-27', count: 2, status: 'has_orders' },
  '2026-03-28': { date: '2026-03-28', count: 1, status: 'has_orders' },
  '2026-03-30': { date: '2026-03-30', count: 0, status: 'rest_day' },
  '2026-04-01': { date: '2026-04-01', count: 2, status: 'has_orders' },
  '2026-04-03': { date: '2026-04-03', count: 1, status: 'has_orders' },
  '2026-04-05': { date: '2026-04-05', count: 0, status: 'rest_day' },
}

// Mock 当天预约详情
const allDayDetails: Record<string, DayDetail[]> = {
  '2026-03-23': [
    { id: 'd1', time: '10:00', customer: '张小姐', service: '深层清洁', status: 'completed' },
    { id: 'd2', time: '15:00', customer: '刘女士', service: '面部护理', status: 'completed' },
  ],
  '2026-03-24': [
    { id: 'd3', time: '09:00', customer: '周小姐', service: '玻尿酸补水', status: 'completed' },
  ],
  '2026-03-25': [
    { id: 'd4', time: '09:00', customer: '张小姐', service: '深层清洁', status: 'completed' },
    { id: 'd5', time: '14:00', customer: '李女士', service: '肩颈SPA', status: 'pending' },
    { id: 'd6', time: '16:30', customer: '王女士', service: '玻尿酸补水', status: 'pending' },
  ],
  '2026-03-27': [
    { id: 'd7', time: '11:00', customer: '陈小姐', service: '日式美甲', status: 'pending' },
    { id: 'd8', time: '14:30', customer: '赵女士', service: '全身按摩', status: 'pending' },
  ],
  '2026-03-28': [
    { id: 'd9', time: '10:00', customer: '孙小姐', service: '眼部护理', status: 'pending' },
  ],
  '2026-04-01': [
    { id: 'd10', time: '09:30', customer: '钱女士', service: '深层清洁', status: 'pending' },
    { id: 'd11', time: '14:00', customer: '吴女士', service: '肩颈SPA', status: 'pending' },
  ],
  '2026-04-03': [
    { id: 'd12', time: '15:00', customer: '郑女士', service: '玻尿酸补水', status: 'pending' },
  ],
}

// ===== 计算属性 =====
const currentYearMonth = computed(() => {
  return `${currentYear.value}年${String(currentMonth.value).padStart(2, '0')}年`
})

const monthLabel = computed(() => {
  return `${currentYear.value}年${currentMonth.value}月`
})

const todayStr = computed(() => {
  const t = new Date()
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
})

// 当月有多少天
const daysInMonth = computed(() => {
  return new Date(currentYear.value, currentMonth.value, 0).getDate()
})

// 当月1号是星期几（0=周日）
const firstDayOfMonth = computed(() => {
  return new Date(currentYear.value, currentMonth.value - 1, 1).getDay()
})

// 生成当月所有日期格子
const calendarDays = computed(() => {
  const days: { day: number; dateStr: string; status: DayStatus | null; isToday: boolean; isPast: boolean }[] = []
  const today = todayStr.value

  for (let d = 1; d <= daysInMonth.value; d++) {
    const dateStr = `${currentYear.value}-${String(currentMonth.value).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const apt = appointmentsMap[dateStr]
    days.push({
      day: d,
      dateStr,
      status: apt ? apt.status : null,
      isToday: dateStr === today,
      isPast: dateStr < today,
    })
  }
  return days
})

// 选中日期的预约列表
const selectedDayAppointments = computed(() => {
  if (!selectedDate.value) return []
  return allDayDetails[selectedDate.value] || []
})

const selectedDayLabel = computed(() => {
  if (!selectedDate.value) return ''
  const [y, m, d] = selectedDate.value.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()]
  return `${m}月${d}日 ${weekday}`
})

// ===== 月份切换 =====
const prevMonth = () => {
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  } else {
    currentMonth.value--
  }
  selectedDate.value = ''
}

const nextMonth = () => {
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  } else {
    currentMonth.value++
  }
  selectedDate.value = ''
}

// ===== 日期点击 =====
const selectDate = (dateStr: string, isPast: boolean) => {
  if (isPast) return
  selectedDate.value = dateStr
}

// ===== 调休申请弹窗 =====
const showLeavePopup = ref(false)
const leaveForm = ref({
  startDate: '',
  endDate: '',
  reason: '',
})

const openLeavePopup = () => {
  leaveForm.value = { startDate: '', endDate: '', reason: '' }
  showLeavePopup.value = true
}

const submitLeave = () => {
  if (!leaveForm.value.startDate || !leaveForm.value.endDate) {
    showToast('请选择调休日期范围')
    return
  }
  if (!leaveForm.value.reason.trim()) {
    showToast('请输入调休原因')
    return
  }
  showLeavePopup.value = false
  showToast('调休申请已提交，等待管理员审核')
}

// ===== 初始化默认选中今天 =====
onMounted(() => {
  selectedDate.value = todayStr.value
})

// ===== 状态映射（van-tag）=====
const getStatusTag = (status: AppointmentStatus) => {
  const map: Record<AppointmentStatus, { type: 'success' | 'danger' | 'default' | 'primary'; text: string }> = {
    completed: { type: 'success', text: '已完成' },
    pending: { type: 'danger', text: '待服务' },
    cancelled: { type: 'default', text: '已取消' },
  }
  return map[status]
}
const getStatusLabel = (status: AppointmentStatus) => {
  const map: Record<AppointmentStatus, { text: string; cls: string }> = {
    completed: { text: '已完成', cls: 'done' },
    pending: { text: '待服务', cls: 'pending' },
    cancelled: { text: '已取消', cls: 'cancelled' },
  }
  return map[status]
}
</script>

<template>
  <div class="schedule-page">
    <!-- 顶部导航 -->
    <XhNavBar title="我的排班" :left-arrow="true" />

    <!-- 顶部月份切换栏 -->
    <div class="month-header">
      <div class="month-nav">
        <div class="nav-arrow-btn" @click="prevMonth">
          <van-icon name="arrow-left" size="18" />
        </div>
        <div class="month-title">{{ monthLabel }}</div>
        <div class="nav-arrow-btn" @click="nextMonth">
          <van-icon name="arrow" size="18" />
        </div>
      </div>
    </div>

    <!-- 日历主体 -->
    <div class="calendar-section">
      <!-- 星期标题 -->
      <div class="weekday-row">
        <div v-for="wd in ['日','一','二','三','四','五','六']" :key="wd" class="weekday-cell">{{ wd }}</div>
      </div>

      <!-- 日期格子 -->
      <div class="date-grid">
        <!-- 前面填充空白格子 -->
        <div v-for="n in firstDayOfMonth" :key="'empty-' + n" class="date-cell empty"></div>

        <!-- 实际日期 -->
        <div
          v-for="item in calendarDays"
          :key="item.dateStr"
          class="date-cell"
          :class="{
            'is-today': item.isToday && !selectedDate.startsWith(String(currentYear) + '-' + String(currentMonth).padStart(2, '0')),
            'is-selected': selectedDate === item.dateStr,
            'is-past': item.isPast,
            'has-orders': item.status === 'has_orders',
            'is-rest': item.status === 'rest_day',
          }"
          @click="selectDate(item.dateStr, item.isPast)"
        >
          <div class="day-text">{{ item.day }}</div>
          <!-- 有预约小圆点 -->
          <div v-if="item.status === 'has_orders'" class="order-dot"></div>
          <!-- 休息日标记 -->
          <div v-if="item.status === 'rest_day'" class="rest-text">休</div>
          <!-- 选中对勾 -->
          <div v-if="selectedDate === item.dateStr" class="selected-check">
            <van-icon name="success" size="10" />
          </div>
        </div>
      </div>

      <!-- 图例 -->
      <div class="calendar-legend">
        <div class="legend-item">
          <div class="legend-dot pink"></div>
          <span>有预约</span>
        </div>
        <div class="legend-item">
          <div class="legend-dot rest"></div>
          <span>休息日</span>
        </div>
        <div class="legend-item">
          <div class="legend-dot none"></div>
          <span>可预约</span>
        </div>
      </div>
    </div>

    <!-- 选中日期详情区 -->
    <div class="day-detail-section">
      <div v-if="selectedDate">
        <div class="detail-title">{{ selectedDayLabel }}</div>

        <!-- 无预约 -->
        <div v-if="selectedDayAppointments.length === 0" class="no-appointment">
          <van-icon name="smile-o" size="40" color="#ccc" />
          <div class="no-apt-text">今日无预约，好好休息~</div>
        </div>

        <!-- 预约列表 -->
        <div v-else class="apt-list">
          <XhCard
            v-for="apt in selectedDayAppointments"
            :key="apt.id"
            :padding="true"
            :margin="false"
            class="apt-card"
          >
            <div class="apt-row">
              <div class="apt-time">{{ apt.time }}</div>
              <div class="apt-info">
                <div class="apt-name">{{ apt.customer }}</div>
                <div class="apt-service">{{ apt.service }}</div>
              </div>
              <van-tag :type="getStatusTag(apt.status).type" round size="small">
                {{ getStatusTag(apt.status).text }}
              </van-tag>
            </div>
          </XhCard>
        </div>
      </div>
    </div>

    <!-- 底部申请调休按钮 -->
    <div class="leave-action-area">
      <van-button
        round
        block
        plain
        type="primary"
        class="leave-btn"
        @click="openLeavePopup"
      >
        申请调休
      </van-button>
    </div>

    <!-- 调休申请弹窗 -->
    <van-popup
      v-model:show="showLeavePopup"
      round
      position="bottom"
      style="min-height: 60vh"
    >
      <div class="leave-popup">
        <div class="popup-header">
          <span class="popup-title">申请调休</span>
          <van-icon name="cross" size="20" color="#999" @click="showLeavePopup = false" />
        </div>

        <div class="popup-form">
          <div class="form-label">选择调休日期</div>
          <div class="date-range">
            <div class="date-input-wrap" @click="showToast('请使用日期选择器')">
              <van-field
                v-model="leaveForm.startDate"
                readonly
                placeholder="开始日期"
                @click="showToast('点击上方按钮选择日期')"
              />
            </div>
            <div class="date-sep">至</div>
            <div class="date-input-wrap">
              <van-field
                v-model="leaveForm.endDate"
                readonly
                placeholder="结束日期"
                @click="showToast('点击上方按钮选择日期')"
              />
            </div>
          </div>

          <!-- 快捷选择按钮 -->
          <div class="quick-dates">
            <van-tag
              v-for="opt in ['今天', '明天', '后天']"
              :key="opt"
              plain
              size="medium"
              class="quick-tag"
              @click="showToast(`${opt}调休功能开发中`)"
            >
              {{ opt }}
            </van-tag>
          </div>

          <div class="form-label" style="margin-top: 16px">调休原因</div>
          <van-field
            v-model="leaveForm.reason"
            type="textarea"
            placeholder="请输入调休原因，如：家中有事、私人原因..."
            rows="3"
            autosize
            maxlength="200"
            show-word-limit
          />

          <van-button
            round
            block
            type="primary"
            :gradient-color="['#ff6b81', '#ff8e9e']"
            class="submit-btn"
            @click="submitLeave"
          >
            提交申请
          </van-button>

          <div class="tip-text">* 提交后需等待管理员审核，请注意查收审核结果</div>
        </div>
      </div>
    </van-popup>

    <!-- 底部占位 -->
    <div style="height: 80px"></div>
  </div>
</template>

<style scoped>
.schedule-page {
  min-height: 100vh;
  background: var(--xh-bg);
  overflow-x: hidden;
  box-sizing: border-box;
  width: 100%;
}

/* 月份切换栏 */
.month-header {
  background: #fff;
  border-bottom: 1px solid #f5f5f5;
  padding: 0 8px;
}

.month-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 8px;
}

.nav-arrow-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--xh-primary);
  border-radius: 50%;
  transition: background 0.2s;
}

.nav-arrow-btn:active {
  background: #fff0f2;
}

.month-title {
  font-size: 18px;
  font-weight: 700;
  color: #333;
}

/* 日历主体 */
.calendar-section {
  background: #fff;
  padding: 8px 16px 12px;
}

/* 星期标题 */
.weekday-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  margin-bottom: 4px;
}

.weekday-cell {
  text-align: center;
  font-size: 12px;
  color: #999;
  padding: 8px 0;
  font-weight: 500;
}

/* 日期格子 */
.date-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0;
}

.date-cell {
  position: relative;
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 50%;
  transition: background 0.15s;
  min-height: 42px;
}

.date-cell:active:not(.is-past):not(.empty) {
  background: #fff0f2;
}

.date-cell.empty {
  cursor: default;
}

.day-text {
  font-size: 15px;
  color: #333;
  font-weight: 500;
  line-height: 1;
}

/* 今天 */
.date-cell.is-today .day-text {
  color: var(--xh-primary);
  font-weight: 700;
}

/* 选中 */
.date-cell.is-selected {
  background: linear-gradient(135deg, #ff6b81, #ff8e9e) !important;
  box-shadow: 0 4px 12px rgba(255, 107, 129, 0.35);
}

.date-cell.is-selected .day-text {
  color: #fff !important;
  font-weight: 700;
}

.date-cell.is-selected .order-dot {
  background: #fff !important;
}

.date-cell.is-selected .rest-text {
  color: #fff !important;
  background: rgba(255,255,255,0.25) !important;
}

/* 过去日期 */
.date-cell.is-past {
  cursor: not-allowed;
}

.date-cell.is-past .day-text {
  color: #ccc;
}

/* 有预约 */
.order-dot {
  position: absolute;
  bottom: 4px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--xh-primary);
}

.date-cell.is-today .order-dot {
  bottom: 3px;
  width: 6px;
  height: 6px;
}

/* 休息日 */
.rest-text {
  position: absolute;
  bottom: 3px;
  font-size: 9px;
  color: #999;
  background: #f5f5f5;
  padding: 1px 3px;
  border-radius: 4px;
  line-height: 1.2;
}

/* 选中对勾 */
.selected-check {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: rgba(255,255,255,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 图例 */
.calendar-legend {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid #f5f5f5;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
}

.legend-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.legend-dot.pink { background: var(--xh-primary); }
.legend-dot.rest { background: #ccc; }
.legend-dot.none {
  background: transparent;
  border: 1px solid #ccc;
}

/* 选中日期详情区 */
.day-detail-section {
  padding: 16px;
  min-height: 120px;
}

.detail-title {
  font-size: 17px;
  font-weight: 700;
  color: #333;
  margin-bottom: 12px;
}

/* 无预约 */
.no-appointment {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 24px 0;
}

.no-apt-text {
  font-size: 14px;
  color: #bbb;
}

/* 预约列表 */
.apt-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

:deep(.apt-card) {
  border-radius: 12px !important;
  padding: 12px 14px !important;
  margin: 0 !important;
}

.apt-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.apt-time {
  font-size: 15px;
  font-weight: 700;
  color: #333;
  min-width: 44px;
}

.apt-info {
  flex: 1;
  min-width: 0;
}

.apt-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 2px;
}

.apt-service {
  font-size: 12px;
  color: #999;
}

.apt-status {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  flex-shrink: 0;
}

.apt-status.status-done {
  background: rgba(7, 193, 96, 0.1);
  color: #07c160;
}

.apt-status.status-pending {
  background: rgba(255, 107, 129, 0.1);
  color: var(--xh-primary);
}

.apt-status.status-cancelled {
  background: #f5f5f5;
  color: #bbb;
  text-decoration: line-through;
}

/* 底部申请调休按钮 */
.leave-action-area {
  padding: 12px 16px;
}

:deep(.leave-btn) {
  border-color: var(--xh-primary) !important;
  color: var(--xh-primary) !important;
  font-size: 15px;
  font-weight: 600;
}

/* 调休弹窗 */
.leave-popup {
  padding: 16px;
}

.popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.popup-title {
  font-size: 18px;
  font-weight: 700;
  color: #333;
}

.popup-form {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.form-label {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.date-range {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.date-input-wrap {
  flex: 1;
}

.date-sep {
  color: #999;
  font-size: 14px;
  flex-shrink: 0;
}

.quick-dates {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.quick-tag {
  cursor: pointer;
}

:deep(.quick-tag.van-tag--plain) {
  border-color: var(--xh-primary) !important;
  color: var(--xh-primary) !important;
}

.submit-btn {
  margin-top: 20px;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  border: none !important;
}

.tip-text {
  font-size: 12px;
  color: #bbb;
  text-align: center;
  margin-top: 10px;
}
</style>
