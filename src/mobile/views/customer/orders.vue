<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'

const router = useRouter()

// Tab 标签
const tabs = ['全部', '进行中', '已完成']
const activeTab = ref(0)

// 刷新状态
const refreshing = ref(false)

// 评价弹窗
const showReviewPopup = ref(false)
const currentOrderForReview = ref<any>(null)

// 评价表单
const reviewForm = ref({
  serviceRating: 5,
  skillRating: 5,
  content: '',
})

// 订单状态类型
type OrderStatus = 'pending_payment' | 'pending_service' | 'in_service' | 'completed' | 'cancelled'

// 订单数据接口
interface Order {
  id: string
  serviceName: string
  beauticianName: string
  beauticianAvatar: string
  serviceImage: string
  price: number
  status: OrderStatus
  appointmentDate: string
  appointmentTime: string
  createTime: string
  isReviewed?: boolean
}

// Mock 订单数据
const ordersData: Order[] = [
  {
    id: 'ORDER20260325001',
    serviceName: '深层清洁',
    beauticianName: 'Alice',
    beauticianAvatar: 'https://i.pravatar.cc/100?img=1',
    serviceImage: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=300&h=400&fit=crop',
    price: 299,
    status: 'pending_service',
    appointmentDate: '3月25日',
    appointmentTime: '14:00',
    createTime: '2026-03-23',
  },
  {
    id: 'ORDER20260324002',
    serviceName: '肩颈SPA',
    beauticianName: 'Bella',
    beauticianAvatar: 'https://i.pravatar.cc/100?img=5',
    serviceImage: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=300&h=400&fit=crop',
    price: 399,
    status: 'in_service',
    appointmentDate: '3月24日',
    appointmentTime: '10:00',
    createTime: '2026-03-22',
  },
  {
    id: 'ORDER20260320003',
    serviceName: '日式美甲',
    beauticianName: 'Cathy',
    beauticianAvatar: 'https://i.pravatar.cc/100?img=8',
    serviceImage: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=300&h=400&fit=crop',
    price: 199,
    status: 'completed',
    appointmentDate: '3月20日',
    appointmentTime: '16:00',
    createTime: '2026-03-18',
    isReviewed: false,
  },
  {
    id: 'ORDER20260322004',
    serviceName: '玻尿酸补水',
    beauticianName: 'Alice',
    beauticianAvatar: 'https://i.pravatar.cc/100?img=1',
    serviceImage: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?w=300&h=400&fit=crop',
    price: 599,
    status: 'pending_payment',
    appointmentDate: '3月26日',
    appointmentTime: '11:00',
    createTime: '2026-03-22',
  },
  {
    id: 'ORDER20260315005',
    serviceName: '面部护理',
    beauticianName: 'Diana',
    beauticianAvatar: 'https://i.pravatar.cc/100?img=10',
    serviceImage: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&h=400&fit=crop',
    price: 459,
    status: 'completed',
    appointmentDate: '3月15日',
    appointmentTime: '15:00',
    createTime: '2026-03-10',
    isReviewed: true,
  },
  {
    id: 'ORDER20260310006',
    serviceName: '全身按摩',
    beauticianName: 'Eve',
    beauticianAvatar: 'https://i.pravatar.cc/100?img=12',
    serviceImage: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=300&h=400&fit=crop',
    price: 699,
    status: 'cancelled',
    appointmentDate: '3月10日',
    appointmentTime: '09:00',
    createTime: '2026-03-08',
  },
]

// 订单列表（响应式）
const orders = ref<Order[]>([...ordersData])

// 状态列表（进行中）
const ongoingStatuses: OrderStatus[] = ['pending_payment', 'pending_service', 'in_service']

// 根据标签筛选订单
const filteredOrders = computed(() => {
  if (activeTab.value === 0) {
    return orders.value
  } else if (activeTab.value === 1) {
    return orders.value.filter((order) => ongoingStatuses.includes(order.status))
  } else {
    return orders.value.filter((order) => order.status === 'completed' || order.status === 'cancelled')
  }
})

// 状态显示文本
const getStatusText = (status: OrderStatus) => {
  const statusMap: Record<OrderStatus, string> = {
    pending_payment: '待付款',
    pending_service: '待服务',
    in_service: '进行中',
    completed: '已完成',
    cancelled: '已取消',
  }
  return statusMap[status]
}

// 状态样式类
const getStatusClass = (status: OrderStatus) => {
  const classMap: Record<OrderStatus, string> = {
    pending_payment: 'status-pending',
    pending_service: 'status-pending',
    in_service: 'status-progress',
    completed: 'status-completed',
    cancelled: 'status-cancelled',
  }
  return classMap[status]
}

// 是否有操作按钮
const hasActionButtons = (order: Order) => {
  return ['pending_payment', 'pending_service', 'in_service', 'completed', 'cancelled'].includes(order.status)
}

// 获取按钮配置
const getActionButtons = (order: Order) => {
  const buttons: { text: string; type: string; action: string }[] = []

  if (order.status === 'pending_payment') {
    buttons.push({ text: '取消', type: 'default', action: 'cancel' })
    buttons.push({ text: '去支付', type: 'primary', action: 'pay' })
  } else if (order.status === 'pending_service') {
    buttons.push({ text: '取消预约', type: 'default', action: 'cancel' })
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

// 下拉刷新
const onRefresh = () => {
  setTimeout(() => {
    refreshing.value = false
    showToast('刷新成功')
  }, 1000)
}

// 取消订单
const cancelOrder = async (order: Order) => {
  try {
    await showConfirmDialog({
      title: '确认取消',
      message: `确定取消【${order.serviceName}】的预约吗？`,
      confirmButtonColor: '#ff6b81',
    })
    order.status = 'cancelled'
    showToast('已取消预约')
  } catch {
    // 用户取消
  }
}

// 去支付
const goToPay = (order: Order) => {
  showToast(`即将跳转到支付页面，订单号：${order.id}`)
  // router.push('/customer/pay?orderId=' + order.id)
}

// 打开评价弹窗
const openReviewPopup = (order: Order) => {
  currentOrderForReview.value = order
  reviewForm.value = {
    serviceRating: 5,
    skillRating: 5,
    content: '',
  }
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

  // 模拟提交
  if (currentOrderForReview.value) {
    currentOrderForReview.value.isReviewed = true
  }

  showReviewPopup.value = false
  showToast('评价成功，感谢您的反馈！')
}

// 删除订单
const deleteOrder = async (order: Order) => {
  try {
    await showConfirmDialog({
      title: '确认删除',
      message: '确定删除该订单吗？删除后不可恢复。',
      confirmButtonColor: '#ff6b81',
    })
    const index = orders.value.findIndex((o) => o.id === order.id)
    if (index > -1) {
      orders.value.splice(index, 1)
    }
    showToast('订单已删除')
  } catch {
    // 用户取消
  }
}

// 再次预约
const rebook = (order: Order) => {
  showToast(`即将预约【${order.serviceName}】`)
  router.push('/customer/booking')
}

// 操作按钮点击
const handleAction = (order: Order, action: string) => {
  switch (action) {
    case 'cancel':
      cancelOrder(order)
      break
    case 'pay':
      goToPay(order)
      break
    case 'review':
      openReviewPopup(order)
      break
    case 'delete':
      deleteOrder(order)
      break
    case 'rebook':
      rebook(order)
      break
  }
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
            <div class="order-footer">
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
</style>
