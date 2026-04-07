<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppointmentStore } from '@mobile/store/appointment'
import { showToast, showConfirmDialog } from 'vant'
import XhNavBar from '@mobile/components/XhNavBar.vue'
import XhCard from '@mobile/components/XhCard.vue'

const router = useRouter()
const route = useRoute()
const appointmentStore = useAppointmentStore()

// 从路由获取预约ID并查找数据
const appointmentId = computed(() => route.params.id as string)
const appointmentData = computed(() => {
  const data = appointmentStore.getAppointmentById(appointmentId.value)
  if (!data) {
    return null
  }
  return data
})

// 获取状态配置
const getStatusConfig = (status: string) => {
  const configMap: Record<string, { icon: string; text: string; color: string; bgColor: string }> = {
    pending_confirm: { icon: 'clock-o', text: '待确认', color: '#ff9f43', bgColor: 'rgba(255, 159, 67, 0.1)' },
    confirmed: { icon: 'play-circle-o', text: '待服务', color: '#ff6b81', bgColor: 'rgba(255, 107, 129, 0.1)' },
    completed: { icon: 'passed', text: '已完成', color: '#07c160', bgColor: 'rgba(7, 193, 96, 0.1)' },
    cancelled: { icon: 'close', text: '已取消', color: '#999', bgColor: 'rgba(153, 153, 153, 0.1)' },
  }
  return configMap[status] || configMap.pending_confirm
}

const statusConfig = computed(() =>
  appointmentData.value ? getStatusConfig(appointmentData.value.status) : getStatusConfig('pending_confirm')
)

// 获取修改类型文字
const getModifyTypeText = (type: string) => {
  const map: Record<string, string> = {
    time: '修改时间',
    service: '修改服务项目',
    other: '其他',
  }
  return map[type] || type
}

// 获取修改状态文字和颜色
const getModifyStatusText = (status: string) => {
  const map: Record<string, { text: string; color: string }> = {
    pending: { text: '待审核', color: '#ff9f43' },
    approved: { text: '已通过', color: '#07c160' },
    rejected: { text: '已驳回', color: '#ee0a24' },
  }
  return map[status] || { text: status, color: '#999' }
}

// 返回
const handleBack = () => {
  router.back()
}

// 确认预约
const confirmAppointment = async () => {
  if (!appointmentData.value) return
  try {
    await showConfirmDialog({
      title: '确认预约',
      message: `确认接受「${appointmentData.value.customerName}」的「${appointmentData.value.serviceName}」预约？`,
      confirmButtonColor: '#07c160',
    })
    appointmentStore.updateStatus(appointmentData.value.id, 'confirmed')
    showToast('已确认预约，祝您服务顺利！')
  } catch {
    // 用户取消
  }
}

// 跳转到填写服务记录页
const goToServiceRecordForm = () => {
  if (!appointmentData.value) return
  router.push(`/beautician/service-record-form/${appointmentData.value.id}`)
}
</script>

