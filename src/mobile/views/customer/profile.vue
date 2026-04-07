<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showToast } from 'vant'
import { useUserStore } from '@mobile/store/user'
import { useCustomerOrderStore } from '@mobile/store/customer-order'
import { storeToRefs } from 'pinia'

const router = useRouter()
const userStore = useUserStore()
const orderStore = useCustomerOrderStore()
const { userInfo } = storeToRefs(userStore)
const { orders } = storeToRefs(orderStore)

// 脱敏显示手机号
const displayPhone = computed(() => {
  const phone = userInfo.value?.phone || '138****8888'
  if (phone.length >= 11) {
    return phone.slice(0, 3) + '****' + phone.slice(7)
  }
  return phone
})

// 角色标签文本
const roleText = computed(() => {
  return userInfo.value?.role === 'beautician' ? '美容师' : '顾客'
})

// 美容服务订单统计（动态从 store 获取）
const serviceOrderCounts = computed(() => {
  const pendingConfirm = orders.value.filter((o) => o.status === 'pending_confirm').length
  const confirmed = orders.value.filter((o) => o.status === 'confirmed').length
  const pendingReview = orders.value.filter(
    (o) => o.status === 'completed' && !o.isReviewed
  ).length
  const completed = orders.value.filter((o) => o.status === 'completed' && o.isReviewed).length
  return { pendingConfirm, confirmed, pendingReview, completed }
})

// 跳转美容服务订单列表并高亮对应 Tab
const goToServiceOrders = (tab: string) => {
  router.push({ path: '/customer/orders', query: { tab } })
}

// 跳转商品订单列表并高亮对应 Tab
const goToProductOrders = (tab: string) => {
  router.push({ path: '/customer/product-orders', query: { tab } })
}

// 商品待收货数量（目前用 mock，后续可迁移到 store）
const productReceiveCount = ref(0)

// 功能列表
const menuItems = [
  { icon: 'star-o', title: '我的收藏', action: '收藏' },
  { icon: 'location-o', title: '收货地址', action: '地址' },
  { icon: 'setting-o', title: '设置', action: '设置' },
]

// 点击菜单项
const handleMenuClick = (action: string) => {
  showToast(`${action}功能开发中`)
}

// 退出登录
const handleLogout = async () => {
  try {
    await showConfirmDialog({
      title: '提示',
      message: '确定要退出登录吗？',
    })
    userStore.logout()
    showToast('已退出登录')
    router.replace('/login')
  } catch {
    // 用户取消
  }
}
</script>

<template>
  <div class="profile-container">
    <!-- 头部渐变区域 -->
    <div class="profile-header">
      <div class="user-info">
        <div class="avatar-wrapper">
          <img
            v-if="userInfo?.avatar"
            :src="userInfo.avatar"
            alt="头像"
            class="avatar"
          />
          <div v-else class="avatar avatar-placeholder">
            {{ userInfo?.name?.charAt(0) || '用' }}
          </div>
        </div>
        <div class="user-detail">
          <div class="user-name">{{ userInfo?.name || '顾客' }}</div>
          <div class="user-phone">{{ displayPhone }}</div>
          <div class="role-tag">{{ roleText }}</div>
        </div>
      </div>
    </div>

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <div class="stats-section">
        <div class="stats-card">
          <div class="stat-item">
            <div class="stat-value">{{ serviceOrderCounts.pendingConfirm + serviceOrderCounts.confirmed }}</div>
            <div class="stat-label">我的预约</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item" @click="goToServiceOrders('pending_confirm')">
            <div class="stat-value">{{ serviceOrderCounts.pendingConfirm }}</div>
            <div class="stat-label">待确认</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <div class="stat-value">{{ serviceOrderCounts.pendingReview }}</div>
            <div class="stat-label">待评价</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item" @click="goToProductOrders('pending_receive')">
            <div class="stat-value">{{ productReceiveCount }}</div>
            <div class="stat-label">待收货</div>
          </div>
        </div>
      </div>

      <!-- 服务订单入口 -->
      <div class="order-section">
        <div class="section-card">
          <div class="section-header">
            <div class="section-title">
              <van-icon name="service" size="18" color="#ff6b81" />
              <span>美容服务</span>
            </div>
            <div class="view-all" @click="goToServiceOrders('all')">
              查看全部 <van-icon name="arrow" size="12" />
            </div>
          </div>
          <div class="order-status">
            <div class="status-item" @click="goToServiceOrders('pending_confirm')">
              <div class="status-icon-wrapper">
                <van-icon name="clock" size="22" color="#ff6b81" />
                <div v-if="serviceOrderCounts.pendingConfirm > 0" class="status-badge">
                  {{ serviceOrderCounts.pendingConfirm }}
                </div>
              </div>
              <div class="status-label">待确认</div>
            </div>
            <div class="status-item" @click="goToServiceOrders('confirmed')">
              <div class="status-icon-wrapper">
                <van-icon name="passed" size="22" color="#1976d2" />
                <div v-if="serviceOrderCounts.confirmed > 0" class="status-badge">
                  {{ serviceOrderCounts.confirmed }}
                </div>
              </div>
              <div class="status-label">已确认</div>
            </div>
            <div class="status-item" @click="goToServiceOrders('completed')">
              <div class="status-icon-wrapper">
                <van-icon name="chat-o" size="22" color="#ff6b81" />
                <div v-if="serviceOrderCounts.pendingReview > 0" class="status-badge">
                  {{ serviceOrderCounts.pendingReview }}
                </div>
              </div>
              <div class="status-label">待评价</div>
            </div>
            <div class="status-item" @click="goToServiceOrders('completed')">
              <div class="status-icon-wrapper">
                <van-icon name="checked" size="22" color="#52c41a" />
              </div>
              <div class="status-label">已完成</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 商城订单入口 -->
      <div class="order-section">
        <div class="section-card">
          <div class="section-header">
            <div class="section-title">
              <van-icon name="bag" size="18" color="#ff6b81" />
              <span>商城订单</span>
            </div>
            <div class="view-all" @click="goToProductOrders('all')">
              查看全部 <van-icon name="arrow" size="12" />
            </div>
          </div>
          <div class="order-status">
            <div class="status-item" @click="goToProductOrders('pending_ship')">
              <div class="status-icon-wrapper">
                <van-icon name="logistics" size="22" color="#ff6b81" />
                <div v-if="productReceiveCount > 0" class="status-badge">
                  {{ productReceiveCount }}
                </div>
              </div>
              <div class="status-label">待发货</div>
            </div>
            <div class="status-item" @click="goToProductOrders('pending_receive')">
              <div class="status-icon-wrapper">
                <van-icon name="send-gift-o" size="22" color="#8e44ad" />
                <div v-if="productReceiveCount > 0" class="status-badge">
                  {{ productReceiveCount }}
                </div>
              </div>
              <div class="status-label">待收货</div>
            </div>
            <div class="status-item" @click="goToProductOrders('completed')">
              <div class="status-icon-wrapper">
                <van-icon name="chat-o" size="22" color="#ff6b81" />
              </div>
              <div class="status-label">待评价</div>
            </div>
            <div class="status-item" @click="goToProductOrders('completed')">
              <div class="status-icon-wrapper">
                <van-icon name="after-sale" size="22" color="#ff9f43" />
              </div>
              <div class="status-label">退款/售后</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 功能列表 -->
      <div class="menu-section">
        <div class="section-card">
          <div
            v-for="(item, index) in menuItems"
            :key="item.title"
            class="menu-item"
            :class="{ 'no-border': index === menuItems.length - 1 }"
            @click="handleMenuClick(item.action)"
          >
            <div class="menu-left">
              <van-icon :name="item.icon" size="22" color="#ff6b81" />
              <span class="menu-title">{{ item.title }}</span>
            </div>
            <van-icon name="arrow" size="14" color="#ccc" />
          </div>
        </div>
      </div>
    </div>

    <!-- 退出登录 -->
    <div class="logout-wrapper">
      <van-button
        plain
        round
        block
        class="logout-btn"
        @click="handleLogout"
      >
        退出登录
      </van-button>
    </div>
  </div>
