<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCustomerOrderStore } from '@mobile/store/customer-order'
import { storeToRefs } from 'pinia'
import { showToast, showConfirmDialog } from 'vant'

const router = useRouter()
const orderStore = useCustomerOrderStore()
const { filteredOrders } = storeToRefs(orderStore)
const { activeTab } = storeToRefs(orderStore)

const tabs = ['全部', '进行中', '已完成']

// 下拉刷新
const refreshing = ref(false)
const onRefresh = () => {
  setTimeout(() => {
    refreshing.value = false
    showToast('刷新成功')
  }, 1000)
}

// 取消订单
const cancelOrder = async (id: string, serviceName: string) => {
  try {
    await showConfirmDialog({
      title: '确认取消',
      message: `确定取消【${serviceName}】的预约吗？`,
      confirmButtonColor: '#ff6b81',
    })
    orderStore.cancelOrder(id)
    showToast('已取消预约')
  } catch {
    // 用户取消
  }
}

// 去支付
const goToPay = (id: string) => {
  showToast(`即将跳转到支付页面，订单号：${id}`)
}

// 打开评价弹窗
const showReviewPopup = ref(false)
const currentOrderForReview = ref<any>(null)
const reviewForm = ref({ serviceRating: 5, skillRating: 5, content: '' })
const openReviewPopup = (order: any) => {
  currentOrderForReview.value = order
  reviewForm.value = { serviceRating: 5, skillRating: 5, content: '' }
  showReviewPopup.value = true
}

// 提交评价
const submitReview = () => {
  if (!reviewForm.value.serviceRating) { showToast('请评分服务态度'); return }
  if (!reviewForm.value.skillRating) { showToast('请评分专业技能'); return }
  if (!reviewForm.value.content.trim()) { showToast('请输入评价内容'); return }
  if (currentOrderForReview.value) {
    orderStore.markReviewed(currentOrderForReview.value.id)
  }
  showReviewPopup.value = false
  showToast('评价成功，感谢您的反馈！')
}

// 删除订单
const deleteOrder = async (id: string) => {
  try {
    await showConfirmDialog({
      title: '确认删除',
      message: '确定删除该订单吗？删除后不可恢复。',
      confirmButtonColor: '#ff6b81',
    })
    orderStore.deleteOrder(id)
    showToast('订单已删除')
  } catch {}
}

// 再次预约
const rebook = (serviceName: string) => {
  showToast(`即将预约【${serviceName}】`)
  router.push('/customer/booking')
}

// 跳转到订单详情
const goToDetail = (id: string) => {
  router.push(`/customer/order/${id}`)
}

// ========== 申请修改弹窗 ==========
const showModifyPopup = ref(false)
const currentModifyOrder = ref<any>(null)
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

const openModifyPopup = (order: any) => {
  currentModifyOrder.value = order
  modifyType.value = 'time'
  modifyNewTime.value = order.appointmentTime
  modifyNewService.value = order.serviceName
  modifyRemark.value = order.remark || ''
  modifyOtherContent.value = ''
  modifyReason.value = ''
  showModifyPopup.value = true
}

const closeModifyPopup = () => {
  showModifyPopup.value = false
  currentModifyOrder.value = null
}

const modifyOrderDirect = async () => {
  if (!currentModifyOrder.value) return

  modifyLoading.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 800))
    const newValue =
      modifyType.value === 'time'
        ? modifyNewTime.value
        : modifyType.value === 'service'
          ? modifyNewService.value
          : modifyOtherContent.value
    orderStore.modifyOrder(currentModifyOrder.value.id, modifyType.value, newValue, modifyRemark.value)
    // 如果备注有更新，同时更新订单备注
    if (modifyRemark.value !== (currentModifyOrder.value.remark || '')) {
      orderStore.updateOrderRemark(currentModifyOrder.value.id, modifyRemark.value)
    }
    showToast('修改成功！')
    closeModifyPopup()
  } finally {
    modifyLoading.value = false
  }
}

