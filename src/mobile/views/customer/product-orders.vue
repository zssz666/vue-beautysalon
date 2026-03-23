<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// Mock 订单数据
const activeTab = ref('all')

const orderList = ref([
  {
    id: 1,
    orderNo: 'PG202403150001',
    status: 'pendingReceive',
    statusText: '待收货',
    shopName: ' beauty salon 商城',
    items: [
      {
        id: 1,
        name: '玻尿酸补水面膜 25ml*10片',
        image: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=200&h=200&fit=crop',
        price: 89,
        quantity: 2,
      },
    ],
    totalPrice: 178,
    createTime: '2024-03-15 10:30',
  },
])

const tabs = [
  { name: 'all', title: '全部' },
  { name: 'pendingPay', title: '待付款' },
  { name: 'pendingShip', title: '待发货' },
  { name: 'pendingReceive', title: '待收货' },
  { name: 'completed', title: '已完成' },
]

const statusMap: Record<string, string> = {
  pendingPay: '待付款',
  pendingShip: '待发货',
  pendingReceive: '待收货',
  completed: '已完成',
}
</script>

<template>
  <div class="product-orders-page">
    <!-- Tabs -->
    <div class="tabs-wrapper">
      <div
        v-for="tab in tabs"
        :key="tab.name"
        class="tab-item"
        :class="{ active: activeTab === tab.name }"
        @click="activeTab = tab.name"
      >
        {{ tab.title }}
      </div>
    </div>

    <!-- 订单列表 -->
    <div class="order-list">
      <div v-if="orderList.length === 0" class="empty-order">
        <van-icon name="orders-o" size="60" color="#ccc" />
        <div class="empty-text">暂无订单</div>
      </div>

      <div v-else v-for="order in orderList" :key="order.id" class="order-card">
        <div class="order-header">
          <div class="shop-name">{{ order.shopName }}</div>
          <div class="order-status" :class="order.status">{{ statusMap[order.status] }}</div>
        </div>

        <div class="order-items">
          <div v-for="item in order.items" :key="item.id" class="order-item">
            <img :src="item.image" :alt="item.name" class="item-image" />
            <div class="item-info">
              <div class="item-name">{{ item.name }}</div>
              <div class="item-bottom">
                <div class="item-price">¥{{ item.price }}</div>
                <div class="item-quantity">x{{ item.quantity }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="order-footer">
          <div class="order-time">{{ order.createTime }}</div>
          <div class="order-total">
            共{{ order.items.length }}件商品，实付款
            <span class="total-price">¥{{ order.totalPrice }}</span>
          </div>
        </div>

        <div class="order-actions">
          <van-button size="small" round plain @click="router.back()">查看物流</van-button>
          <van-button size="small" round type="primary" :gradient-color="['#ff6b81', '#ff8a9b']">
            确认收货
          </van-button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.product-orders-page {
  min-height: 100vh;
  background: var(--xh-bg);
  padding-bottom: 20px;
}

/* Tabs */
.tabs-wrapper {
  display: flex;
  background: #fff;
  padding: 0 16px;
  position: sticky;
  top: 46px;
  z-index: 10;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 14px 0;
  font-size: 14px;
  color: #666;
  border-bottom: 2px solid transparent;
}

.tab-item.active {
  color: #ff6b81;
  border-bottom-color: #ff6b81;
}

/* 订单列表 */
.order-list {
  padding: 12px 16px;
}

.empty-order {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 80px;
  gap: 12px;
}

.empty-text {
  font-size: 14px;
  color: #999;
}

.order-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 12px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f5f5f5;
}

.shop-name {
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.order-status {
  font-size: 13px;
  color: #ff6b81;
}

.order-item {
  display: flex;
  gap: 12px;
  margin-bottom: 10px;
}

.item-image {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  object-fit: cover;
  background: #f5f5f5;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 13px;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 8px;
}

.item-bottom {
  display: flex;
  justify-content: space-between;
}

.item-price {
  font-size: 14px;
  color: #333;
  font-weight: 600;
}

.item-quantity {
  font-size: 12px;
  color: #999;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-top: 1px solid #f5f5f5;
}

.order-time {
  font-size: 12px;
  color: #999;
}

.order-total {
  font-size: 13px;
  color: #333;
}

.total-price {
  color: #ff6b81;
  font-weight: 600;
}

.order-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 10px;
}

:deep(.van-button--small) {
  height: 32px;
  font-size: 13px;
  padding: 0 16px;
}
</style>
