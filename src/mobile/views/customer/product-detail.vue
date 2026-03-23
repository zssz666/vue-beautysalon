<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { useCartStore } from '@mobile/store/cart'
import { storeToRefs } from 'pinia'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const { totalCount } = storeToRefs(cartStore)

// 商品ID
const productId = computed(() => route.params.id as string)

// Mock 商品数据
const productData: Record<string, any> = {
  '1': {
    id: '1',
    name: '玻尿酸补水面膜 25ml*10片',
    images: [
      'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?w=800&h=800&fit=crop',
    ],
    price: 89,
    originalPrice: 129,
    sales: 2340,
    stock: 99,
    description: '深层补水锁水，蕴含玻尿酸精华，敷出水润肌肤。适合所有肤质，尤其适合干燥缺水肌肤。',
    specs: ['25ml*10片', '25ml*5片', '25ml*20片'],
  },
  '2': {
    id: '2',
    name: '玻尿酸原液精华 30ml',
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&h=800&fit=crop',
    ],
    price: 199,
    originalPrice: 299,
    sales: 856,
    stock: 66,
    description: '高浓度玻尿酸原液，深层补水保湿，改善肌肤干燥缺水问题。',
    specs: ['30ml', '50ml'],
  },
}

// 当前商品
const product = computed(() => productData[productId.value] || productData['1'])

// 当前选中的图片索引
const currentImageIndex = ref(0)

// 选中的规格
const selectedSpec = ref('')

// 数量
const quantity = ref(1)

// 收藏状态
const isFavorite = ref(false)

// 当前图片
const currentImage = computed(() => product.value.images[currentImageIndex.value])

onMounted(() => {
  if (product.value.specs?.length) {
    selectedSpec.value = product.value.specs[0]
  }
  cartStore.initFromStorage()
})

// 选择规格
const selectSpec = (spec: string) => {
  selectedSpec.value = spec
}

// 增加数量
const increaseQuantity = () => {
  if (quantity.value < product.value.stock) {
    quantity.value++
  }
}

// 减少数量
const decreaseQuantity = () => {
  if (quantity.value > 1) {
    quantity.value--
  }
}

// 切换收藏
const toggleFavorite = () => {
  isFavorite.value = !isFavorite.value
  showToast(isFavorite.value ? '已收藏' : '取消收藏')
}

// 加入购物车
const addToCart = () => {
  if (!selectedSpec.value) {
    showToast('请选择规格')
    return
  }
  cartStore.addToCart(
    {
      id: product.value.id,
      name: product.value.name,
      image: product.value.images[0],
      price: product.value.price,
      stock: product.value.stock,
    },
    selectedSpec.value,
    quantity.value
  )
  showToast('已加入购物车')
}

// 立即购买
const buyNow = () => {
  if (!selectedSpec.value) {
    showToast('请选择规格')
    return
  }
  // 将当前商品直接加入购物车（不显示勾选）并跳转结算页
  cartStore.addToCart(
    {
      id: product.value.id,
      name: product.value.name,
      image: product.value.images[0],
      price: product.value.price,
      stock: product.value.stock,
    },
    selectedSpec.value,
    quantity.value
  )
  router.push('/customer/checkout')
}
</script>

