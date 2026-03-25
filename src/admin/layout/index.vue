<template>
  <el-container class="layout-container">
    <!-- 左侧侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '220px'" class="aside">
      <!-- Logo 区域 -->
      <div class="logo-area" :class="{ collapsed: isCollapse }">
        <img v-if="!isCollapse" src="../public/logo.svg" class="logo-img" alt="logo" @error="handleImgError" />
        <span v-if="!isCollapse" class="logo-text">Beauty Admin</span>
        <el-icon v-else><Shop /></el-icon>
      </div>

      <!-- 菜单 -->
      <el-scrollbar class="menu-scrollbar">
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          :collapse-transition="false"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#ff6b81"
          class="sidebar-menu"
        >
          <el-menu-item index="/admin/dashboard" @click="go('/admin/dashboard')">
            <el-icon><DataLine /></el-icon>
            <template #title>仪表盘</template>
          </el-menu-item>

          <el-menu-item index="/admin/beauticians" @click="go('/admin/beauticians')">
            <el-icon><User /></el-icon>
            <template #title>美容师管理</template>
          </el-menu-item>

          <el-menu-item index="/admin/services" @click="go('/admin/services')">
            <el-icon><Service /></el-icon>
            <template #title>服务项目管理</template>
          </el-menu-item>

          <el-menu-item index="/admin/appointments" @click="go('/admin/appointments')">
            <el-icon><Calendar /></el-icon>
            <template #title>预约管理</template>
          </el-menu-item>

          <el-menu-item index="/admin/schedule" @click="go('/admin/schedule')">
            <el-icon><Timer /></el-icon>
            <template #title>排班管理</template>
          </el-menu-item>

          <el-menu-item index="/admin/product-orders" @click="go('/admin/product-orders')">
            <el-icon><ShoppingCart /></el-icon>
            <template #title>商品订单</template>
          </el-menu-item>

          <el-menu-item index="/admin/products" @click="go('/admin/products')">
            <el-icon><Goods /></el-icon>
            <template #title>商品管理</template>
          </el-menu-item>

          <el-menu-item index="/admin/statistics" @click="go('/admin/statistics')">
            <el-icon><TrendCharts /></el-icon>
            <template #title>数据统计</template>
          </el-menu-item>
        </el-menu>
      </el-scrollbar>
    </el-aside>

    <!-- 右侧主体 -->
    <el-container>
      <!-- 顶部 Header -->
      <el-header class="header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="isCollapse = !isCollapse">
            <Expand v-if="isCollapse" />
            <Fold v-else />
          </el-icon>

          <!-- 面包屑 -->
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <!-- 全屏按钮 -->
          <el-icon class="header-icon" title="全屏" @click="toggleFullScreen">
            <FullScreen />
          </el-icon>

          <!-- 用户信息 -->
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" style="background: linear-gradient(135deg, #ff6b81, #ff8a9b)">
                {{ adminName }}
              </el-avatar>
              <span class="username">{{ adminName }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>个人中心
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 内容区 -->
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  DataLine, User, Service, Calendar, Goods, TrendCharts,
  Fold, Expand, FullScreen, ArrowDown, SwitchButton, Shop,
  Timer, ShoppingCart,
} from '@element-plus/icons-vue'
import { ElMessageBox } from 'element-plus'

const router = useRouter()
const route = useRoute()
const isCollapse = ref(false)

const adminName = ref('管理员')

onMounted(() => {
  try {
    const userStr = localStorage.getItem('admin_user')
    if (userStr) {
      const user = JSON.parse(userStr)
      adminName.value = user.name || '管理员'
    }
  } catch {}
})

const activeMenu = computed(() => route.path)

const menuTitleMap: Record<string, string> = {
  '/admin/dashboard': '仪表盘',
  '/admin/beauticians': '美容师管理',
  '/admin/services': '服务项目管理',
  '/admin/appointments': '预约管理',
  '/admin/schedule': '排班管理',
  '/admin/product-orders': '商品订单',
  '/admin/products': '商品管理',
  '/admin/statistics': '数据统计',
}

const currentTitle = computed(() => menuTitleMap[route.path] || '')

const go = (path: string) => {
  router.push(path)
}

const handleImgError = (e: Event) => {
  const img = e.target as HTMLImageElement
  img.style.display = 'none'
}

const toggleFullScreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

const handleCommand = async (command: string) => {
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
      localStorage.removeItem('admin_token')
      localStorage.removeItem('role')
      localStorage.removeItem('admin_user')
      router.replace('/admin/login')
    } catch {}
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  overflow: hidden;
}

/* 侧边栏 */
.aside {
  background: #304156;
  transition: width 0.3s;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.logo-area {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  overflow: hidden;
  white-space: nowrap;
}

.logo-area.collapsed {
  justify-content: center;
}

.logo-img {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
}

.logo-text {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 1px;
}

:deep(.el-icon) {
  color: #fff;
  font-size: 20px;
}

.menu-scrollbar {
  flex: 1;
  overflow-y: auto;
}

:deep(.el-scrollbar__wrap) {
  overflow-x: hidden;
}

:deep(.sidebar-menu) {
  border-right: none;
}

:deep(.el-menu-item) {
  height: 50px;
  line-height: 50px;
  margin: 4px 8px;
  border-radius: 8px;
}

:deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.08) !important;
}

:deep(.el-menu-item.is-active) {
  background: rgba(255, 107, 129, 0.15) !important;
}

:deep(.el-menu-item .el-icon) {
  margin-right: 8px;
  font-size: 18px;
}

/* 顶部 Header */
.header {
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.collapse-btn {
  font-size: 20px;
  color: #606266;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background 0.2s;
}

.collapse-btn:hover {
  background: #f5f7fa;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  font-size: 18px;
  color: #606266;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background 0.2s;
}

.header-icon:hover {
  background: #f5f7fa;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: background 0.2s;
}

.user-info:hover {
  background: #f5f7fa;
}

.username {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

/* 内容区 */
.main {
  background: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
}
</style>
