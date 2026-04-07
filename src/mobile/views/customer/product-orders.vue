<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'

const router = useRouter()
const route = useRoute()

// Tab 配置
const tabs = [
  { title: '全部', name: 'all' },
  { title: '待付款', name: 'pending_payment' },
  { title: '待发货', name: 'pending_ship' },
  { title: '待收货', name: 'pending_receive' },
  { title: '已完成', name: 'completed' },
]
const activeTab = ref('all')

// 页面加载时读取路由 query 恢复 Tab 高亮（如从个人中心跳转）
onMounted(() => {
  const tab = route.query.tab as string
  if (tab) {
    activeTab.value = tab
  }
})

// ========== Mock 数据 ==========
const orders = ref([
  {
    id: 'PO20260325001',
    shopName: 'beauty salon 商城',
    status: 'pending_payment',
    productName: '玻尿酸补水面膜 25ml*10片',
    productImage: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=300&h=300&fit=crop',
    spec: '25ml*10片',
    price: 89,
    quantity: 2,
    totalAmount: 178,
    createTime: '2026-03-25 10:30',
  },
  {
    id: 'PO20260326002',
    shopName: 'beauty salon 商城',
    status: 'pending_payment',
    productName: '氨基酸洁面乳 100ml',
    productImage: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=300&h=300&fit=crop',
    spec: '100ml',
    price: 128,
    quantity: 1,
    totalAmount: 128,
    createTime: '2026-03-26 09:15',
  },
  {
    id: 'PO20260324003',
    shopName: 'beauty salon 商城',
    status: 'pending_ship',
    productName: '防晒霜 SPF50+ 50g',
    productImage: 'https://images.unsplash.com/photo-1526045612212-70caf35c14df?w=300&h=300&fit=crop',
    spec: 'SPF50+ / 50g',
    price: 168,
    quantity: 1,
    totalAmount: 168,
    createTime: '2026-03-24 14:20',
  },
  {
    id: 'PO20260323004',
    shopName: 'beauty salon 商城',
    status: 'pending_ship',
    productName: '护肤精华套装 3件套',
    productImage: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=300&h=300&fit=crop',
    spec: '套装',
    price: 399,
    quantity: 1,
    totalAmount: 399,
    createTime: '2026-03-23 16:45',
  },
  {
    id: 'PO20260320005',
    shopName: 'beauty salon 商城',
    status: 'pending_receive',
    productName: '眼部精华液 15ml',
    productImage: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300&h=300&fit=crop',
    spec: '15ml',
    price: 238,
    quantity: 1,
    totalAmount: 238,
    createTime: '2026-03-20 11:00',
    logistics: {
      company: '顺丰速运',
      trackingNo: 'SF1234567890123',
      steps: [
        { time: '2026-03-25 14:30', title: '运输中', desc: '快件已到达【成都转运中心】' },
        { time: '2026-03-24 18:20', title: '运输中', desc: '快件已从【广州分拨中心】发出' },
        { time: '2026-03-24 09:15', title: '已发货', desc: '商家已发货，等待揽收' },
      ],
    },
  },
  {
    id: 'PO20260318006',
    shopName: 'beauty salon 商城',
    status: 'pending_receive',
    productName: '滋养润肤霜 50g',
    productImage: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=300&h=300&fit=crop',
    spec: '50g',
    price: 158,
    quantity: 2,
    totalAmount: 316,
    createTime: '2026-03-18 15:30',
    logistics: {
      company: '中通快递',
      trackingNo: 'ZTO7532894610372',
      steps: [
        { time: '2026-03-25 10:00', title: '派送中', desc: '快递员【张师傅】正在为您派送' },
        { time: '2026-03-24 20:30', title: '已到达', desc: '快件已到达【成都武侯区网点】' },
        { time: '2026-03-23 08:45', title: '运输中', desc: '快件已离开【广州分拨中心】' },
        { time: '2026-03-22 15:10', title: '已发货', desc: '商家已发货' },
      ],
    },
  },
  {
    id: 'PO20260315007',
    shopName: 'beauty salon 商城',
    status: 'completed',
    productName: '薰衣草精油 30ml',
    productImage: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=300&h=300&fit=crop',
    spec: '30ml',
    price: 199,
    quantity: 1,
    totalAmount: 199,
    createTime: '2026-03-15 10:00',
    isReviewed: false,
  },
  {
    id: 'PO20260310008',
    shopName: 'beauty salon 商城',
    status: 'completed',
    productName: '去角质啫喱 120g',
    productImage: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=300&h=300&fit=crop',
    spec: '120g',
    price: 89,
    quantity: 3,
    totalAmount: 267,
    createTime: '2026-03-10 14:30',
    isReviewed: true,
  },
  {
    id: 'PO20260305009',
    shopName: 'beauty salon 商城',
    status: 'completed',
    productName: '芦荟胶 100g',
    productImage: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=300&h=300&fit=crop',
    spec: '100g',
    price: 68,
    quantity: 2,
    totalAmount: 136,
    createTime: '2026-03-05 09:45',
    isReviewed: true,
  },
  {
    id: 'PO20260301010',
    shopName: 'beauty salon 商城',
    status: 'completed',
    productName: '妆前隔离乳 30ml',
    productImage: 'https://images.unsplash.com/photo-1586495777744-4e6232bf3473?w=300&h=300&fit=crop',
    spec: '30ml',
    price: 158,
    quantity: 1,
    totalAmount: 158,
    createTime: '2026-03-01 16:20',
    isReviewed: false,
  },
])