<template>
  <div class="detail-page">
    <!-- 顶部导航 -->
    <XhNavBar title="预约详情" @click-left="handleBack" />

    <!-- 找不到预约 -->
    <van-empty v-if="!appointmentData" description="未找到该预约" />

    <template v-else>
    <!-- 状态卡片 -->
    <div class="status-section">
      <XhCard :padding="true" :margin="false" class="status-card">
        <div class="status-content">
          <div
            class="status-icon-wrapper"
            :style="{ background: statusConfig.bgColor }"
          >
            <van-icon :name="statusConfig.icon" :color="statusConfig.color" size="48" />
          </div>
          <div class="status-text">{{ statusConfig.text }}</div>
          <div class="order-no">预约单号：{{ appointmentData.orderNo }}</div>
        </div>
      </XhCard>
    </div>

    <!-- 顾客信息卡片 -->
    <div class="card-section">
      <XhCard :padding="true" :margin="false">
        <div class="card-title">顾客信息</div>
        <div class="customer-info">
          <img
            :src="appointmentData.customerAvatar"
            :alt="appointmentData.customerName"
            class="customer-avatar"
          />
          <div class="customer-details">
            <div class="customer-name">{{ appointmentData.customerName }}</div>
            <div class="customer-phone">{{ appointmentData.customerPhone }}</div>
          </div>
        </div>
        <div class="info-list">
          <div class="info-item">
            <van-icon name="calendar-o" size="16" color="#999" />
            <span>这是该顾客第{{ appointmentData.historyCount }}次预约</span>
          </div>
          <div class="info-item">
            <van-icon name="clock-o" size="16" color="#999" />
            <span>上次服务：{{ appointmentData.lastService }}</span>
          </div>
          <div v-if="appointmentData.remark" class="info-item remark">
            <van-icon name="info-o" size="16" color="#ff976a" />
            <span>顾客备注：{{ appointmentData.remark }}</span>
          </div>
        </div>
      </XhCard>
    </div>

    <!-- 服务信息卡片 -->
    <div class="card-section">
      <XhCard :padding="true" :margin="false">
        <div class="card-title">服务信息</div>
        <div class="service-info">
          <img
            :src="appointmentData.serviceImage"
            :alt="appointmentData.serviceName"
            class="service-image"
          />
          <div class="service-details">
            <div class="service-name">{{ appointmentData.serviceName }}</div>
            <div class="service-meta">
              <span class="service-price">¥{{ appointmentData.servicePrice }}</span>
              <span class="service-duration">{{ appointmentData.duration }}分钟</span>
            </div>
          </div>
        </div>
        <!-- 预约时间 -->
        <div class="time-info">
          <div class="time-row">
            <span class="time-label">预约时间</span>
            <span class="time-value">{{ appointmentData.time }}</span>
          </div>
        </div>
      </XhCard>
    </div>

    <!-- 修改历史 -->
    <div v-if="appointmentData.modifyRecords.length > 0" class="card-section">
      <XhCard :padding="true" :margin="false">
        <div class="card-title">修改记录</div>
        <div class="modify-timeline">
          <div
            v-for="record in appointmentData.modifyRecords"
            :key="record.id"
            class="timeline-item"
          >
            <div class="timeline-dot" :class="record.status"></div>
            <div class="timeline-content">
              <div class="timeline-header">
                <span class="timeline-type">{{ getModifyTypeText(record.type) }}</span>
                <van-tag :color="getModifyStatusText(record.status).color" plain size="small">
                  {{ getModifyStatusText(record.status).text }}
                </van-tag>
              </div>
              <div class="timeline-body">
                <div class="timeline-values">
                  <span class="original">{{ record.originalValue }}</span>
                  <van-icon name="arrow" size="12" color="#999" />
                  <span class="new">{{ record.newValue }}</span>
                </div>
                <div class="timeline-reason">
                  <van-icon name="info-o" size="12" color="#999" />
                  原因：{{ record.reason }}
                </div>
                <div class="timeline-time">
                  <van-icon name="clock-o" size="12" color="#999" />
                  {{ record.createdAt }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </XhCard>
    </div>

    <!-- 服务记录卡片 -->
    <div v-if="appointmentData.status === 'completed' && appointmentData.serviceRecord" class="card-section">
      <XhCard :padding="true" :margin="false">
        <div class="card-title">服务记录</div>
        <div class="service-record-content">
          <div class="record-row">
            <span class="record-label">实际服务时长</span>
            <span class="record-value duration">{{ appointmentData.serviceRecord.actualDuration }} 分钟</span>
          </div>
          <div v-if="appointmentData.serviceRecord.usedProducts" class="record-row">
            <span class="record-label">使用产品</span>
            <span class="record-value">{{ appointmentData.serviceRecord.usedProducts }}</span>
          </div>
          <div class="record-row">
            <span class="record-label">顾客皮肤状况</span>
            <van-tag
              :type="appointmentData.serviceRecord.skinCondition === '正常' ? 'success' : 'warning'"
              plain
              size="small"
            >
              {{ appointmentData.serviceRecord.skinCondition }}
            </van-tag>
          </div>
          <div v-if="appointmentData.serviceRecord.remark" class="record-row remark">
            <span class="record-label">服务备注</span>
            <div class="remark-content">{{ appointmentData.serviceRecord.remark }}</div>
          </div>
          <div v-if="appointmentData.serviceRecord.nextSuggestion" class="suggestion-row">
            <van-icon name="bulikele" size="14" color="#ff976a" />
            <span>{{ appointmentData.serviceRecord.nextSuggestion }}</span>
          </div>
          <div class="record-time">
            <van-icon name="clock-o" size="12" color="#999" />
            记录时间：{{ appointmentData.serviceRecord.createdAt }}
          </div>
        </div>
      </XhCard>
    </div>

    <!-- 底部操作栏 -->
    <div class="bottom-action-bar">
      <template v-if="appointmentData.status === 'pending_confirm'">
        <van-button round size="large" type="success" class="btn-confirm" @click="confirmAppointment">
          确认预约
        </van-button>
      </template>
      <template v-else-if="appointmentData.status === 'confirmed'">
        <van-button round size="large" type="primary" class="btn-record" @click="goToServiceRecordForm">
          填写服务记录
        </van-button>
      </template>
      <template v-else-if="appointmentData.status === 'completed'">
        <van-button round size="large" plain disabled class="btn-disabled">
          服务已完成
        </van-button>
      </template>
      <template v-else-if="appointmentData.status === 'cancelled'">
        <van-button round size="large" plain disabled class="btn-disabled">
          预约已取消
        </van-button>
      </template>
    </div>

    <!-- 底部占位 -->
    <div class="bottom-placeholder"></div>
    </template>
  </div>
</template>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: var(--xh-bg);
  padding-top: 44px;
  box-sizing: border-box;
}