</template>

<style scoped>
/* 容器 - 防止滚动条问题 */
.profile-container {
  width: 100%;
  min-height: 100vh;
  overflow-x: hidden;
  background: var(--xh-bg);
  -webkit-overflow-scrolling: touch;
}

/* 内容容器 */
.content-wrapper {
  padding: 0 16px;
  box-sizing: border-box;
  width: 100%;
}

/* 头部渐变 */
.profile-header {
  width: 100%;
  height: 180px;
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%);
  border-radius: 0 0 24px 24px;
  padding: 20px 16px 0;
  box-sizing: border-box;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar-wrapper {
  margin-bottom: -40px;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  object-fit: cover;
}

.avatar-placeholder {
  background: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 32px;
  font-weight: 600;
}

.user-detail {
  flex: 1;
  padding-left: 64px;
  padding-top: 8px;
}

.user-name {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 4px;
}

.user-phone {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 8px;
}

.role-tag {
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #fff;
  font-size: 12px;
  padding: 4px 12px;
  border-radius: 12px;
}

/* 统计卡片 */
.stats-section {
  margin-top: -30px;
  margin-bottom: 12px;
}

.stats-card {
  width: 100%;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  padding: 20px 0;
  box-sizing: border-box;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #ff6b81;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #666;
}

.stat-divider {
  width: 1px;
  height: 30px;
  background: #f0f0f0;
}

/* 订单区域 */
.order-section {
  margin-bottom: 12px;
}

.section-card {
  width: 100%;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  padding: 16px;
  box-sizing: border-box;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f5f5f5;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.view-all {
  font-size: 13px;
  color: #ff6b81;
  display: flex;
  align-items: center;
  gap: 2px;
  cursor: pointer;
}

.order-status {
  display: flex;
  justify-content: space-around;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.status-icon-wrapper {
  position: relative;
  width: 44px;
  height: 44px;
  background: rgba(255, 107, 129, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 16px;
  height: 16px;
  background: #ff4d4f;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  box-sizing: border-box;
}

.status-label {
  font-size: 12px;
  color: #666;
}

/* 功能列表 */
.menu-section {
  margin-bottom: 12px;
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
}

.menu-item.no-border {
  border-bottom: none;
}

.menu-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-title {
  font-size: 15px;
  color: #333;
}

/* 退出登录 */
.logout-wrapper {
  padding: 32px 0;
  padding-bottom: calc(32px + env(safe-area-inset-bottom));
}

.logout-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  border-color: var(--xh-primary) !important;
  color: var(--xh-primary) !important;
}

:deep(.logout-btn.van-button--plain) {
  background: transparent !important;
}
</style>