// ========== 筛选逻辑 ==========
const filteredOrders = computed(() => {
  if (activeTab.value === 'all') return orders.value
  return orders.value.filter((o) => o.status === activeTab.value)
})

// ========== 空状态文案 ==========
const emptyText = computed(() => {
  const map: Record<string, string> = {
    pending_payment: '暂无待付款订单',
    pending_ship: '暂无待发货订单',
    pending_receive: '暂无待收货订单',
    completed: '暂无已完成订单',
  }
  return map[activeTab.value] || '暂无相关订单'
})

// ========== 状态文字与样式 ==========
const statusTextMap: Record<string, string> = {
  pending_payment: '待付款',
  pending_ship: '待发货',
  pending_receive: '待收货',
  completed: '已完成',
}

const getStatusClass = (status: string) => `status-${status}`

// ========== 操作按钮 ==========
const getActionButtons = (order: any) => {
  const buttons: { text: string; type: string; action: string }[] = []
  if (order.status === 'pending_payment') {
    buttons.push({ text: '取消订单', type: 'default', action: 'cancel' })
    buttons.push({ text: '去付款', type: 'primary', action: 'pay' })
  } else if (order.status === 'pending_ship') {
    buttons.push({ text: '申请退款', type: 'default', action: 'refund' })
    buttons.push({ text: '提醒发货', type: 'primary', action: 'remind' })
  } else if (order.status === 'pending_receive') {
    buttons.push({ text: '查看物流', type: 'default', action: 'logistics' })
    buttons.push({ text: '确认收货', type: 'primary', action: 'confirmReceive' })
  } else if (order.status === 'completed') {
    buttons.push({ text: '申请售后', type: 'default', action: 'afterSale' })
    if (!order.isReviewed) {
      buttons.push({ text: '评价', type: 'primary', action: 'review' })
    }
    buttons.push({ text: '再次购买', type: 'text', action: 'rebuy' })
  }
  return buttons
}

// ========== 操作处理 ==========
const handleAction = (order: any, action: string) => {
  switch (action) {
    case 'cancel':
      cancelOrder(order)
      break
    case 'pay':
      goToPay(order)
      break
    case 'refund':
      applyRefund(order)
      break
    case 'remind':
      remindShip(order)
      break
    case 'logistics':
      showLogisticsInfo(order)
      break
    case 'confirmReceive':
      confirmReceive(order)
      break
    case 'review':
      openReview(order)
      break
    case 'afterSale':
      applyAfterSale(order)
      break
    case 'rebuy':
      rebuy(order)
      break
  }
}

// 取消订单
const cancelOrder = async (order: any) => {
  try {
    await showConfirmDialog({
      title: '确认取消',
      message: `确定取消订单【${order.id}】吗？`,
      confirmButtonColor: '#ff6b81',
    })
    const idx = orders.value.findIndex((o) => o.id === order.id)
    if (idx > -1) orders.value.splice(idx, 1)
    showToast('订单已取消')
  } catch {}
}

// 去付款
const goToPay = (order: any) => {
  showToast('支付功能开发中')
}

// 申请退款
const applyRefund = async (order: any) => {
  try {
    await showConfirmDialog({
      title: '申请退款',
      message: `确定对订单【${order.id}】申请退款吗？`,
      confirmButtonColor: '#ff6b81',
    })
    const idx = orders.value.findIndex((o) => o.id === order.id)
    if (idx > -1) orders.value.splice(idx, 1)
    showToast('退款申请已提交')
  } catch {}
}

// 提醒发货
const remindShip = (_order: any) => {
  showToast('已提醒商家尽快发货')
}

// 物流弹窗
const showLogistics = ref(false)
const currentLogistics = ref<any>(null)
const showLogisticsInfo = (order: any) => {
  currentLogistics.value = order.logistics
  showLogistics.value = true
}

// 确认收货
const confirmReceive = async (order: any) => {
  try {
    await showConfirmDialog({
      title: '确认收货',
      message: '确认已收到商品？',
      confirmButtonColor: '#ff6b81',
    })
    order.status = 'completed'
    order.isReviewed = false
    showToast('已确认收货')
  } catch {}
}

