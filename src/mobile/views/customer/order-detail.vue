<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCustomerOrderStore } from '@mobile/store/customer-order'
import { showToast, showConfirmDialog } from 'vant'
import XhNavBar from '@mobile/components/XhNavBar.vue'

const router = useRouter()
const route = useRoute()
const orderStore = useCustomerOrderStore()

// 从路由获取订单ID并查找数据
const orderId = computed(() => route.params.id as string)
const orderData = computed(() => {
  return orderStore.getOrderById(orderId.value)
})

// 评价弹窗
const showReviewPopup = ref(false)
const reviewForm = ref({
  serviceRating: 5,
  skillRating: 5,
  content: '',
})

// 修改订单弹窗
const showModifyPopup = ref(false)
const modifyType = ref('time')
const modifyNewTime = ref('')
const modifyNewService = ref('')
const modifyRemark = ref('')
const modifyOtherContent = ref('')
const modifyReason = ref('')
const modifyLoading = ref(false)
const showServicePicker = ref(false)

const modifyTypeOptions = [
  { text: '修改时间', value: 'time' },
  { text: '修改服务项目', value: 'service' },
  { text: '其他', value: 'other' },
]

const serviceOptions = [
  { text: '深层清洁', value: '深层清洁' },
  { text: '肩颈SPA', value: '肩颈SPA' },
  { text: '玻尿酸补水', value: '玻尿酸补水' },
  { text: '面部护理', value: '面部护理' },
  { text: '精油按摩', value: '精油按摩' },
]

const onServiceConfirm = ({ selectedOptions }: { selectedOptions: Array<{ text: string; value: string }> }) => {
  if (selectedOptions && selectedOptions.length > 0) {
    modifyNewService.value = selectedOptions[0].text
  }
  showServicePicker.value = false
}

const openModifyPopup = () => {
  if (!orderData.value) return
  modifyType.value = 'time'
  modifyNewTime.value = orderData.value.appointmentTime
  modifyNewService.value = orderData.value.serviceName
  modifyRemark.value = orderData.value.remark || ''
  modifyOtherContent.value = ''
  modifyReason.value = ''
  showModifyPopup.value = true
}

const closeModifyPopup = () => {
  showModifyPopup.value = false
}

const modifyOrderDirect = async () => {
  modifyLoading.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 800))
    const newValue =
      modifyType.value === 'time'
        ? modifyNewTime.value
        : modifyType.value === 'service'
          ? modifyNewService.value
          : modifyOtherContent.value
    orderStore.modifyOrder(orderId.value, modifyType.value, newValue, modifyRemark.value)
    if (modifyRemark.value !== (orderData.value?.remark || '')) {
      orderStore.updateOrderRemark(orderId.value, modifyRemark.value)
    }
    showToast('修改成功！')
    closeModifyPopup()
  } finally {
    modifyLoading.value = false
  }
}

// 获取状态配置
const getStatusConfig = (status: string) => {
  const configMap: Record<string, { icon: string; text: string; color: string; bgColor: string }> = {
    pending_payment: { icon: 'balance-o', text: '待付款', color: '#ff976a', bgColor: 'rgba(255, 151, 106, 0.1)' },
    pending_service: { icon: 'clock-o', text: '待服务', color: '#ff6b81', bgColor: 'rgba(255, 107, 129, 0.1)' },
    in_service: { icon: 'play-circle-o', text: '进行中', color: '#ff9f43', bgColor: 'rgba(255, 159, 67, 0.1)' },
    completed: { icon: 'passed', text: '已完成', color: '#07c160', bgColor: 'rgba(7, 193, 96, 0.1)' },
    cancelled: { icon: 'close', text: '已取消', color: '#999', bgColor: 'rgba(153, 153, 153, 0.1)' },
  }
  return configMap[status] || configMap.pending_service
}