<template>
  <div class="product-detail-page">
    <!-- 顶部导航 -->
    <div class="detail-nav">
      <div class="nav-icon" @click="router.back()">
        <van-icon name="arrow-left" size="22" />
      </div>
      <div class="nav-title">商品详情</div>
      <div class="nav-icon" @click="showToast('分享功能开发中')">
        <van-icon name="share-o" size="22" />
      </div>
    </div>

    <!-- 图片轮播 -->
    <div class="product-images">
      <van-swipe @change="(index) => (currentImageIndex = index)">
        <van-swipe-item v-for="(img, index) in product.images" :key="index">
          <img :src="img" :alt="product.name" />
        </van-swipe-item>
        <template #indicator>
          <div class="swipe-indicator">
            {{ currentImageIndex + 1 }} / {{ product.images.length }}
          </div>
        </template>
      </van-swipe>
    </div>

    <!-- 价格区域 -->
    <div class="price-section">
      <div class="current-price">
        <span class="price-symbol">¥</span>
        <span class="price-value">{{ product.price }}</span>
      </div>
      <div class="original-price">¥{{ product.originalPrice }}</div>
      <div class="sales-info">已售{{ product.sales }}件</div>
    </div>

    <!-- 商品信息 -->
    <div class="product-section">
      <div class="product-name">{{ product.name }}</div>
      <div class="product-desc">{{ product.description }}</div>
    </div>

    <!-- 规格选择 -->
    <div class="spec-section">
      <div class="section-title">选择规格</div>
      <div class="spec-list">
        <div
          v-for="spec in product.specs"
          :key="spec"
          class="spec-item"
          :class="{ active: selectedSpec === spec }"
          @click="selectSpec(spec)"
        >
          {{ spec }}
        </div>
      </div>
    </div>

    <!-- 数量选择 -->
    <div class="quantity-section">
      <div class="section-title">购买数量</div>
      <div class="quantity-control">
        <div class="qty-btn" @click="decreaseQuantity">
          <van-icon name="minus" size="16" />
        </div>
        <div class="qty-value">{{ quantity }}</div>
        <div class="qty-btn" @click="increaseQuantity">
          <van-icon name="plus" size="16" />
        </div>
        <div class="stock-info">剩余{{ product.stock }}件</div>
      </div>
    </div>

    <!-- 底部占位 -->
    <div class="bottom-placeholder"></div>

    <!-- 底部固定栏 -->
    <div class="bottom-bar">
      <div class="left-actions">
        <div class="action-item" @click="showToast('客服功能开发中')">
          <van-icon name="service-o" size="22" />
          <span>客服</span>
        </div>
        <div class="action-item" @click="router.push('/customer/cart')">
          <div class="cart-icon-wrap">
            <van-icon name="shopping-cart-o" size="22" />
            <span v-if="totalCount > 0" class="cart-badge">{{ totalCount > 99 ? '99+' : totalCount }}</span>
          </div>
          <span>购物车</span>
        </div>
        <div class="action-item" @click="toggleFavorite">
          <van-icon :name="isFavorite ? 'star' : 'star-o'" size="22" :color="isFavorite ? '#ff6b81' : '#666'" />
          <span :style="{ color: isFavorite ? '#ff6b81' : '#666' }">收藏</span>
        </div>
      </div>
      <div class="right-actions">
        <van-button class="add-cart-btn" round @click="addToCart">加入购物车</van-button>
        <van-button
          class="buy-btn"
          round
          type="primary"
          :gradient-color="['#ff6b81', '#ff8a9b']"
          @click="buyNow"
        >
          立即购买
        </van-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.product-detail-page {
  min-height: 100vh;
  background: var(--xh-bg);
  padding-bottom: 70px;
}

/* 顶部导航 */
.detail-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 56px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  z-index: 100;
}

.nav-icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.nav-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

/* 图片轮播 */
.product-images {
  margin-top: 56px;
  background: #fff;
}

.product-images img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
}

.swipe-indicator {
  position: absolute;
  right: 16px;
  bottom: 16px;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 12px;
}

/* 价格区域 */
.price-section {
  background: #fff;
  padding: 16px;
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.current-price {
  display: flex;
  align-items: baseline;
}

.price-symbol {
  font-size: 14px;
  color: #ff6b81;
  font-weight: 600;
}

.price-value {
  font-size: 28px;
  color: #ff6b81;
  font-weight: 700;
}

.original-price {
  font-size: 14px;
  color: #999;
  text-decoration: line-through;
}

.sales-info {
  font-size: 12px;
  color: #999;
  margin-left: auto;
}

/* 商品信息 */
.product-section {
  background: #fff;
  padding: 16px;
  margin-top: 8px;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  line-height: 1.5;
  margin-bottom: 8px;
}

.product-desc {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
}

/* 规格选择 */
.spec-section {
  background: #fff;
  padding: 16px;
  margin-top: 8px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.spec-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.spec-item {
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  color: #666;
  background: #f5f5f5;
  cursor: pointer;
  transition: all 0.2s;
}

.spec-item.active {
  background: rgba(255, 107, 129, 0.1);
  color: #ff6b81;
  border: 1px solid #ff6b81;
}

/* 数量选择 */
.quantity-section {
  background: #fff;
  padding: 16px;
  margin-top: 8px;
}

.quantity-control {
  display: flex;
  align-items: center;
  gap: 12px;
}

.qty-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.qty-value {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  min-width: 40px;
  text-align: center;
}

.stock-info {
  font-size: 12px;
  color: #999;
  margin-left: auto;
}

/* 底部占位 */
.bottom-placeholder {
  height: 80px;
}

/* 底部固定栏 */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: #fff;
  border-top: 1px solid #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 100;
}

.left-actions {
  display: flex;
  gap: 20px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  position: relative;
}

.cart-icon-wrap {
  position: relative;
}

.cart-badge {
  position: absolute;
  top: -6px;
  right: -10px;
  min-width: 16px;
  height: 16px;
  line-height: 16px;
  text-align: center;
  background: #ff6b81;
  color: #fff;
  font-size: 10px;
  border-radius: 8px;
  padding: 0 4px;
  font-weight: 600;
}

.action-item span {
  font-size: 11px;
  color: #666;
}

.right-actions {
  display: flex;
  gap: 10px;
}

.add-cart-btn {
  width: 120px;
  height: 40px;
  font-size: 14px;
  background: #fff !important;
  color: #ff6b81 !important;
  border: 1px solid #ff6b81 !important;
}

.buy-btn {
  width: 120px;
  height: 40px;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(255, 107, 129, 0.3);
}

:deep(.buy-btn) {
  border: none !important;
}
</style>