// 评价弹窗
const showReviewPopup = ref(false)
const currentReviewOrder = ref<any>(null)
const reviewContent = ref('')
const openReview = (order: any) => {
  currentReviewOrder.value = order
  reviewContent.value = ''
  showReviewPopup.value = true
}
const submitReview = () => {
  if (!reviewContent.value.trim()) {
    showToast('请输入评价内容')
    return
  }
  if (currentReviewOrder.value) {
    currentReviewOrder.value.isReviewed = true
  }
  showReviewPopup.value = false
  showToast('评价成功，感谢您的反馈！')
}

// 申请售后
const applyAfterSale = (_order: any) => {
  showToast('售后申请已提交')
}

// 再次购买
const rebuy = (order: any) => {
  showToast(`已将【${order.productName}】加入购物车`)
}
</script>

<template>
  <div class="product-orders-page">
    <!-- 顶部导航 -->
    <div class="nav-bar">
      <div class="nav-back" @click="router.back()">
        <van-icon name="arrow-left" size="22" />
      </div>
      <div class="nav-title">商品订单</div>
      <div class="nav-right"></div>
    </div>

    <!-- Tab 标签 -->
    <div class="tabs-wrapper">
      <van-tabs v-model:active="activeTab" sticky swipeable :swipe-threshold="5">
        <van-tab v-for="tab in tabs" :key="tab.name" :title="tab.title" :name="tab.name" />
      </van-tabs>
    </div>

    <!-- 订单列表 -->
    <div class="orders-content">
      <!-- 空状态 -->
      <div v-if="filteredOrders.length === 0" class="empty-state">
        <van-icon name="orders-o" size="80" color="#ccc" />
        <div class="empty-text">{{ emptyText }}</div>
        <van-button round size="small" type="primary" @click="router.push('/customer/home')">
          去购物
        </van-button>
      </div>

      <!-- 订单卡片 -->
      <div v-else class="order-list">
        <div v-for="order in filteredOrders" :key="order.id" class="order-card">
          <!-- 卡片头部 -->
          <div class="card-header">
            <div class="shop-name">
              <van-icon name="shop-o" size="14" />
              beauty salon 商城
            </div>
            <div class="order-status" :class="getStatusClass(order.status)">
              {{ statusTextMap[order.status] }}
            </div>
          </div>

          <!-- 商品信息 -->
          <div class="product-row" @click="router.push(`/customer/product-order/${order.id}`)">
            <img :src="order.productImage" :alt="order.productName" class="product-image" />
            <div class="product-info">
              <div class="product-name">{{ order.productName }}</div>
              <div class="product-spec">{{ order.spec }}</div>
              <div class="product-bottom">
                <div class="product-price">
                  <span class="price-symbol">¥</span>{{ order.price }}
                </div>
                <div class="product-quantity">x{{ order.quantity }}</div>
              </div>
            </div>
          </div>

          <!-- 底部统计 -->
          <div class="card-footer">
            <div class="order-time">{{ order.createTime }}</div>
            <div class="order-total">
              共{{ order.quantity }}件商品，实付款
              <span class="total-amount">¥{{ order.totalAmount }}</span>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="card-actions">
            <van-button
              v-for="btn in getActionButtons(order)"
              :key="btn.action"
              size="small"
              round
              plain
              :class="[
                'action-btn',
                btn.type === 'primary' ? 'action-primary' : '',
                btn.type === 'text' ? 'action-text' : 'action-default',
              ]"
              @click="handleAction(order, btn.action)"
            >
              {{ btn.text }}
            </van-button>
          </div>

          <!-- 已评价标记 -->
          <div v-if="order.status === 'completed' && order.isReviewed" class="reviewed-mark">
            <van-icon name="passed" size="12" />
            已评价
          </div>
        </div>
      </div>
    </div>

    <!-- 物流信息弹窗 -->
    <van-popup v-model:show="showLogistics" round position="bottom" :style="{ height: '65%' }">
      <div v-if="currentLogistics" class="logistics-popup">
        <div class="popup-header">
          <span>物流信息</span>
          <van-icon name="cross" size="20" @click="showLogistics = false" />
        </div>

        <div class="logistics-summary">
          <div class="logistics-company">
            <span class="label">快递公司：</span>{{ currentLogistics.company }}
          </div>
          <div class="logistics-no">
            <span class="label">快递单号：</span>{{ currentLogistics.trackingNo }}
          </div>
        </div>

        <div class="logistics-timeline">
          <van-steps direction="vertical" :active="0">
            <van-step v-for="(step, idx) in currentLogistics.steps" :key="idx">
              <div class="step-title">{{ step.title }}</div>
              <div class="step-desc">{{ step.desc }}</div>
              <div class="step-time">{{ step.time }}</div>
            </van-step>
          </van-steps>
        </div>
      </div>
    </van-popup>

    <!-- 评价弹窗 -->
    <van-popup v-model:show="showReviewPopup" round position="bottom" :style="{ height: '55%' }">
      <div class="review-popup">
        <div class="popup-header">
          <span>商品评价</span>
          <van-icon name="cross" size="20" @click="showReviewPopup = false" />
        </div>

        <div v-if="currentReviewOrder" class="review-product">
          <img :src="currentReviewOrder.productImage" class="review-img" />
          <div class="review-product-info">
            <div class="review-product-name">{{ currentReviewOrder.productName }}</div>
            <div class="review-product-price">¥{{ currentReviewOrder.price }}</div>
          </div>
        </div>

        <div class="review-textarea">
          <van-field
            v-model="reviewContent"
            type="textarea"
            placeholder="说说您的购物体验，帮助我们做得更好..."
            rows="4"
            maxlength="200"
            show-word-limit
            autosize
          />
        </div>

        <van-button type="primary" block round class="submit-btn" @click="submitReview">
          提交评价
        </van-button>
      </div>
    </van-popup>
  </div>