const statusConfig = computed(() =>
  orderData.value ? getStatusConfig(orderData.value.status) : getStatusConfig('pending_service')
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

// 获取修改状态文字和样式
const getModifyStatusText = (status: string) => {
  const map: Record<string, { text: string; color: string }> = {
    pending: { text: '待审核', color: '#ff976a' },
    approved: { text: '已通过', color: '#07c160' },
    rejected: { text: '已驳回', color: '#999' },
  }
  return map[status] || { text: status, color: '#999' }
}

// 返回
const handleBack = () => {
  router.back()
}

// 取消订单
const cancelOrder = async () => {
  if (!orderData.value) return
  try {
    await showConfirmDialog({
      title: '确认取消',
      message: `确定取消【${orderData.value.serviceName}】的预约吗？`,
      confirmButtonColor: '#ff6b81',
    })
    orderStore.cancelOrder(orderId.value)
    showToast('已取消预约')
  } catch {
    // 用户取消
  }
}

// 去支付
const goToPay = () => {
  if (!orderData.value) return
  showToast(`即将跳转到支付页面，订单号：${orderData.value.id}`)
}

// 再次预约
const rebook = () => {
  if (!orderData.value) return
  showToast(`即将预约【${orderData.value.serviceName}】`)
  router.push('/customer/booking')
}

// 打开评价弹窗
const openReviewPopup = () => {
  reviewForm.value = { serviceRating: 5, skillRating: 5, content: '' }
  showReviewPopup.value = true
}

// 提交评价
const submitReview = () => {
  if (!reviewForm.value.serviceRating) {
    showToast('请评分服务态度')
    return
  }
  if (!reviewForm.value.skillRating) {
    showToast('请评分专业技能')
    return
  }
  if (!reviewForm.value.content.trim()) {
    showToast('请输入评价内容')
    return
  }
  orderStore.markReviewed(orderId.value)
  showReviewPopup.value = false
  showToast('评价成功，感谢您的反馈！')
}
</script>

<template>
  <div class="detail-page">
    <!-- 顶部导航 -->
    <XhNavBar title="订单详情" @click-left="handleBack" />

    <!-- 找不到订单 -->
    <van-empty v-if="!orderData" description="未找到该订单" />

    <template v-else>
    <!-- 状态卡片 -->
    <div class="status-section">
      <div class="status-card">
        <div class="status-content">
          <div
            class="status-icon-wrapper"
            :style="{ background: statusConfig.bgColor }"
          >
            <van-icon :name="statusConfig.icon" :color="statusConfig.color" size="48" />
          </div>
          <div class="status-text">{{ statusConfig.text }}</div>
          <div class="order-no">订单号：{{ orderData.id }}</div>
        </div>
      </div>
    </div>

    <!-- 服务信息卡片 -->
    <div class="card-section">
      <div class="info-card">
        <div class="card-title">服务信息</div>
        <div class="service-info">
          <img
            :src="orderData.serviceImage"
            :alt="orderData.serviceName"
            class="service-image"
          />
          <div class="service-details">
            <div class="service-name">{{ orderData.serviceName }}</div>
            <div class="beautician-row">
              <img :src="orderData.beauticianAvatar" class="beautician-avatar" />
              <span>{{ orderData.beauticianName }}</span>
            </div>
            <div class="book-time">
              <van-icon name="clock-o" size="12" />
              {{ orderData.appointmentDate }} {{ orderData.appointmentTime }}
            </div>
          </div>
        </div>
        <!-- 时间修改对比 -->
        <template v-if="orderData.modifyRecords.length > 0">
          <div class="modify-time-compare">
            <div class="time-row">
              <span class="time-label">原预约时间</span>
              <span class="time-value">{{ orderData.appointmentDate }} {{ orderData.modifyRecords[0]?.originalValue }}</span>
            </div>
            <div class="modify-arrow">
              <van-icon name="arrow-down" size="14" color="#ff9f43" />
            </div>
            <div class="time-row new-time">
              <span class="time-label">申请修改为</span>
              <span class="time-value highlight">{{ orderData.appointmentDate }} {{ orderData.modifyRecords[0]?.newValue }}</span>
            </div>
          </div>
        </template>
        <div class="price-row">
          <span class="price-label">应付金额</span>
          <span class="price-value">¥{{ orderData.price }}</span>
        </div>
      </div>
    </div>

    <!-- 顾客备注 -->
    <div v-if="orderData.remark" class="card-section">
      <div class="info-card">
        <div class="card-title">我的备注</div>
        <div class="remark-content">
          <van-icon name="info-o" size="14" color="#ff976a" />
          <span>{{ orderData.remark }}</span>
        </div>
      </div>
    </div>

    <!-- 修改记录 -->
    <div v-if="orderData.modifyRecords.length > 0" class="card-section">
      <div class="info-card">
        <div class="card-title">修改记录</div>
        <div class="modify-timeline">
          <div
            v-for="record in orderData.modifyRecords"
            :key="record.id"
            class="timeline-item"
          >
            <div class="timeline-dot" :class="record.status"></div>
            <div class="timeline-content">
              <div class="timeline-header">
                <span class="timeline-type">{{ getModifyTypeText(record.type) }}</span>
                <van-tag :color="getModifyStatusText(record.status).color" plain>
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
      </div>
    </div>

    <!-- 订单信息 -->
    <div class="card-section">
      <div class="info-card">
        <div class="card-title">订单信息</div>
        <div class="meta-info">
          <div class="meta-item">
            <span class="meta-label">下单时间</span>
            <span class="meta-value">{{ orderData.createTime }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部操作栏 -->
    <div class="bottom-action-bar">
      <!-- 待付款 -->
      <template v-if="orderData.status === 'pending_payment'">
        <van-button round size="large" plain class="btn-cancel" @click="cancelOrder">
          取消订单
        </van-button>
        <van-button round size="large" type="primary" class="btn-pay" @click="goToPay">
          去支付
        </van-button>
      </template>
      <!-- 待服务 -->
      <template v-else-if="orderData.status === 'pending_service'">
        <van-button round size="large" plain class="btn-cancel" @click="cancelOrder">
          取消预约
        </van-button>
        <van-button round size="large" plain class="btn-modify" @click="openModifyPopup">
          修改订单
        </van-button>
      </template>
      <!-- 进行中 -->
      <template v-else-if="orderData.status === 'in_service'">
        <van-button round size="large" plain disabled class="btn-disabled">
          服务进行中，请耐心等待
        </van-button>
      </template>
      <!-- 已完成 -->
      <template v-else-if="orderData.status === 'completed'">
        <van-button round size="large" plain class="btn-rebook" @click="rebook">
          再次预约
        </van-button>
        <van-button
          v-if="!orderData.isReviewed"
          round
          size="large"
          type="primary"
          class="btn-review"
          @click="openReviewPopup"
        >
          评价
        </van-button>
        <van-button
          v-else
          round
          size="large"
          plain
          disabled
          class="btn-disabled"
        >
          已评价
        </van-button>
      </template>
      <!-- 已取消 -->
      <template v-else-if="orderData.status === 'cancelled'">
        <van-button round size="large" plain class="btn-rebook" @click="rebook">
          再次预约
        </van-button>
        <van-button round size="large" plain class="btn-delete" @click="orderStore.deleteOrder(orderId); router.back()">
          删除订单
        </van-button>
      </template>
    </div>

    <!-- 修改订单弹窗 -->
    <van-popup
      v-model:show="showModifyPopup"
      position="bottom"
      round
      :style="{ maxHeight: '85vh' }"
    >
      <div class="modify-popup">
        <div class="popup-header">
          <span class="popup-title">修改订单</span>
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
            <div class="form-label">原订单信息</div>
            <div class="original-info">
              <div class="info-item">
                <span class="info-label">服务项目：</span>
                <span class="info-value">{{ orderData?.serviceName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">预约时间：</span>
                <span class="info-value">{{ orderData?.appointmentDate }} {{ orderData?.appointmentTime }}</span>
              </div>
            </div>
          </div>

          <!-- 新信息输入 -->
          <div class="form-section">
            <div class="form-label">
              {{ modifyType === 'time' ? '新预约时间' : '修改内容' }}
            </div>
            <van-field
              v-if="modifyType === 'time'"
              v-model="modifyNewTime"
              type="textarea"
              rows="1"
              autosize
              placeholder="请输入新预约时间，如 15:00"
            />
            <van-field
              v-else-if="modifyType === 'service'"
              v-model="modifyNewService"
              is-link
              readonly
              placeholder="请选择新服务项目"
              @click="showServicePicker = true"
            />
            <van-field
              v-else
              v-model="modifyOtherContent"
              type="textarea"
              rows="2"
              autosize
              placeholder="请详细说明修改内容"
            />
          </div>

          <!-- 备注 -->
          <div class="form-section">
            <div class="form-label">备注（选填）</div>
            <van-field
              v-model="modifyRemark"
              type="textarea"
              rows="2"
              autosize
              placeholder="如有特殊需求请备注，如：对光敏感、过敏体质等"
              maxlength="100"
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
            @click="modifyOrderDirect"
          >
            确认修改
          </van-button>
        </div>
      </div>
    </van-popup>

    <!-- 评价弹窗 -->
    <van-popup
      v-model:show="showReviewPopup"
      round
      position="bottom"
      :style="{ height: '70%' }"
    >
      <div class="review-popup">
        <div class="popup-header">
          <span>服务评价</span>
          <van-icon name="cross" size="20" @click="showReviewPopup = false" />
        </div>

        <div v-if="orderData" class="service-info">
          <img :src="orderData.serviceImage" class="review-service-img" />
          <div class="review-service-detail">
            <div class="review-service-name">{{ orderData.serviceName }}</div>
            <div class="review-beautician">{{ orderData.beauticianName }}</div>
          </div>
        </div>

        <div class="rating-section">
          <div class="rating-label">服务态度</div>
          <van-rate v-model="reviewForm.serviceRating" color="#ff6b81" size="24" />
        </div>

        <div class="rating-section">
          <div class="rating-label">专业技能</div>
          <van-rate v-model="reviewForm.skillRating" color="#ff6b81" size="24" />
        </div>

        <div class="review-textarea">
          <van-field
            v-model="reviewForm.content"
            type="textarea"
            placeholder="说说您的体验感受，帮助我们做得更好..."
            rows="4"
            maxlength="200"
            show-word-limit
            autosize
          />
        </div>

        <van-button
          type="primary"
          block
          round
          class="submit-review-btn"
          @click="submitReview"
        >
          提交评价
        </van-button>
      </div>
    </van-popup>
    </template>

    <!-- 底部占位 -->
    <div class="bottom-placeholder"></div>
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

.status-card {
  background: linear-gradient(135deg, #ff6b81 0%, #ff8e9e 100%);
  border-radius: 16px;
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
  padding: 12px 16px 0;
}

.info-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

/* 服务信息 */
.service-info {
  display: flex;
  gap: 12px;
  margin-bottom: 14px;
}

.service-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
  background: #f5f5f5;
  flex-shrink: 0;
}

.service-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
}

.service-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.beautician-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #666;
}

.beautician-avatar {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  object-fit: cover;
}

.book-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
}

/* 时间修改对比 */
.modify-time-compare {
  background: #f7f8fa;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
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

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.price-label {
  font-size: 14px;
  color: #666;
}

.price-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--xh-primary);
}

