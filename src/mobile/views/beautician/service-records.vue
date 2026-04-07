<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppointmentStore } from '@mobile/store/appointment'

const router = useRouter()
const appointmentStore = useAppointmentStore()

// 获取所有已完成且有服务记录的预约
const completedAppointments = computed(() => {
  return appointmentStore.appointments.filter(
    (apt) => apt.status === 'completed' && apt.serviceRecord
  )
})

// 返回
const handleBack = () => {
  router.back()
}
</script>

<template>
  <div class="records-page">
    <!-- 顶部导航 -->
    <div class="page-header">
      <div class="header-left" @click="handleBack">
        <van-icon name="arrow-left" size="20" color="#333" />
      </div>
      <div class="header-title">服务记录</div>
      <div class="header-right"></div>
    </div>

    <!-- 空状态 -->
    <van-empty
      v-if="completedAppointments.length === 0"
      description="暂无服务记录"
      class="empty-state"
    >
      <template #image>
        <img
          src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=200&h=200&fit=crop"
          alt=""
          class="empty-image"
        />
      </template>
    </van-empty>

    <!-- 服务记录列表 -->
    <div v-else class="records-list">
      <div
        v-for="apt in completedAppointments"
        :key="apt.id"
        class="record-card"
      >
        <!-- 头部信息 -->
        <div class="record-header">
          <div class="customer-info">
            <img
              :src="apt.customerAvatar"
              :alt="apt.customerName"
              class="customer-avatar"
            />
            <div class="customer-detail">
              <div class="customer-name">{{ apt.customerName }}</div>
              <div class="service-name">
                <van-icon name="gift-o" size="12" color="#ff6b81" />
                {{ apt.serviceName }}
              </div>
            </div>
          </div>
          <div class="record-date">
            <van-icon name="clock-o" size="12" color="#999" />
            {{ apt.serviceRecord?.createdAt }}
          </div>
        </div>

        <!-- 记录内容 -->
        <div class="record-content">
          <!-- 实际服务时长 -->
          <div class="record-item">
            <span class="record-label">实际服务时长</span>
            <span class="record-value highlight">{{ apt.serviceRecord?.actualDuration }} 分钟</span>
          </div>

          <!-- 使用产品 -->
          <div v-if="apt.serviceRecord?.usedProducts" class="record-item">
            <span class="record-label">使用产品</span>
            <span class="record-value">{{ apt.serviceRecord?.usedProducts }}</span>
          </div>

          <!-- 皮肤状况 -->
          <div class="record-item">
            <span class="record-label">顾客皮肤状况</span>
            <van-tag :type="apt.serviceRecord?.skinCondition === '正常' ? 'success' : 'warning'" plain size="small">
              {{ apt.serviceRecord?.skinCondition }}
            </van-tag>
          </div>

          <!-- 服务备注 -->
          <div v-if="apt.serviceRecord?.remark" class="record-item remark">
            <span class="record-label">服务备注</span>
            <span class="record-value remark-text">{{ apt.serviceRecord?.remark }}</span>
          </div>

          <!-- 下次服务建议 -->
          <div v-if="apt.serviceRecord?.nextSuggestion" class="record-item suggestion">
            <van-icon name="bulikele" size="14" color="#ff976a" />
            <span class="suggestion-text">{{ apt.serviceRecord?.nextSuggestion }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部占位 -->
    <div class="bottom-placeholder"></div>
  </div>
</template>

<style scoped>
.records-page {
  min-height: 100vh;
  background: var(--xh-bg);
  padding-top: 44px;
  box-sizing: border-box;
}

/* 顶部导航 */
.page-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 44px;
  padding: 0 16px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  z-index: 100;
}

.header-left,
.header-right {
  min-width: 60px;
  display: flex;
  align-items: center;
  cursor: pointer;
}

.header-title {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  text-align: center;
}

/* 空状态 */
.empty-state {
  padding-top: 100px;
}

.empty-image {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
}

/* 记录列表 */
.records-list {
  padding: 16px;
}

.record-card {
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

/* 头部信息 */
.record-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-bottom: 14px;
  border-bottom: 1px solid #f5f5f5;
  margin-bottom: 14px;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.customer-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.customer-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.customer-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.service-name {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #666;
}

.record-date {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
}

/* 记录内容 */
.record-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.record-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.record-label {
  font-size: 13px;
  color: #999;
  flex-shrink: 0;
  min-width: 84px;
}

.record-value {
  font-size: 13px;
  color: #333;
  flex: 1;
}

.record-value.highlight {
  color: var(--xh-primary);
  font-weight: 600;
}

.record-item.remark {
  flex-direction: column;
  gap: 6px;
}

.remark-text {
  background: #f7f8fa;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 13px;
  color: #666;
  line-height: 1.5;
}

.record-item.suggestion {
  background: rgba(255, 150, 106, 0.08);
  padding: 10px 12px;
  border-radius: 8px;
  margin-top: 4px;
}

.suggestion-text {
  font-size: 13px;
  color: #ff976a;
  line-height: 1.4;
}

/* 底部占位 */
.bottom-placeholder {
  height: 20px;
}
</style>
