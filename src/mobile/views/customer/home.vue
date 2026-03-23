<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

const router = useRouter()

// 滚动相关
const isScrolled = ref(false)
const handleScroll = () => {
  isScrolled.value = window.scrollY > 10
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

// 刷新状态
const refreshing = ref(false)
const loading = ref(false)

// 分类数据
const categories = [
  { name: '面部护理', icon: 'brush-o', gradient: 'linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%)' },
  { name: '身体SPA', icon: 'goods-o', gradient: 'linear-gradient(135deg, #a18cd1 0%, #bc9ff5 100%)' },
  { name: '美甲美睫', icon: 'gem-o', gradient: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)' },
  { name: '美发造型', icon: 'hair-dryer', gradient: 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)' },
  { name: '皮肤管理', icon: 'medical-bottle-o', gradient: 'linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)' },
  { name: '精致彩妆', icon: 'color-o', gradient: 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)' },
]

const activeCategory = ref('')

// 筛选标签
const filterTabs = ['推荐', '附近', '好评优先', '价格最低', '最新上架']
const activeFilter = ref('推荐')

// 点击分类
const handleCategoryClick = (category: string) => {
  console.log('点击分类:', category)
  showToast(`筛选${category}服务`)
}

// 服务瀑布流数据
interface Service {
  id: number
  title: string
  price: number
  originalPrice?: number
  image: string
  imageHeight: number
  beauticianName: string
  beauticianAvatar: string
  likes: number
}

const services = ref<Service[]>([
  {
    id: 1,
    title: '深层清洁·温和护肤',
    price: 299,
    originalPrice: 399,
    image: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=400&h=480&fit=crop',
    imageHeight: 240,
    beauticianName: 'Alice',
    beauticianAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop',
    likes: 128,
  },
  {
    id: 2,
    title: '玻尿酸补水套餐',
    price: 399,
    image: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?w=400&h=300&fit=crop',
    imageHeight: 180,
    beauticianName: 'Bella',
    beauticianAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop',
    likes: 256,
  },
  {
    id: 3,
    title: '肩颈SPA放松',
    price: 399,
    originalPrice: 499,
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=440&fit=crop',
    imageHeight: 220,
    beauticianName: 'Cathy',
    beauticianAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop',
    likes: 89,
  },
  {
    id: 4,
    title: '日式美甲·渐变款',
    price: 199,
    image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&h=400&fit=crop',
    imageHeight: 200,
    beauticianName: 'Daisy',
    beauticianAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&h=80&fit=crop',
    likes: 312,
  },
  {
    id: 5,
    title: '精油按摩全身放松',
    price: 499,
    originalPrice: 699,
    image: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=400&h=520&fit=crop',
    imageHeight: 260,
    beauticianName: 'Emma',
    beauticianAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=80&h=80&fit=crop',
    likes: 167,
  },
  {
    id: 6,
    title: '光子嫩肤·科技美肤',
    price: 899,
    image: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=400&h=300&fit=crop',
    imageHeight: 190,
    beauticianName: 'Fiona',
    beauticianAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop',
    likes: 234,
  },
  {
    id: 7,
    title: '小气泡深层清洁',
    price: 259,
    originalPrice: 329,
    image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=420&fit=crop',
    imageHeight: 210,
    beauticianName: 'Grace',
    beauticianAvatar: 'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?w=80&h=80&fit=crop',
    likes: 145,
  },
  {
    id: 8,
    title: '水光针注射套餐',
    price: 1299,
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=460&fit=crop',
    imageHeight: 230,
    beauticianName: 'Helen',
    beauticianAvatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=80&h=80&fit=crop',
    likes: 198,
  },
])

// 跳转到预约页
const goToDetail = (service: Service) => {
  router.push({
    path: '/customer/booking',
    query: { serviceId: String(service.id) },
  })
}

// 下拉刷新
const onRefresh = () => {
  setTimeout(() => {
    refreshing.value = false
    showToast('刷新成功')
  }, 1000)
}

// 加载更多
const onLoad = () => {
  setTimeout(() => {
    loading.value = false
  }, 1000)
}

// 收藏
const handleCollect = (service: Service, event: Event) => {
  event.stopPropagation()
  showToast('收藏成功')
}
</script>

<template>
  <div class="customer-home">
    <!-- 1. 顶部固定导航区 -->
    <div class="top-nav" :class="{ 'is-scrolled': isScrolled }">
      <div class="nav-location">
        <van-icon name="location" size="14" color="#666" />
        <span class="location-text">成都市</span>
      </div>
      <div class="nav-search">
        <van-icon name="search" size="14" color="#999" />
        <input type="text" placeholder="搜索美容项目/美容师" class="search-input" />
      </div>
      <div class="nav-message">
        <van-icon name="bell" size="20" color="#666" />
        <span class="message-badge"></span>
      </div>
    </div>

    <!-- 2. 分类快捷入口 -->
    <div class="category-section">
      <div class="category-scroll">
        <div
          v-for="category in categories"
          :key="category.name"
          class="category-item"
          @click="handleCategoryClick(category.name)"
        >
          <div class="category-icon" :style="{ background: category.gradient }">
            <van-icon :name="category.icon" size="24" color="#fff" />
          </div>
          <div class="category-name">{{ category.name }}</div>
        </div>
      </div>
    </div>

    <!-- 3. 筛选标签栏 -->
    <div class="filter-section">
      <div class="filter-scroll">
        <div
          v-for="tab in filterTabs"
          :key="tab"
          class="filter-tab"
          :class="{ active: activeFilter === tab }"
          @click="activeFilter = tab"
        >
          {{ tab }}
        </div>
      </div>
    </div>

    <!-- 4. 瀑布流内容区 -->
    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <div class="waterfall-container">
        <!-- 左列 -->
        <div class="waterfall-column">
          <div
            v-for="service in services.filter((_, i) => i % 2 === 0)"
            :key="service.id"
            class="waterfall-card"
            @click="goToDetail(service)"
          >
            <div class="card-image-wrapper">
              <img
                :src="service.image"
                :alt="service.title"
                class="card-image"
                :style="{ height: service.imageHeight + 'px' }"
                loading="lazy"
              />
              <div class="collect-btn" @click="handleCollect(service, $event)">
                <van-icon name="like-o" size="16" color="#fff" />
              </div>
            </div>
            <div class="card-content">
              <div class="card-title">{{ service.title }}</div>
              <div class="card-price-row">
                <span class="price">¥{{ service.price }}</span>
                <span v-if="service.originalPrice" class="original-price">¥{{ service.originalPrice }}</span>
              </div>
              <div class="card-footer">
                <div class="beautician-info">
                  <img :src="service.beauticianAvatar" :alt="service.beauticianName" class="beautician-avatar" />
                  <span class="beautician-name">{{ service.beauticianName }}</span>
                </div>
                <div class="likes">
                  <van-icon name="like-o" size="12" color="#999" />
                  <span class="likes-count">{{ service.likes }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右列 -->
        <div class="waterfall-column">
          <div
            v-for="service in services.filter((_, i) => i % 2 === 1)"
            :key="service.id"
            class="waterfall-card"
            @click="goToDetail(service)"
          >
            <div class="card-image-wrapper">
              <img
                :src="service.image"
                :alt="service.title"
                class="card-image"
                :style="{ height: service.imageHeight + 'px' }"
                loading="lazy"
              />
              <div class="collect-btn" @click="handleCollect(service, $event)">
                <van-icon name="like-o" size="16" color="#fff" />
              </div>
            </div>
            <div class="card-content">
              <div class="card-title">{{ service.title }}</div>
              <div class="card-price-row">
                <span class="price">¥{{ service.price }}</span>
                <span v-if="service.originalPrice" class="original-price">¥{{ service.originalPrice }}</span>
              </div>
              <div class="card-footer">
                <div class="beautician-info">
                  <img :src="service.beauticianAvatar" :alt="service.beauticianName" class="beautician-avatar" />
                  <span class="beautician-name">{{ service.beauticianName }}</span>
                </div>
                <div class="likes">
                  <van-icon name="like-o" size="12" color="#999" />
                  <span class="likes-count">{{ service.likes }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 加载更多 -->
      <div class="loading-more">
        <van-loading v-if="loading" type="spinner" size="16" color="#ff6b81" />
        <span v-else>正在加载更多...</span>
      </div>
    </van-pull-refresh>

    <!-- 5. 悬浮操作按钮 -->
    <div class="fab-button">
      <van-icon name="plus" size="24" color="#fff" />
    </div>
  </div>
</template>

<style scoped>
.customer-home {
  min-height: 100vh;
  background: var(--xh-bg);
  padding-bottom: 80px;
}

/* 1. 顶部固定导航区 */
.top-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 56px;
  z-index: 100;
  display: flex;
  align-items: center;
  padding: 0 12px;
  gap: 10px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.top-nav.is-scrolled {
  box-shadow: 0 1px 0 rgba(0, 0, 0, 0.05);
}

.nav-location {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.location-text {
  font-size: 14px;
  color: #666;
}

.nav-search {
  flex: 1;
  height: 36px;
  background: #f5f5f5;
  border-radius: 20px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  gap: 8px;
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #333;
  outline: none;
}

.search-input::placeholder {
  color: #999;
}

.nav-message {
  position: relative;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.message-badge {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 8px;
  height: 8px;
  background: #ff6b81;
  border-radius: 50%;
  border: 2px solid #fff;
}

/* 2. 分类快捷入口 */
.category-section {
  background: #fff;
  padding: 16px 0;
  margin-top: 56px;
}

.category-scroll {
  display: flex;
  overflow-x: auto;
  padding: 0 12px;
  scrollbar-width: none;
}

.category-scroll::-webkit-scrollbar {
  display: none;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 60px;
  margin-right: 20px;
  cursor: pointer;
}

.category-item:active {
  opacity: 0.8;
}

.category-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.category-name {
  font-size: 12px;
  color: #333;
  margin-top: 8px;
  white-space: nowrap;
}

/* 3. 筛选标签栏 */
.filter-section {
  position: sticky;
  top: 56px;
  z-index: 90;
  background: #fff;
  border-bottom: 1px solid #f5f5f5;
}

.filter-scroll {
  display: flex;
  overflow-x: auto;
  padding: 12px 12px;
  scrollbar-width: none;
}

.filter-scroll::-webkit-scrollbar {
  display: none;
}

.filter-tab {
  font-size: 14px;
  color: #666;
  white-space: nowrap;
  padding: 6px 12px;
  margin-right: 20px;
  position: relative;
  cursor: pointer;
  transition: color 0.2s;
}

.filter-tab.active {
  color: #ff6b81;
  font-weight: 600;
}

.filter-tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 16px;
  height: 2px;
  background: #ff6b81;
  border-radius: 1px;
}

/* 4. 瀑布流内容区 */
.waterfall-container {
  display: flex;
  gap: 10px;
  padding: 10px 12px;
}

.waterfall-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.waterfall-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.waterfall-card:active {
  transform: scale(0.98);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.card-image-wrapper {
  position: relative;
}

.card-image {
  width: 100%;
  object-fit: cover;
  display: block;
}

.collect-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.collect-btn:active {
  transform: scale(0.9);
}

.card-content {
  padding: 10px;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 8px;
}

.card-price-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 8px;
}

.price {
  font-size: 16px;
  font-weight: 700;
  color: #ff6b81;
}

.original-price {
  font-size: 12px;
  color: #999;
  text-decoration: line-through;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.beautician-info {
  display: flex;
  align-items: center;
  gap: 6px;
}

.beautician-avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
}

.beautician-name {
  font-size: 12px;
  color: #666;
}

.likes {
  display: flex;
  align-items: center;
  gap: 4px;
}

.likes-count {
  font-size: 12px;
  color: #999;
}

/* 加载更多 */
.loading-more {
  text-align: center;
  padding: 20px 0;
  color: #999;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

/* 5. 悬浮操作按钮 */
.fab-button {
  position: fixed;
  right: 20px;
  bottom: 90px;
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(255, 107, 129, 0.4);
  cursor: pointer;
  z-index: 90;
  transition: transform 0.2s;
}

.fab-button:active {
  transform: scale(0.95);
}
</style>