/* 状态卡片 */
.status-section {
  padding: 16px 16px 0;
}

:deep(.status-card) {
  background: linear-gradient(135deg, #ff6b81 0%, #ff8e9e 100%);
  box-shadow: 0 4px 16px rgba(255, 107, 129, 0.2);
}

.status-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
  color: #fff;
}

.status-icon-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.status-text {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 8px;
}

.order-no {
  font-size: 12px;
  opacity: 0.8;
}

/* 卡片通用 */
.card-section {
  padding: 0 16px;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

/* 顾客信息 */
.customer-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.customer-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
  background: #f5f5f5;
}

.customer-details {
  flex: 1;
}

.customer-name {
  font-size: 17px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.customer-phone {
  font-size: 13px;
  color: #999;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #666;
}

.info-item.remark {
  background: rgba(255, 150, 106, 0.1);
  padding: 8px 10px;
  border-radius: 6px;
  color: #ff976a;
}

/* 服务信息 */
.service-info {
  display: flex;
  gap: 12px;
  margin-bottom: 14px;
}

.service-image {
  width: 80px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
  background: #f5f5f5;
}

.service-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.service-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 6px;
}

.service-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.service-price {
  font-size: 16px;
  font-weight: 700;
  color: var(--xh-primary);
}

.service-duration {
  font-size: 12px;
  color: #999;
}

.time-info {
  background: #f7f8fa;
  border-radius: 8px;
  padding: 12px;
}

.time-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.time-label {
  font-size: 13px;
  color: #999;
}

.time-value {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.time-value.highlight {
  color: #ff9f43;
}

.new-time {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #e8e8e8;
}

.modify-arrow {
  display: flex;
  justify-content: center;
  padding: 4px 0;
}

/* 修改记录 */
.modify-timeline {
  display: flex;
  flex-direction: column;
}

.timeline-item {
  display: flex;
  gap: 12px;
  padding-bottom: 16px;
  position: relative;
}

.timeline-item:not(:last-child)::before {
  content: '';
  position: absolute;
  left: 5px;
  top: 16px;
  bottom: 0;
  width: 2px;
  background: #e8e8e8;
}

.timeline-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #ddd;
  flex-shrink: 0;
  margin-top: 4px;
  position: relative;
  z-index: 1;
}

.timeline-dot.pending {
  background: #ff9f43;
}

.timeline-dot.approved {
  background: #07c160;
}

.timeline-dot.rejected {
  background: #ee0a24;
}

.timeline-content {
  flex: 1;
}

.timeline-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.timeline-type {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.timeline-body {
  background: #f7f8fa;
  border-radius: 8px;
  padding: 10px 12px;
}

.timeline-values {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.timeline-values .original {
  font-size: 13px;
  color: #999;
  text-decoration: line-through;
}

.timeline-values .new {
  font-size: 14px;
  font-weight: 600;
  color: #ff9f43;
}

.timeline-reason {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.timeline-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #999;
}

/* 底部操作栏 */
.bottom-action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.06);
  z-index: 100;
}

.btn-modify {
  flex: 1;
  border-color: #ff6b81 !important;
  color: #ff6b81 !important;
}

.btn-start {
  flex: 1;
  background: linear-gradient(135deg, #ff6b81, #ff8e9e) !important;
  border: none !important;
}

.btn-complete {
  flex: 1;
  background: #07c160 !important;
  border: none !important;
}

.btn-review {
  flex: 1;
  border-color: #ddd !important;
  color: #666 !important;
}

.btn-disabled {
  flex: 1;
  background: #f5f5f5 !important;
  border: none !important;
  color: #999 !important;
  font-size: 13px;
}

.btn-confirm {
  flex: 1;
  background: #07c160 !important;
  border: none !important;
  color: #fff !important;
  font-size: 15px;
  font-weight: 600;
}

.btn-record {
  flex: 1;
  background: linear-gradient(135deg, #ff6b81, #ff8e9e) !important;
  border: none !important;
  color: #fff !important;
  font-size: 15px;
  font-weight: 600;
}

/* 底部占位 */
.bottom-placeholder {
  height: 80px;
}
</style>
