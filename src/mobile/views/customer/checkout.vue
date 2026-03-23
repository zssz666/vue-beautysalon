<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@mobile/store/cart'
import { storeToRefs } from 'pinia'
import { showSuccessToast, showToast } from 'vant'
import XhNavBar from '@mobile/components/XhNavBar.vue'

const router = useRouter()
const cartStore = useCartStore()
const { cartList, totalPrice } = storeToRefs(cartStore)

// 选中的商品
const selectedItems = computed(() =>
  cartList.value.filter((item) => item.selected)
)

// 运费规则：满99包邮，否则6元
const freightFee = computed(() => {
  return totalPrice.value >= 99 ? 0 : 6
})

// 实付款
const actualPayment = computed(() => {
  return totalPrice.value + freightFee.value
})

// Mock 收货地址
const mockAddress = {
  name: '张顾客',
  phone: '138****8888',
  address: '北京市朝阳区建国路88号SOHO现代城',
}

// 提交订单
const submitOrder = () => {
  if (selectedItems.value.length === 0) {
    showToast('购物车为空，请先添加商品')
    return
  }

  // 模拟提交：清空已购商品
  selectedItems.value.forEach((item) => {
    cartStore.removeFromCart(item.id)
  })

  // 弹出支付成功提示
  showSuccessToast({
    message: '支付成功！',
    onClose: () => {
      router.replace('/customer/product-orders')
    },
  })
}
</script>

<template>
  <div class="checkout-page">
    <!-- 顶部导航 -->
    <XhNavBar title="确认订单" />

    <!-- 收货地址 -->
    <div class="address-card">
      <div class="address-icon">
        <van-icon name="location-o" size="24" color="#ff6b81" />
      </div>
      <div class="address-info">
        <div class="address-user">
          <span class="user-name">{{ mockAddress.name }}</span>
          <span class="user-phone">{{ mockAddress.phone }}</span>
        </div>
        <div class="address-detail">{{ mockAddress.address }}</div>
      </div>
      <div class="address-arrow">
        <van-icon name="arrow" size="16" color="#ccc" />
      </div>
    </div>

    <!-- 商品清单 -->
    <div class="order-section">
      <div class="section-title">商品清单</div>
      <div class="product-list">
        <div
          v-for="item in selectedItems"
          :key="item.id"
          class="product-item"
        >
          <img :src="item.image" :alt="item.name" class="product-image" />
          <div class="product-info">
            <div class="product-name">{{ item.name }}</div>
            <div class="product-spec">{{ item.spec }}</div>
          </div>
          <div class="product-right">
            <div class="product-price">¥{{ item.price }}</div>
            <div class="product-count">x{{ item.count }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 金额明细 -->
    <div class="order-section">
      <div class="section-title">金额明细</div>
      <div class="price-list">
        <div class="price-row">
          <span class="price-label">商品总额</span>
          <span class="price-value">¥{{ totalPrice.toFixed(2) }}</span>
        </div>
        <div class="price-row">
          <span class="price-label">运费</span>
          <span class="price-value">
            <template v-if="freightFee === 0">
              <span class="freight-free">免运费</span>
            </template>
            <template v-else>
              <span>¥{{ freightFee.toFixed(2) }}</span>
              <span class="freight-tip">（满99包邮）</span>
            </template>
          </span>
        </div>
        <div class="price-row actual-row">
          <span class="price-label">实付款</span>
          <span class="price-value actual-price">¥{{ actualPayment.toFixed(2) }}</span>
        </div>
      </div>
    </div>

    <!-- 底部占位 -->
    <div class="bottom-placeholder"></div>

    <!-- 底部提交栏 -->
    <div class="submit-bar">
      <div class="submit-info">
        <span class="submit-label">实付款：</span>
        <span class="submit-price">¥{{ actualPayment.toFixed(2) }}</span>
      </div>
      <van-button
        class="submit-btn"
        round
        type="primary"
        :gradient-color="['#ff6b81', '#ff8a9b']"
        @click="submitOrder"
      >
        提交订单
      </van-button>
    </div>
  </div>
</template>

<style scoped>
.checkout-page {
  min-height: 100vh;
  background: var(--xh-bg);
  overflow-x: hidden;
  box-sizing: border-box;
  width: 100%;
  padding-bottom: 70px;
}

/* 收货地址卡片 */
.address-card {
  display: flex;
  align-items: center;
  background: #fff;
  margin: 12px;
  border-radius: 12px;
  padding: 16px;
  gap: 12px;
}

.address-icon {
  flex-shrink: 0;
}

.address-info {
  flex: 1;
  min-width: 0;
}

.address-user {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.user-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.user-phone {
  font-size: 14px;
  color: #666;
}

.address-detail {
  font-size: 13px;
  color: #999;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.address-arrow {
  flex-shrink: 0;
}

/* 订单区块 */
.order-section {
  background: #fff;
  margin: 0 12px 12px;
  border-radius: 12px;
  padding: 16px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

/* 商品清单 */
.product-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-image {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  object-fit: cover;
  flex-shrink: 0;
  background: #f9f9f9;
}

.product-info {
  flex: 1;
  min-width: 0;
}

.product-name {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.product-spec {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.product-right {
  flex-shrink: 0;
  text-align: right;
}

.product-price {
  font-size: 14px;
  color: #333;
  font-weight: 600;
}

.product-count {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

/* 金额明细 */
.price-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.price-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
}

.price-label {
  color: #666;
}

.price-value {
  color: #333;
}

.freight-free {
  color: #07c160;
  font-size: 13px;
}

.freight-tip {
  font-size: 12px;
  color: #999;
}

.actual-row {
  padding-top: 12px;
  border-top: 1px solid #f5f5f5;
}

.actual-price {
  font-size: 18px;
  font-weight: 700;
  color: #ff6b81;
}

/* 底部占位 */
.bottom-placeholder {
  height: 70px;
}

/* 底部提交栏 */
.submit-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 100;
}

.submit-info {
  display: flex;
  align-items: baseline;
}

.submit-label {
  font-size: 13px;
  color: #666;
}

.submit-price {
  font-size: 20px;
  font-weight: 700;
  color: #ff6b81;
}

.submit-btn {
  height: 42px;
  min-width: 130px;
  font-size: 15px;
  font-weight: 600;
  border: none !important;
}
</style>
