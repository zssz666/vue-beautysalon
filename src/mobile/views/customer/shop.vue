<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

const router = useRouter()

// 分类数据
const categories = [
  { id: 'all', name: '全部' },
  { id: 'mask', name: '面膜' },
  { id: 'serum', name: '精华' },
  { id: 'lotion', name: '乳液' },
  { id: 'cleanser', name: '洁面' },
  { id: 'sunscreen', name: '防晒' },
  { id: '套装', name: '套装' },
]

// 当前选中的分类
const activeCategory = ref('all')

// 搜索关键词
const searchQuery = ref('')

// Mock 商品数据
const productsData = [
  {
    id: 1,
    name: '玻尿酸补水面膜 25ml*10片',
    image: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=400&h=400&fit=crop',
    price: 89,
    originalPrice: 129,
    sales: 2340,
    tags: ['热卖', '补水'],
    category: 'mask',
  },
  {
    id: 2,
    name: '玻尿酸原液精华 30ml',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop',
    price: 199,
    originalPrice: 299,
    sales: 856,
    tags: ['爆款', '保湿'],
    category: 'serum',
  },
  {
    id: 3,
    name: '氨基酸洁面乳 100ml',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop',
    price: 59,
    originalPrice: 89,
    sales: 3420,
    tags: ['温和', '洁面'],
    category: 'cleanser',
  },
  {
    id: 4,
    name: '防晒霜 SPF50+ 50g',
    image: 'https://images.unsplash.com/photo-1556227834-09f1de7a7d14?w=400&h=400&fit=crop',
    price: 129,
    originalPrice: 199,
    sales: 1205,
    tags: ['防晒', '夏季必备'],
    category: 'sunscreen',
  },
  {
    id: 5,
    name: '保湿乳液 120ml',
    image: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?w=400&h=400&fit=crop',
    price: 159,
    originalPrice: 219,
    sales: 678,
    tags: ['滋润', '日常'],
    category: 'lotion',
  },
  {
    id: 6,
    name: '护肤三件套 洁面+水+乳',
    image: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=400&h=400&fit=crop',
    price: 399,
    originalPrice: 599,
    sales: 567,
    tags: ['套装', '礼盒'],
    category: '套装',
  },
  {
    id: 7,
    name: '眼霜 淡化黑眼圈 15ml',
    image: 'https://images.unsplash.com/photo-1617897903246-719242758050?w=400&h=400&fit=crop',
    price: 259,
    originalPrice: 359,
    sales: 890,
    tags: ['眼霜', '抗皱'],
    category: 'serum',
  },
  {
    id: 8,
    name: '睡眠面膜 免洗 100ml',
    image: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=400&h=400&fit=crop',
    price: 129,
    originalPrice: 169,
    sales: 1560,
    tags: ['睡眠面膜', '急救'],
    category: 'mask',
  },
]

// 购物车数量
const cartCount = ref(3)

// 根据分类筛选商品
const filteredProducts = computed(() => {
  if (activeCategory.value === 'all') {
    return productsData
  }
  return productsData.filter((p) => p.category === activeCategory.value)
})

// 选择分类
const selectCategory = (categoryId: string) => {
  activeCategory.value = categoryId
}

// 添加到购物车
const addToCart = (product: any, event: Event) => {
  event.stopPropagation()
  cartCount.value++
  showToast('已加入购物车')
}

// 进入商品详情
const goToDetail = (productId: number) => {
  router.push(`/customer/product/${productId}`)
}

// 格式化销量
const formatSales = (sales: number) => {
  if (sales >= 1000) {
    return `${(sales / 1000).toFixed(1)}万+`
  }
  return sales.toString()
}
</script>

