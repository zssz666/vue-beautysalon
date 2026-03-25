<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@mobile/store/user'
import { useAppointmentStore, type Appointment } from '@mobile/store/appointment'
import { storeToRefs } from 'pinia'
import { showToast, showConfirmDialog } from 'vant'
import XhCard from '@mobile/components/XhCard.vue'

const router = useRouter()
const userStore = useUserStore()
const appointmentStore = useAppointmentStore()
const { userInfo } = storeToRefs(userStore)
const { updateStatus } = appointmentStore
const { filterStatus } = storeToRefs(appointmentStore)

// 直接从 store 访问（保持响应式）
const sortedAppointments = computed(() => appointmentStore.sortedAppointments)
const filteredAppointments = computed(() => appointmentStore.filteredAppointments)
const stats = computed(() => appointmentStore.stats)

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

// 选中筛选标签
const selectFilter = (index: number) => {
  appointmentStore.filterStatus = index
}

// 获取状态标签文字和样式
const getStatusLabel = (status: string) => {
  const map: Record<string, { text: string; class: string }> = {
    pending: { text: '待服务', class: 'status-pending' },
    in_service: { text: '进行中', class: 'status-progress' },
    completed: { text: '已完成', class: 'status-done' },
    modifying: { text: '修改申请中', class: 'status-modifying' },
  }
  return map[status] || { text: status, class: '' }
}

// 跳转到消息中心（占位）
const goToNotifications = () => {
  showToast('消息中心开发中')
}

// 跳转到排班页
const goToSchedule = () => {
  router.push('/beautician/schedule')
}

// 开始服务
const startService = async (apt: Appointment) => {
  try {
    await showConfirmDialog({
      title: '确认开始服务',
      message: `是否为 ${apt.customerName} 开始「${apt.serviceName}」服务？`,
      confirmButtonColor: '#ff6b81',
    })
    updateStatus(apt.id, 'in_service')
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
    updateStatus(apt.id, 'completed')
    showToast('服务已完成，干得漂亮！')
  } catch {
    // 用户取消
  }
}

// 通知图标是否显示红点
const hasNotification = computed(() => notificationCount.value > 0)

// ========== 申请修改弹窗相关 ==========
const modifyPopupVisible = ref(false)
const currentModifyApt = ref<Appointment | null>(null)
const modifyType = ref('time')
const modifyNewTime = ref('')
const modifyNewService = ref('')
const modifyRemark = ref('')
const modifyReason = ref('')
const modifyLoading = ref(false)
const showServicePicker = ref(false)

// 服务项目列表
const serviceOptions = [
  { text: '深层清洁', value: '深层清洁' },
  { text: '肩颈SPA', value: '肩颈SPA' },
  { text: '玻尿酸补水', value: '玻尿酸补水' },
  { text: '面部护理', value: '面部护理' },
  { text: '精油按摩', value: '精油按摩' },
  { text: '热玛吉', value: '热玛吉' },
]

// 服务选择器确认
const onServiceConfirm = ({ selectedOptions }: { selectedOptions: Array<{ text: string; value: string }> }) => {
  if (selectedOptions && selectedOptions.length > 0) {
    modifyNewService.value = selectedOptions[0].text
  }
  showServicePicker.value = false
}

const modifyTypeOptions = [
  { text: '修改时间', value: 'time' },
  { text: '修改服务项目', value: 'service' },
  { text: '其他', value: 'other' },
]

// 打开申请修改弹窗
const openModifyPopup = (apt: Appointment) => {
  currentModifyApt.value = apt
  modifyType.value = 'time'
  modifyNewTime.value = apt.time
  modifyNewService.value = apt.serviceName
  modifyRemark.value = ''
  modifyReason.value = ''
  modifyPopupVisible.value = true
}

// 关闭申请修改弹窗
const closeModifyPopup = () => {
  modifyPopupVisible.value = false
  currentModifyApt.value = null
}

