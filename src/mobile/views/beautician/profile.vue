<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog, showToast } from 'vant'
import { useUserStore } from '@mobile/store/user'
import { storeToRefs } from 'pinia'

const router = useRouter()
const userStore = useUserStore()
const { userInfo } = storeToRefs(userStore)

// 脱敏显示手机号
const displayPhone = computed(() => {
  const phone = userInfo.value?.phone || ''
  if (phone.length >= 11) {
    return phone.slice(0, 3) + '****' + phone.slice(7)
  }
  return phone
})

// 角色标签文本
const roleText = computed(() => {
  return userInfo.value?.role === 'beautician' ? '美容师' : '顾客'
})

// 美容师专属信息
const beauticianInfo = computed(() => ({
  rating: 4.9,
  experience: '5年',
  serviceCount: 1256,
}))

// 功能列表
const menuItems = [
  { icon: 'calendar-o', title: '我的排班', path: '/beautician/schedule' },
  { icon: 'records', title: '服务记录', path: '/beautician/service-records' },
  { icon: 'chart-trending-o', title: '业绩统计', path: '/beautician/stats' },
  { icon: 'setting-o', title: '设置', path: '' },
]

// 点击菜单项
const handleMenuClick = (path: string) => {
  if (path) {
    router.push(path)
  } else {
    showToast('功能开发中')
  }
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
  <div class="profile-page">
    <!-- 用户信息卡片 -->
    <div class="user-card">
      <div class="user-info">
        <div class="avatar-wrapper">
          <img
            v-if="userInfo?.avatar"
            :src="userInfo.avatar"
            alt="头像"
            class="avatar"
          />
          <div v-else class="avatar avatar-placeholder">
            {{ userInfo?.name?.charAt(0) || '美' }}
          </div>
        </div>
        <div class="user-detail">
          <div class="user-name">{{ userInfo?.name || '美容师' }}</div>
          <div class="user-phone">{{ displayPhone }}</div>
          <span class="role-tag">{{ roleText }}</span>
        </div>
      </div>

      <!-- 美容师专属信息 -->
      <div class="beautician-stats">
        <div class="stat-item">
          <div class="stat-value">{{ beauticianInfo.rating }}</div>
          <div class="stat-label">评分</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <div class="stat-value">{{ beauticianInfo.experience }}</div>
          <div class="stat-label">从业年限</div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <div class="stat-value">{{ beauticianInfo.serviceCount }}</div>
          <div class="stat-label">服务次数</div>
        </div>
      </div>
    </div>

    <!-- 功能列表 -->
    <div class="menu-section">
      <van-cell-group :border="false" class="menu-group">
        <van-cell
          v-for="item in menuItems"
          :key="item.title"
          :title="item.title"
          :icon="item.icon"
          is-link
          @click="handleMenuClick(item.path)"
        />
      </van-cell-group>
    </div>

    <!-- 退出登录按钮 -->
    <van-button
      plain
      danger
      block
      round
      class="logout-btn"
      @click="handleLogout"
    >
      退出登录
    </van-button>

    <!-- 底部占位 -->
    <div style="height: 40px"></div>
  </div>
</template>

<style scoped>
.profile-page {
  width: 100%;
  min-height: 100vh;
  background: var(--xh-bg);
  overflow-x: hidden;
  box-sizing: border-box;
}

/* 用户信息卡片 */
.user-card {
  width: 100%;
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%);
  border-radius: 0 0 24px 24px;
  padding: 24px 16px 20px;
  box-sizing: border-box;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.avatar-wrapper {
  flex-shrink: 0;
}

.avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: 3px solid rgba(255, 255, 255, 0.5);
}

.avatar-placeholder {
  background: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 24px;
  font-weight: 600;
}

.user-detail {
  flex: 1;
  color: #fff;
  min-width: 0;
}

.user-name {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-phone {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 8px;
}

.role-tag {
  display: inline-block;
  background: rgba(255, 255, 255, 0.25);
  color: #fff;
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 10px;
}

/* 美容师专属信息 */
.beautician-stats {
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  padding: 12px 0;
}

.stat-item {
  text-align: center;
  color: #fff;
  flex: 1;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
}

.stat-label {
  font-size: 12px;
  opacity: 0.85;
  margin-top: 2px;
}

.stat-divider {
  width: 1px;
  height: 30px;
  background: rgba(255, 255, 255, 0.3);
  flex-shrink: 0;
}

/* 功能列表 */
.menu-section {
  padding: 24px 16px;
  box-sizing: border-box;
  width: 100%;
}

.menu-group {
  border-radius: 16px;
  overflow: hidden;
}

:deep(.van-cell) {
  padding: 16px;
}

:deep(.van-cell-group) {
  background: var(--xh-card-bg);
}

:deep(.van-cell:not(:last-child)::after) {
  border-color: var(--xh-border);
}

/* 退出登录按钮 */
.logout-btn {
  margin: 0 16px;
  height: 48px;
  border-radius: 24px;
  font-size: 16px;
  width: calc(100% - 32px);
  box-sizing: border-box;
}
</style>
