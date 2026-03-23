<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@mobile/store/user'
import { storeToRefs } from 'pinia'
import { showToast, showConfirmDialog } from 'vant'
import XhCard from '@mobile/components/XhCard.vue'

const router = useRouter()
const userStore = useUserStore()
const { userInfo } = storeToRefs(userStore)

// 预约状态类型
type AppointmentStatus = 'pending' | 'in_service' | 'completed'

// 预约接口
interface Appointment {
  id: string
  time: string
  duration: number
  customerName: string
  customerAvatar: string
  customerPhone: string
  serviceName: string
  tags: string[]
  status: AppointmentStatus
}

// 问候语
const greeting = computed(() => {
  const hour = new Date().getHours()
  let timeGreeting = '你好'
  if (hour < 12) timeGreeting = '早上好'
  else if (hour < 18) timeGreeting = '下午好'
  else timeGreeting = '晚上好'
  return `${timeGreeting}，${userInfo.value?.name || '美容师'}`
})

// 今日日期
const todayDate = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })
})

// 通知数量（Mock）
const notificationCount = ref(2)

// Mock 今日预约数据
const appointmentsData: Appointment[] = [
  {
    id: 'APT001',
    time: '09:00',
    duration: 60,
    customerName: '张小姐',
    customerAvatar: 'https://i.pravatar.cc/100?img=47',
    customerPhone: '135****1234',
    serviceName: '深层清洁',
    tags: ['首次到店'],
    status: 'completed',
  },
  {
    id: 'APT002',
    time: '14:00',
    duration: 90,
    customerName: '李女士',
    customerAvatar: 'https://i.pravatar.cc/100?img=44',
    customerPhone: '138****5678',
    serviceName: '肩颈SPA',
    tags: ['会员'],
    status: 'pending',
  },
  {
    id: 'APT003',
    time: '16:30',
    duration: 60,
    customerName: '王女士',
    customerAvatar: 'https://i.pravatar.cc/100?img=49',
    customerPhone: '136****8765',
    serviceName: '玻尿酸补水',
    tags: [],
    status: 'pending',
  },
]

// 响应式预约列表
const appointments = ref<Appointment[]>([...appointmentsData])

// 统计数据
const stats = computed(() => ({
  total: appointments.value.length,
  pending: appointments.value.filter((a) => a.status === 'pending').length,
  inService: appointments.value.filter((a) => a.status === 'in_service').length,
  completed: appointments.value.filter((a) => a.status === 'completed').length,
}))

// 按时间排序（早→晚）
const sortedAppointments = computed(() =>
  [...appointments.value].sort((a, b) => a.time.localeCompare(b.time))
)

// 筛选状态（0=全部, 1=待服务, 2=进行中, 3=已完成）
const filterStatus = ref(0)
const filterOptions = ['全部', '待服务', '进行中', '已完成']

const filteredAppointments = computed(() => {
  if (filterStatus.value === 0) return sortedAppointments.value
  const statusMap: Record<number, AppointmentStatus> = {
    1: 'pending',
    2: 'in_service',
    3: 'completed',
  }
  return sortedAppointments.value.filter((a) => a.status === statusMap[filterStatus.value])
})

// 选中筛选标签
const selectFilter = (index: number) => {
  filterStatus.value = index
}

// 获取状态标签文字和样式
const getStatusLabel = (status: AppointmentStatus) => {
  const map: Record<AppointmentStatus, { text: string; class: string }> = {
    pending: { text: '待服务', class: 'status-pending' },
    in_service: { text: '进行中', class: 'status-progress' },
    completed: { text: '已完成', class: 'status-done' },
  }
  return map[status]
}

// 跳转到消息中心（占位）
const goToNotifications = () => {
  showToast('消息中心开发中')
}

// 跳转排班页
const goToSchedule = () => {
  router.push('/beautician/schedule')
}

// 卡片点击
const handleCardClick = (apt: Appointment) => {
  showToast(`预约详情：${apt.customerName} - ${apt.serviceName}`)
}

// 开始服务
const startService = async (apt: Appointment) => {
  try {
    await showConfirmDialog({
      title: '确认开始服务',
      message: `是否为 ${apt.customerName} 开始「${apt.serviceName}」服务？`,
      confirmButtonColor: '#ff6b81',
    })
    apt.status = 'in_service'
    showToast('服务已开始，祝您顺利！')
  } catch {
    // 用户取消
  }
}

// 完成服务
const completeService = async (apt: Appointment) => {
  try {
    await showConfirmDialog({
      title: '确认完成服务',
      message: `确认已完成「${apt.serviceName}」服务？`,
      confirmButtonColor: '#07c160',
    })
    apt.status = 'completed'
    showToast('服务已完成，干得漂亮！')
  } catch {
    // 用户取消
  }
}