// 提交修改申请
const submitModifyRequest = async () => {
  if (!modifyReason.value.trim()) {
    showToast('请填写修改原因')
    return
  }
  if (!currentModifyApt.value) return

  modifyLoading.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    const newValue =
      modifyType.value === 'time'
        ? modifyNewTime.value
        : modifyType.value === 'service'
          ? modifyNewService.value
          : modifyRemark.value
    appointmentStore.submitModifyRequest(currentModifyApt.value.id, {
      type: modifyType.value,
      originalValue: currentModifyApt.value.time,
      newValue,
      reason: modifyReason.value,
      status: 'pending',
      createdAt: new Date().toLocaleString('zh-CN'),
    })
    showToast('修改申请已提交，请等待管理员审核')
    closeModifyPopup()
  } finally {
    modifyLoading.value = false
  }
}

// 卡片点击 - 跳转到详情页
const handleCardClick = (apt: Appointment) => {
  router.push(`/beautician/appointment/${apt.id}`)
}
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
        <div class="stat-item" @click="selectFilter(2)" :class="{ active: filterStatus === 2 }">
          <div class="stat-num progress">{{ stats.inService }}</div>
          <div class="stat-label">进行中</div>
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
                  'dot-modifying': apt.status === 'modifying',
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
                <van-tag v-if="apt.status === 'modifying'" type="warning" plain>
                  修改申请中
                </van-tag>
              </div>

              <!-- 操作按钮 -->
              <div class="apt-actions" @click.stop>
                <!-- pending 状态 -->
                <template v-if="apt.status === 'pending'">
                  <van-button
                    size="small"
                    round
                    plain
                    class="btn-modify"
                    icon="edit"
                    @click="openModifyPopup(apt)"
                  >
                    申请修改
                  </van-button>
                  <van-button
                    size="small"
                    round
                    class="btn-start"
                    @click="startService(apt)"
                  >
                    开始服务
                  </van-button>
                </template>
                <!-- modifying 状态 -->
                <template v-else-if="apt.status === 'modifying'">
                  <van-button
                    size="small"
                    round
                    plain
                    class="btn-detail"
                    @click="handleCardClick(apt)"
                  >
                    查看详情
                  </van-button>
                </template>
                <!-- in_service 状态 -->
                <template v-else-if="apt.status === 'in_service'">
                  <van-button
                    size="small"
                    round
                    plain
                    class="btn-modify"
                    icon="edit"
                    @click="openModifyPopup(apt)"
                  >
                    申请修改
                  </van-button>
                  <van-button
                    size="small"
                    round
                    type="primary"
                    class="btn-complete"
                    @click="completeService(apt)"
                  >
                    完成服务
                  </van-button>
                </template>
                <!-- completed 状态 -->
                <template v-else-if="apt.status === 'completed'">
                  <van-button
                    size="small"
                    round
                    plain
                    class="btn-detail"
                    @click="handleCardClick(apt)"
                  >
                    查看详情
                  </van-button>
                </template>
              </div>
            </XhCard>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部占位 -->
    <div class="bottom-placeholder"></div>

    <!-- 申请修改弹窗 -->
    <van-popup
      v-model:show="modifyPopupVisible"
      position="bottom"
      round
      :style="{ maxHeight: '85vh' }"
    >
      <div class="modify-popup">
        <div class="popup-header">
          <span class="popup-title">申请修改预约</span>
          <van-icon name="cross" size="20" @click="closeModifyPopup" />
        </div>

        <div class="popup-content">
          <!-- 修改类型 -->
          <div class="form-section">
            <div class="form-label">修改类型</div>
            <van-radio-group v-model="modifyType" direction="horizontal">
              <van-radio v-for="opt in modifyTypeOptions" :key="opt.value" :name="opt.value">
                {{ opt.text }}
              </van-radio>
            </van-radio-group>
          </div>

          <!-- 原信息展示 -->
          <div class="form-section">
            <div class="form-label">原预约信息</div>
            <div class="original-info">
              <div class="info-item">
                <span class="info-label">服务项目：</span>
                <span class="info-value">{{ currentModifyApt?.serviceName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">预约时间：</span>
                <span class="info-value">{{ currentModifyApt?.time }}</span>
              </div>
            </div>
          </div>

          <!-- 新信息输入 -->
          <div class="form-section">
            <div class="form-label">
              {{ modifyType === 'time' ? '新预约时间' : '修改内容' }}
            </div>
            <!-- 修改时间 -->
            <van-field
              v-if="modifyType === 'time'"
              v-model="modifyNewTime"
              type="textarea"
              rows="1"
              autosize
              placeholder="请输入新预约时间，如 15:00"
            />
            <!-- 修改服务 -->
            <van-field
              v-else-if="modifyType === 'service'"
              v-model="modifyNewService"
              is-link
              readonly
              placeholder="请选择新服务项目"
              @click="showServicePicker = true"
            />
            <!-- 其他修改 -->
            <van-field
              v-else
              v-model="modifyRemark"
              type="textarea"
              rows="2"
              autosize
              placeholder="请详细说明修改内容"
            />
          </div>

          <!-- 申请原因 -->
          <div class="form-section">
            <div class="form-label required">申请原因 <span class="required-star">*</span></div>
            <van-field
              v-model="modifyReason"
              type="textarea"
              rows="3"
              autosize
              placeholder="请填写修改原因，如顾客临时有事..."
              maxlength="200"
              show-word-limit
            />
          </div>
        </div>

        <!-- 服务选择器 -->
        <van-popup v-model:show="showServicePicker" position="bottom">
          <van-picker
            :columns="serviceOptions"
            @confirm="onServiceConfirm"
            @cancel="showServicePicker = false"
          />
        </van-popup>

        <!-- 底部按钮 -->
        <div class="popup-footer">
          <van-button round size="large" class="btn-cancel" @click="closeModifyPopup">
            取消
          </van-button>
          <van-button
            round
            size="large"
            type="primary"
            class="btn-submit"
            :loading="modifyLoading"
            @click="submitModifyRequest"
          >
            提交申请
          </van-button>
        </div>
      </div>
    </van-popup>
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

.stat-num.progress {
  color: var(--xh-primary);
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

.timeline-dot.dot-modifying {
  background: #ff9f43;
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

.status-tag.status-modifying {
  background: rgba(255, 159, 67, 0.1);
  color: #ff9f43;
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

/* 申请修改弹窗 */
.modify-popup {
  background: #f7f8fa;
  padding-bottom: env(safe-area-inset-bottom);
}

.popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #fff;
  border-bottom: 1px solid #ebedf0;
}

.popup-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
}

.popup-content {
  padding: 16px;
  max-height: 60vh;
  overflow-y: auto;
}

.form-section {
  margin-bottom: 16px;
  background: #fff;
  border-radius: 8px;
  padding: 12px;
}

.form-label {
  font-size: 14px;
  color: #646566;
  margin-bottom: 10px;
}

.form-label.required {
  font-weight: 500;
}

.required-star {
  color: #ee0a24;
}

.original-info {
  background: #f7f8fa;
  border-radius: 6px;
  padding: 10px 12px;
}

.info-item {
  display: flex;
  font-size: 13px;
  margin-bottom: 4px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-label {
  color: #969799;
  flex-shrink: 0;
}

.info-value {
  color: #323233;
}

.popup-footer {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-top: 1px solid #ebedf0;
}

.btn-cancel {
  flex: 1;
  background: #f2f3f5 !important;
  border: none !important;
  color: #646566 !important;
}

.btn-submit {
  flex: 1;
  background: linear-gradient(135deg, #ff6b81, #ff8e9e) !important;
  border: none !important;
}

.btn-modify {
  border-color: #ff6b81 !important;
  color: #ff6b81 !important;
  font-size: 13px;
}
</style>