<template>
  <div class="shop-page">
    <!-- 顶部搜索栏 -->
    <div class="search-bar">
      <van-icon name="search" size="18" color="#999" />
      <input
        v-model="searchQuery"
        type="text"
        placeholder="搜索护肤品、面膜、精华..."
        class="search-input"
      />
    </div>

    <!-- 分类标签 -->
    <div class="category-scroll">
      <div class="category-list">
        <div
          v-for="cat in categories"
          :key="cat.id"
          class="category-item"
          :class="{ active: activeCategory === cat.id }"
          @click="selectCategory(cat.id)"
        >
          {{ cat.name }}
        </div>
      </div>
    </div>

    <!-- 商品瀑布流列表 -->
    <div class="product-list">
      <div class="product-column">
        <div
          v-for="product in filteredProducts.filter((_, i) => i % 2 === 0)"
          :key="product.id"
          class="product-card"
          @click="goToDetail(product.id)"
        >
          <div class="product-image">
            <img :src="product.image" :alt="product.name" />
            <div class="product-tags">
              <span v-for="tag in product.tags" :key="tag" class="product-tag">{{ tag }}</span>
            </div>
            <div class="add-cart-btn" @click="addToCart(product, $event)">
              <van-icon name="shopping-cart" size="14" />
            </div>
          </div>
          <div class="product-info">
            <div class="product-name">{{ product.name }}</div>
            <div class="product-bottom">
              <div class="product-price">
                <span class="price-symbol">¥</span>
                <span class="price-value">{{ product.price }}</span>
                <span class="price-original">¥{{ product.originalPrice }}</span>
              </div>
              <div class="product-sales">已售{{ formatSales(product.sales) }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="product-column">
        <div
          v-for="product in filteredProducts.filter((_, i) => i % 2 === 1)"
          :key="product.id"
          class="product-card"
          @click="goToDetail(product.id)"
        >
          <div class="product-image">
            <img :src="product.image" :alt="product.name" />
            <div class="product-tags">
              <span v-for="tag in product.tags" :key="tag" class="product-tag">{{ tag }}</span>
            </div>
            <div class="add-cart-btn" @click="addToCart(product, $event)">
              <van-icon name="shopping-cart" size="14" />
            </div>
          </div>
          <div class="product-info">
            <div class="product-name">{{ product.name }}</div>
            <div class="product-bottom">
              <div class="product-price">
                <span class="price-symbol">¥</span>
                <span class="price-value">{{ product.price }}</span>
                <span class="price-original">¥{{ product.originalPrice }}</span>
              </div>
              <div class="product-sales">已售{{ formatSales(product.sales) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 悬浮购物车按钮 -->
    <div class="floating-cart" @click="router.push('/customer/cart')">
      <van-icon name="shopping-cart" size="24" />
      <div v-if="cartCount > 0" class="cart-badge">{{ cartCount > 99 ? '99+' : cartCount }}</div>
    </div>
  </div>
</template>

<style scoped>
.shop-page {
  min-height: 100vh;
  background: var(--xh-bg);
  padding-bottom: 20px;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 20px;
  margin: 12px 16px;
  padding: 10px 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  margin-left: 8px;
  font-size: 14px;
  background: transparent;
}

.search-input::placeholder {
  color: #999;
}

/* 分类标签 */
.category-scroll {
  background: #fff;
  padding: 8px 0 12px;
  margin-bottom: 8px;
}

.category-list {
  display: flex;
  overflow-x: auto;
  padding: 0 12px;
  gap: 8px;
  scrollbar-width: none;
}

.category-list::-webkit-scrollbar {
  display: none;
}

.category-item {
  flex-shrink: 0;
  padding: 8px 16px;
  border-radius: 16px;
  font-size: 14px;
  color: #666;
  background: #f5f5f5;
  transition: all 0.2s;
  cursor: pointer;
}

.category-item.active {
  background: rgba(255, 107, 129, 0.1);
  color: #ff6b81;
  font-weight: 500;
}

/* 瀑布流商品列表 */
.product-list {
  display: flex;
  padding: 0 8px;
  gap: 8px;
}

.product-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 商品卡片 */
.product-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s;
}

.product-card:active {
  transform: scale(0.98);
}

.product-image {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  background: #f5f5f5;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-tags {
  position: absolute;
  top: 8px;
  left: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.product-tag {
  background: rgba(255, 107, 129, 0.9);
  color: #fff;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
}

.add-cart-btn {
  position: absolute;
  bottom: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  background: rgba(255, 107, 129, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  transition: transform 0.2s;
}

.add-cart-btn:active {
  transform: scale(0.9);
}

.product-info {
  padding: 10px;
}

.product-name {
  font-size: 13px;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 8px;
}

.product-bottom {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.product-price {
  display: flex;
  align-items: baseline;
}

.price-symbol {
  font-size: 12px;
  color: #ff6b81;
  font-weight: 600;
}

.price-value {
  font-size: 16px;
  color: #ff6b81;
  font-weight: 700;
}

.price-original {
  font-size: 11px;
  color: #999;
  text-decoration: line-through;
  margin-left: 4px;
}

.product-sales {
  font-size: 11px;
  color: #999;
}

/* 悬浮购物车 */
.floating-cart {
  position: fixed;
  bottom: 100px;
  right: 16px;
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 4px 12px rgba(255, 107, 129, 0.4);
  cursor: pointer;
  z-index: 100;
}

.cart-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  background: #ff4d4f;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}
</style>