// 通知图标是否显示红点
const hasNotification = computed(() => notificationCount.value > 0)
</script>

<template>
  <div class="dashboard-page">
    <!-- 顶部问候区 -->
    <div class="dashboard-header">
      <div class="header-top">
        <div class="greeting-text">
          <span class="greeting">{{ greeting }} 👋</span>
        </div>
        <div class="notification-icon" @click="goToNotifications">
          <van-icon name="bell" size="22" color="#fff" />
          <span v-if="hasNotification" class="notification-dot"></span>
        </div>
      </div>
      <div class="date-display">{{ todayDate }}</div>
    </div>

    <!-- 今日统计卡片 -->
    <div class="stats-section">
      <div class="stats-grid">
        <div class="stat-item" @click="selectFilter(0)" :class="{ active: filterStatus === 0 }">
          <div class="stat-num">{{ stats.total }}</div>
          <div class="stat-label">今日预约</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item" @click="selectFilter(1)" :class="{ active: filterStatus === 1 }">
          <div class="stat-num pending">{{ stats.pending }}</div>
          <div class="stat-label">待服务</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item" @click="selectFilter(3)" :class="{ active: filterStatus === 3 }">
          <div class="stat-num done">{{ stats.completed }}</div>
          <div class="stat-label">已完成</div>
        </div>
      </div>
    </div>

    <!-- 今日预约列表 -->
    <div class="appointments-section">
      <!-- 标题栏 -->
      <div class="section-header">
        <span class="section-title">今日预约</span>
        <span class="view-all" @click="goToSchedule">
          查看全部
          <van-icon name="arrow" size="14" />
        </span>
      </div>

      <!-- 空状态 -->
      <div v-if="filteredAppointments.length === 0" class="empty-state">
        <van-empty
          image="https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=200&h=200&fit=crop"
          description="今日暂无预约，好好休息~"
        >
          <template #default>
            <van-button round type="primary" size="small" @click="goToSchedule">
              查看排班
            </van-button>
          </template>
        </van-empty>
      </div>

      <!-- 预约时间轴列表 -->
      <div v-else class="timeline-list">
        <div
          v-for="(apt, index) in filteredAppointments"
          :key="apt.id"
          class="timeline-item"
          @click="handleCardClick(apt)"
        >
          <!-- 左侧时间轴 -->
          <div class="timeline-left">
            <div class="time-point">
              <span class="time-text">{{ apt.time }}</span>
              <span class="duration-text">{{ apt.duration }}分钟</span>
            </div>
            <div class="timeline-line">
              <div
                class="timeline-dot"
                :class="{
                  'dot-done': apt.status === 'completed',
                  'dot-progress': apt.status === 'in_service',
                  'dot-pending': apt.status === 'pending',
                }"
              ></div>
              <div
                v-if="index < filteredAppointments.length - 1"
                class="line-connector"
              ></div>
            </div>
          </div>

          <!-- 右侧预约卡片 -->
          <div class="timeline-right">
            <XhCard :padding="true" :margin="false" class="apt-card">
              <!-- 顾客信息行 -->
              <div class="apt-customer">
                <img
                  :src="apt.customerAvatar"
                  :alt="apt.customerName"
                  class="customer-avatar"
                />
                <div class="customer-info">
                  <div class="customer-name">{{ apt.customerName }}</div>
                  <div class="customer-phone">{{ apt.customerPhone }}</div>
                </div>
                <div class="status-tag" :class="getStatusLabel(apt.status).class">
                  {{ getStatusLabel(apt.status).text }}
                </div>
              </div>

              <!-- 服务信息 -->
              <div class="apt-service">
                <span class="service-name">{{ apt.serviceName }}</span>
                <span v-for="tag in apt.tags" :key="tag" class="service-tag">{{ tag }}</span>
              </div>

              <!-- 操作按钮 -->
              <div class="apt-actions" @click.stop>
                <van-button
                  v-if="apt.status === 'pending'"
                  size="small"
                  round
                  class="btn-start"
                  @click="startService(apt)"
                >
                  开始服务
                </van-button>
                <van-button
                  v-else-if="apt.status === 'in_service'"
                  size="small"
                  round
                  type="primary"
                  class="btn-complete"
                  @click="completeService(apt)"
                >
                  完成服务
                </van-button>
                <van-button
                  v-else-if="apt.status === 'completed'"
                  size="small"
                  round
                  plain
                  class="btn-detail"
                  @click="handleCardClick(apt)"
                >
                  查看详情
                </van-button>
              </div>
            </XhCard>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部占位 -->
    <div class="bottom-placeholder"></div>
  </div>
</template>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background: var(--xh-bg);
  overflow-x: hidden;
  box-sizing: border-box;
  width: 100%;
}