</template>

<style scoped>
.product-orders-page {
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

/* Tab 栏 */
.tabs-wrapper {
  background: #fff;
}

:deep(.van-tabs__nav) {
  padding: 0 16px;
}

:deep(.van-tabs__line) {
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%);
}

:deep(.van-tab) {
  font-size: 14px;
  color: #666;
}

:deep(.van-tab--active) {
  font-size: 15px;
  font-weight: 600;
  color: #ff6b81;
}

:deep(.van-tabs__wrap) {
  border-bottom: 1px solid #f5f5f5;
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

/* 订单卡片 */
.order-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  position: relative;
  overflow: hidden;
}

/* 卡片头部 */
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f5f5f5;
}

.shop-name {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.order-status {
  font-size: 13px;
  font-weight: 500;
  padding: 3px 10px;
  border-radius: 10px;
}

.status-pending_payment {
  background: rgba(255, 159, 67, 0.1);
  color: #ff9f43;
}

.status-pending_ship {
  background: rgba(25, 118, 210, 0.1);
  color: #1976d2;
}

.status-pending_receive {
  background: rgba(142, 68, 173, 0.1);
  color: #8e44ad;
}

.status-completed {
  background: rgba(153, 153, 153, 0.1);
  color: #999;
}

/* 商品信息 */
.product-row {
  display: flex;
  gap: 12px;
  padding: 8px 0;
  cursor: pointer;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
  background: #f9f9f9;
}

.product-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.product-name {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-spec {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.product-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 6px;
}

.product-price {
  font-size: 14px;
  color: #333;
  font-weight: 600;
}

.price-symbol {
  font-size: 12px;
}

.product-quantity {
  font-size: 12px;
  color: #999;
}

/* 卡片底部统计 */
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-top: 1px solid #f5f5f5;
}

.order-time {
  font-size: 12px;
  color: #999;
}

.order-total {
  font-size: 13px;
  color: #666;
}

.total-amount {
  color: #ff6b81;
  font-weight: 600;
  font-size: 15px;
}

/* 操作按钮 */
.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 4px;
}

.action-btn {
  min-width: 72px;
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

.action-text {
  color: #ff6b81;
  border: none;
  font-size: 13px;
}

:deep(.van-button--plain.action-text) {
  background: transparent !important;
}

/* 已评价标记 */
.reviewed-mark {
  position: absolute;
  top: 14px;
  right: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #52c41a;
}

/* 物流弹窗 */
.logistics-popup {
  height: 100%;
  padding: 20px 16px;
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

.logistics-summary {
  padding: 12px;
  background: #f9f9f9;
  border-radius: 10px;
  margin-bottom: 20px;
}

.logistics-company,
.logistics-no {
  font-size: 14px;
  color: #333;
  margin-bottom: 6px;
}

.logistics-company:last-child,
.logistics-no:last-child {
  margin-bottom: 0;
}

.logistics-company .label,
.logistics-no .label {
  color: #666;
}

.logistics-timeline {
  flex: 1;
  overflow-y: auto;
}

.step-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.step-desc {
  font-size: 13px;
  color: #666;
  margin-bottom: 4px;
  line-height: 1.4;
}

.step-time {
  font-size: 12px;
  color: #999;
}

:deep(.van-step__title) {
  margin-top: 2px;
}

/* 评价弹窗 */
.review-popup {
  height: 100%;
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.review-product {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: #f9f9f9;
  border-radius: 10px;
  margin-bottom: 20px;
}

.review-img {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
}

.review-product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}

.review-product-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.review-product-price {
  font-size: 13px;
  color: #ff6b81;
  font-weight: 600;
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

.submit-btn {
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%) !important;
  border: none !important;
}
</style>