/* 顾客备注 */
.remark-content {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  background: rgba(255, 150, 106, 0.1);
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 13px;
  color: #ff976a;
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

/* 订单信息 */
.meta-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.meta-item {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.meta-label {
  color: #999;
}

.meta-value {
  color: #666;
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

.btn-cancel {
  flex: 1;
  border-color: #ddd !important;
  color: #666 !important;
}

.btn-pay {
  flex: 1;
  background: linear-gradient(135deg, #ff6b81, #ff8e9e) !important;
  border: none !important;
}

.btn-rebook {
  flex: 1;
  border-color: var(--xh-primary) !important;
  color: var(--xh-primary) !important;
}

.btn-review {
  flex: 1;
  background: linear-gradient(135deg, #ff6b81, #ff8e9e) !important;
  border: none !important;
}

.btn-delete {
  flex: 1;
  border-color: #ddd !important;
  color: #999 !important;
}

.btn-disabled {
  flex: 1;
  background: #f5f5f5 !important;
  border: none !important;
  color: #999 !important;
  font-size: 13px;
}

/* 底部占位 */
.bottom-placeholder {
  height: 80px;
}

/* 评价弹窗 */
.review-popup {
  height: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.popup-header .van-icon {
  cursor: pointer;
  color: #999;
}

.review-popup .service-info {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: #f9f9f9;
  border-radius: 12px;
  margin-bottom: 20px;
}

.review-service-img {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
}

.review-service-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}

.review-service-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.review-beautician {
  font-size: 12px;
  color: #666;
}

.rating-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.rating-label {
  font-size: 14px;
  color: #333;
}

.review-textarea {
  flex: 1;
  margin-bottom: 16px;
}

:deep(.review-textarea .van-cell) {
  padding: 12px;
  background: #f9f9f9;
  border-radius: 12px;
}

:deep(.review-textarea .van-field__control) {
  font-size: 14px;
}

.submit-review-btn {
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%) !important;
  border: none !important;
}

/* 修改订单弹窗 */
.modify-popup {
  background: #f7f8fa;
  padding-bottom: env(safe-area-inset-bottom);
}

.modify-popup .popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #fff;
  border-bottom: 1px solid #ebedf0;
}

.modify-popup .popup-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
}

.modify-popup .popup-content {
  padding: 16px;
  max-height: 60vh;
  overflow-y: auto;
}

.modify-popup .form-section {
  margin-bottom: 16px;
  background: #fff;
  border-radius: 8px;
  padding: 12px;
}

.modify-popup .form-label {
  font-size: 14px;
  color: #646566;
  margin-bottom: 10px;
}

.modify-popup .form-label.required {
  font-weight: 500;
}

.modify-popup .required-star {
  color: #ee0a24;
}

.modify-popup .original-info {
  background: #f7f8fa;
  border-radius: 6px;
  padding: 10px 12px;
}

.modify-popup .info-item {
  display: flex;
  font-size: 13px;
  margin-bottom: 4px;
}

.modify-popup .info-item:last-child {
  margin-bottom: 0;
}

.modify-popup .info-label {
  color: #969799;
  flex-shrink: 0;
}

.modify-popup .info-value {
  color: #323233;
}

.modify-popup .popup-footer {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-top: 1px solid #ebedf0;
}

.modify-popup .btn-cancel {
  flex: 1;
  background: #f2f3f5 !important;
  border: none !important;
  color: #646566 !important;
}

.modify-popup .btn-submit {
  flex: 1;
  background: linear-gradient(135deg, #ff6b81, #ff8e9e) !important;
  border: none !important;
}

.btn-modify {
  flex: 1;
  border-color: #ff6b81 !important;
  color: #ff6b81 !important;
}
</style>