/* 顶部问候区 */
.dashboard-header {
  background: linear-gradient(135deg, #ff6b81 0%, #ff8e9e 100%);
  color: #fff;
  padding: 16px 16px 24px;
  border-radius: 0 0 24px 24px;
}

.header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.greeting {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.3;
}

.notification-icon {
  position: relative;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.notification-dot {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 9px;
  height: 9px;
  background: #fff;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.6);
}

.date-display {
  font-size: 14px;
  opacity: 0.9;
  font-weight: 500;
}

/* 今日统计卡片 */
.stats-section {
  padding: 0 16px;
  margin-top: -16px;
  position: relative;
  z-index: 2;
}

.stats-grid {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(255, 107, 129, 0.12);
  display: flex;
  align-items: center;
  padding: 18px 0;
}

.stat-item {
  flex: 1;
  text-align: center;
  cursor: pointer;
  transition: transform 0.2s;
}

.stat-item:active {
  transform: scale(0.95);
}

.stat-item.active .stat-num {
  transform: scale(1.1);
}

.stat-num {
  font-size: 28px;
  font-weight: 800;
  color: var(--xh-primary);
  line-height: 1;
  margin-bottom: 6px;
  transition: transform 0.2s;
}

.stat-num.pending {
  color: #ff9f43;
}

.stat-num.done {
  color: #07c160;
}

.stat-label {
  font-size: 12px;
  color: #999;
}

.stat-divider {
  width: 1px;
  height: 36px;
  background: #f0f0f0;
}

/* 预约列表区 */
.appointments-section {
  padding: 16px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  color: #333;
}

.view-all {
  font-size: 13px;
  color: #999;
  display: flex;
  align-items: center;
  gap: 2px;
  cursor: pointer;
}

/* 空状态 */
.empty-state {
  background: #fff;
  border-radius: 16px;
  padding: 32px 16px;
}

/* 时间轴列表 */
.timeline-list {
  display: flex;
  flex-direction: column;
}

.timeline-item {
  display: flex;
  gap: 0;
  margin-bottom: 0;
}

/* 左侧时间轴 */
.timeline-left {
  width: 64px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.time-point {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 2px;
  padding-bottom: 8px;
  width: 64px;
}

.time-text {
  font-size: 14px;
  font-weight: 700;
  color: #333;
  line-height: 1;
  margin-bottom: 4px;
}

.duration-text {
  font-size: 11px;
  color: #999;
}

.timeline-line {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.timeline-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #ddd;
  flex-shrink: 0;
  z-index: 1;
}

.timeline-dot.dot-done {
  background: #07c160;
}

.timeline-dot.dot-progress {
  background: var(--xh-primary);
  animation: pulse 1.5s ease-in-out infinite;
}

.timeline-dot.dot-pending {
  background: #ddd;
  border: 2px solid #ccc;
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 107, 129, 0.4); }
  50% { box-shadow: 0 0 0 6px rgba(255, 107, 129, 0); }
}

.line-connector {
  width: 2px;
  flex: 1;
  min-height: 20px;
  background: #e8e8e8;
  border-radius: 1px;
  margin-top: 4px;
}

/* 右侧预约卡片 */
.timeline-right {
  flex: 1;
  padding-bottom: 16px;
}

:deep(.apt-card) {
  border-radius: 16px !important;
  padding: 14px !important;
  margin: 0 !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04) !important;
}

.apt-customer {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.customer-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  background: #f5f5f5;
  flex-shrink: 0;
}

.customer-info {
  flex: 1;
  min-width: 0;
}

.customer-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 2px;
}

.customer-phone {
  font-size: 12px;
  color: #999;
}

.status-tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
  font-weight: 500;
  flex-shrink: 0;
}

.status-tag.status-pending {
  background: rgba(255, 107, 129, 0.1);
  color: var(--xh-primary);
}

.status-tag.status-progress {
  background: rgba(255, 159, 67, 0.1);
  color: #ff9f43;
}

.status-tag.status-done {
  background: rgba(7, 193, 96, 0.1);
  color: #07c160;
}

.apt-service {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  flex-wrap: wrap;
}

.service-name {
  font-size: 14px;
  color: #333;
  font-weight: 600;
}

.service-tag {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 6px;
  background: #f5f5f5;
  color: #888;
}

.apt-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.btn-start {
  background: linear-gradient(135deg, #ff6b81, #ff8e9e) !important;
  border: none !important;
  color: #fff !important;
  font-size: 13px;
  font-weight: 600;
  min-width: 90px;
}

.btn-complete {
  background: #07c160 !important;
  border: none !important;
  color: #fff !important;
  font-size: 13px;
  font-weight: 600;
  min-width: 90px;
}

.btn-detail {
  color: #999 !important;
  font-size: 13px;
  min-width: 80px;
}

/* 底部占位 */
.bottom-placeholder {
  height: 80px;
}
</style>