// 操作按钮点击
const handleAction = (order: any, action: string) => {
  switch (action) {
    case 'cancel':
      cancelOrder(order.id, order.serviceName)
      break
    case 'pay':
      goToPay(order.id)
      break
    case 'modify':
      openModifyPopup(order)
      break
    case 'review':
      openReviewPopup(order)
      break
    case 'delete':
      deleteOrder(order.id)
      break
    case 'rebook':
      rebook(order.serviceName)
      break
  }
}

// 状态文字和样式
const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending_payment: '待付款', pending_service: '待服务',
    in_service: '进行中', completed: '已完成', cancelled: '已取消',
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    pending_payment: 'status-pending', pending_service: 'status-pending',
    in_service: 'status-progress', completed: 'status-completed',
    cancelled: 'status-cancelled',
  }
  return map[status] || ''
}

const getActionButtons = (order: any) => {
  const buttons: { text: string; type: string; action: string }[] = []
  if (order.status === 'pending_payment') {
    buttons.push({ text: '取消', type: 'default', action: 'cancel' })
    buttons.push({ text: '去支付', type: 'primary', action: 'pay' })
    } else if (order.status === 'pending_service') {
    buttons.push({ text: '取消预约', type: 'default', action: 'cancel' })
    buttons.push({ text: '修改订单', type: 'default', action: 'modify' })
  } else if (order.status === 'in_service') {
    // 进行中无操作按钮
  } else if (order.status === 'completed' && !order.isReviewed) {
    buttons.push({ text: '评价', type: 'primary', action: 'review' })
    buttons.push({ text: '再次预约', type: 'default', action: 'rebook' })
  } else if (order.status === 'completed' && order.isReviewed) {
    buttons.push({ text: '再次预约', type: 'default', action: 'rebook' })
  } else if (order.status === 'cancelled') {
    buttons.push({ text: '删除订单', type: 'default', action: 'delete' })
    buttons.push({ text: '再次预约', type: 'primary', action: 'rebook' })
  }
  return buttons
}
</script>

