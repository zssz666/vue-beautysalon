<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@mobile/store/user'
import { useCartStore } from '@mobile/store/cart'
import { storeToRefs } from 'pinia'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const cartStore = useCartStore()
const { userInfo, isLoggedIn } = storeToRefs(userStore)
const { totalCount } = storeToRefs(cartStore)

// 页面加载时从 localStorage 恢复登录状态
onMounted(() => {
  userStore.initFromStorage()
  cartStore.initFromStorage()
})

// TabBar 显示逻辑
const showTabBar = computed(() => {
  if (route.meta.hideTabBar) return false
  return isLoggedIn.value
})

// NavBar 显示逻辑
const showNavBar = computed(() => {
  if (route.meta.hideNavBar) return false
  if (route.path === '/login') return false
  return isLoggedIn.value
})

// 页面标题
const pageTitle = computed(() => {
  return (route.meta.title as string) || ''
})

// TabBar 配置 - 顾客端4个tab
const customerTabs = [
  { name: 'home', text: '首页', icon: 'wap-home-o', activeIcon: 'wap-home', paths: ['/customer/home'] },
  { name: 'booking', text: '预约', icon: 'calendar-o', activeIcon: 'calendar', paths: ['/customer/booking'] },
  { name: 'shop', text: '商品', icon: 'shopping-cart-o', activeIcon: 'shopping-cart', paths: ['/customer/shop'] },
  { name: 'profile', text: '我的', icon: 'user-o', activeIcon: 'user', paths: ['/customer/profile', '/customer/orders', '/customer/product-orders', '/customer/cart'] },
]

// TabBar 配置 - 美容师端4个tab
const beauticianTabs = [
  { name: 'dashboard', text: '工作台', icon: 'wap-home-o', activeIcon: 'wap-home', paths: ['/beautician/dashboard'] },
  { name: 'schedule', text: '排班', icon: 'calendar-o', activeIcon: 'calendar', paths: ['/beautician/schedule'] },
  { name: 'stats', text: '业绩', icon: 'chart-trending-o', activeIcon: 'chart-trending-o', paths: ['/beautician/stats'] },
  { name: 'profile', text: '我的', icon: 'user-o', activeIcon: 'user', paths: ['/beautician/profile', '/beautician/service-records'] },
]

// 根据角色获取 TabBar
const tabs = computed(() => {
  const role = userInfo.value?.role
  return role === 'beautician' ? beauticianTabs : customerTabs
})

// 当前激活的 TabBar 索引
const activeTab = computed(() => {
  const currentPath = route.path
  for (const tab of tabs.value) {
    if (tab.paths.some(p => currentPath.startsWith(p))) return tab.name
  }
  return tabs.value[0]?.name || 'home'
})

// TabBar 点击处理
const onTabChange = (name: string) => {
  // 未登录且不是登录页，跳转登录页
  if (!isLoggedIn.value && route.path !== '/login') {
    router.push('/login')
    return
  }

  const tab = tabs.value.find((t) => t.name === name)
  if (tab && tab.paths.length > 0) router.replace(tab.paths[0])
}
</script>

<template>
  <div class="mobile-root">
    <!-- 顶部导航栏 -->
    <van-nav-bar
      v-if="showNavBar"
      fixed
      placeholder
      :title="pageTitle"
      left-arrow
      @click-left="router.back()"
    />

    <!-- 内容区域 -->
    <div class="mobile-content">
      <router-view />
    </div>

    <!-- 底部 TabBar -->
    <van-tabbar
      v-if="showTabBar"
      fixed
      placeholder
      safe-area-inset-bottom
      :model-value="activeTab"
      @change="onTabChange"
    >
      <van-tabbar-item
        v-for="tab in tabs"
        :key="tab.name"
        :name="tab.name"
        :class="{ 'raised-tab': tab.name === 'booking' || tab.name === 'shop' }"
      >
        <template #icon>
          <van-badge v-if="tab.name === 'shop' && totalCount > 0" :content="totalCount > 99 ? '99+' : totalCount" max="99">
            <van-icon :name="activeTab === tab.name ? tab.activeIcon : tab.icon" size="22" />
          </van-badge>
          <van-icon v-else :name="activeTab === tab.name ? tab.activeIcon : tab.icon" size="22" />
        </template>
        {{ tab.text }}
      </van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<style scoped>
.mobile-root {
  width: 100%;
  min-height: 100vh;
  background: var(--xh-bg);
}

.mobile-content {
  min-height: calc(100vh - 96px);
}

/* 中间两个tab稍微上移，形成凸起效果 */
:deep(.raised-tab) {
  position: relative;
}

:deep(.raised-tab .van-tabbar-item__icon) {
  margin-bottom: 0;
}

:deep(.van-tabbar-item--active.raised-tab) {
  color: var(--xh-primary);
}
</style>