<template>
  <div class="orders-page">
    <!-- 顶部导航 -->
    <div class="nav-bar">
      <div class="nav-back" @click="router.back()">
        <van-icon name="arrow-left" size="22" />
      </div>
      <div class="nav-title">我的订单</div>
      <div class="nav-right"></div>
    </div>

    <!-- Tab 标签 -->
    <div class="tabs-wrapper">
      <div
        v-for="(tab, index) in tabs"
        :key="tab"
        class="tab-item"
        :class="{ active: activeTab === index }"
        @click="activeTab = index"
      >
        {{ tab }}
        <div v-if="activeTab === index" class="tab-indicator"></div>
      </div>
    </div>

    <!-- 订单列表 -->
    <div class="orders-content">
      <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
        <!-- 空状态 -->
        <div v-if="filteredOrders.length === 0" class="empty-state">
          <van-icon name="orders-o" size="80" color="#ccc" />
          <div class="empty-text">暂无相关订单</div>
          <van-button round size="small" type="primary" @click="router.push('/customer/home')">
            去首页看看
          </van-button>
        </div>

        <!-- 订单卡片列表 -->
        <div v-else class="order-list">
          <div
            v-for="order in filteredOrders"
            :key="order.id"
            class="order-card"
            @click="goToDetail(order.id)"
          >
            <!-- 订单头部 -->
            <div class="order-header">
              <div class="order-status" :class="getStatusClass(order.status)">
                {{ getStatusText(order.status) }}
              </div>
              <div class="order-id">{{ order.id }}</div>
            </div>

            <!-- 订单主体 -->
            <div class="order-body">
              <img :src="order.serviceImage" :alt="order.serviceName" class="service-thumb" />
              <div class="service-info">
                <div class="service-name">{{ order.serviceName }}</div>
                <div class="beautician-row">
                  <img :src="order.beauticianAvatar" class="beautician-avatar" />
                  <span>{{ order.beauticianName }}</span>
                </div>
                <div class="book-time">
                  <van-icon name="clock-o" size="12" />
                  {{ order.appointmentDate }} {{ order.appointmentTime }}
                </div>
              </div>
            </div>

            <!-- 订单底部 -->
            <div class="order-footer" @click.stop>
              <div class="order-price">
                <span class="price-symbol">¥</span>
                <span class="price-value">{{ order.price }}</span>
              </div>
              <div class="order-actions">
                <van-button
                  v-for="btn in getActionButtons(order)"
                  :key="btn.action"
                  class="action-btn"
                  :class="btn.type === 'primary' ? 'action-primary' : 'action-default'"
                  plain
                  round
                  size="small"
                  @click="handleAction(order, btn.action)"
                >
                  {{ btn.text }}
                </van-button>
              </div>
            </div>

            <!-- 已评价标记 -->
            <div v-if="order.isReviewed" class="reviewed-tag">
              <van-icon name="passed" size="12" />
              已评价
            </div>
          </div>
        </div>
      </van-pull-refresh>
    </div>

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

        <div v-if="currentOrderForReview" class="service-info">
          <img :src="currentOrderForReview.serviceImage" class="review-service-img" />
          <div class="review-service-detail">
            <div class="review-service-name">{{ currentOrderForReview.serviceName }}</div>
            <div class="review-beautician">{{ currentOrderForReview.beauticianName }}</div>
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

    <!-- 申请修改弹窗 -->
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
                <span class="info-value">{{ currentModifyOrder?.serviceName }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">预约时间：</span>
                <span class="info-value">{{ currentModifyOrder?.appointmentDate }} {{ currentModifyOrder?.appointmentTime }}</span>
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
            提交修改
          </van-button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.orders-page {
  width: 100%;
  min-height: 100vh;
  background: var(--xh-bg);
  -webkit-overflow-scrolling: touch;
}

/* 顶部导航 */
.nav-bar {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 46px;
  padding: 0 16px;
  background: #fff;
  box-sizing: border-box;
}

.nav-back {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
}

.nav-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.nav-right {
  width: 40px;
}

/* Tab 标签 */
.tabs-wrapper {
  display: flex;
  background: #fff;
  padding: 0 16px;
  border-bottom: 1px solid #f5f5f5;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 14px 0;
  font-size: 14px;
  color: #666;
  position: relative;
  cursor: pointer;
}

.tab-item.active {
  color: #ff6b81;
  font-weight: 600;
}

.tab-indicator {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 32px;
  height: 3px;
  background: #ff6b81;
  border-radius: 2px;
}

/* 订单内容 */
.orders-content {
  padding: 12px 16px;
  padding-bottom: 80px;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 80px;
  gap: 16px;
}

.empty-text {
  font-size: 14px;
  color: #999;
}

/* 订单列表 */
.order-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  position: relative;
  overflow: hidden;
}

/* 订单头部 */
.order-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.order-status {
  font-size: 12px;
  font-weight: 500;
  padding: 3px 10px;
  border-radius: 10px;
}

.status-pending {
  background: rgba(255, 107, 129, 0.1);
  color: #ff6b81;
}

.status-progress {
  background: rgba(255, 165, 0, 0.1);
  color: #ff9f00;
}

.status-completed {
  background: rgba(153, 153, 153, 0.1);
  color: #999;
}

.status-cancelled {
  background: rgba(153, 153, 153, 0.1);
  color: #999;
}


.order-id {
  font-size: 11px;
  color: #bbb;
}

/* 订单主体 */
.order-body {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.service-thumb {
  width: 75px;
  height: 75px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
}

.service-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
}

.service-name {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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

/* 订单底部 */
.order-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 12px;
  border-top: 1px solid #f5f5f5;
}

.order-price {
  display: flex;
  align-items: baseline;
}

.price-symbol {
  font-size: 12px;
  color: #ff6b81;
  font-weight: 600;
}

.price-value {
  font-size: 18px;
  color: #ff6b81;
  font-weight: 700;
}

.order-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  min-width: 70px;
  height: 30px;
  font-size: 13px;
}

.action-default {
  border-color: #ddd;
  color: #666;
}

.action-primary {
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%) !important;
  border: none !important;
  color: #fff !important;
}

/* 已评价标记 */
.reviewed-tag {
  position: absolute;
  top: 14px;
  right: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #52c41a;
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

.service-info {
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

/* 申请修改弹窗 */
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
</style>
