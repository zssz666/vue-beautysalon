import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    hideTabBar?: boolean
    hideNavBar?: boolean
    title?: string
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@mobile/views/login.vue'),
    meta: { hideTabBar: true, hideNavBar: true, title: '登录' },
  },
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/customer',
    redirect: '/customer/home',
  },
  {
    path: '/customer/home',
    name: 'CustomerHome',
    component: () => import('@mobile/views/customer/home.vue'),
    meta: { hideNavBar: true, hideTabBar: false, title: '首页' },
  },
  {
    path: '/customer/booking',
    name: 'CustomerBooking',
    component: () => import('@mobile/views/customer/booking.vue'),
    meta: { title: '预约服务' },
  },
  {
    path: '/customer/orders',
    name: 'CustomerOrders',
    component: () => import('@mobile/views/customer/orders.vue'),
    // 页面内已有自定义导航栏，避免与 App.vue 全局 van-nav-bar 重复
    meta: { title: '我的订单', hideNavBar: true },
  },
  {
    path: '/customer/profile',
    name: 'CustomerProfile',
    component: () => import('@mobile/views/customer/profile.vue'),
    meta: { title: '个人中心' },
  },
  {
    path: '/customer/shop',
    name: 'CustomerShop',
    component: () => import('@mobile/views/customer/shop.vue'),
    meta: { hideNavBar: true, title: '商城' },
  },
  {
    path: '/customer/product/:id',
    name: 'ProductDetail',
    component: () => import('@mobile/views/customer/product-detail.vue'),
    meta: { title: '商品详情' },
  },
  {
    path: '/customer/cart',
    name: 'CustomerCart',
    component: () => import('@mobile/views/customer/cart.vue'),
    meta: { title: '购物车', hideNavBar: true },
  },
  {
    path: '/customer/checkout',
    name: 'CustomerCheckout',
    component: () => import('@mobile/views/customer/checkout.vue'),
    meta: { title: '确认订单', hideTabBar: true },
  },
  {
    path: '/customer/product-orders',
    name: 'CustomerProductOrders',
    component: () => import('@mobile/views/customer/product-orders.vue'),
    meta: { title: '商品订单' },
  },
  {
    path: '/beautician',
    redirect: '/beautician/dashboard',
  },
  {
    path: '/beautician/dashboard',
    name: 'BeauticianDashboard',
    component: () => import('@mobile/views/beautician/dashboard.vue'),
    meta: { hideNavBar: true, title: '工作台' },
  },
  {
    path: '/beautician/schedule',
    name: 'BeauticianSchedule',
    component: () => import('@mobile/views/beautician/schedule.vue'),
    meta: { title: '我的排班' },
  },
  {
    path: '/beautician/profile',
    name: 'BeauticianProfile',
    component: () => import('@mobile/views/beautician/profile.vue'),
    meta: { title: '个人中心' },
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

// 路由守卫
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('beauty_token')
  const userInfoStr = localStorage.getItem('beauty_user_info')
  const userInfo = userInfoStr ? JSON.parse(userInfoStr) : null
  const userRole = userInfo?.role || null

  // 访问 /login：如果已登录，根据 role 重定向到对应首页
  if (to.path === '/login') {
    if (token && userRole) {
      if (userRole === 'beautician') {
        next('/beautician/dashboard')
      } else {
        next('/customer/home')
      }
      return
    }
    next()
    return
  }

  // 未登录，跳转到登录页
  if (!token) {
    next('/login')
    return
  }

  // 权限控制：顾客不能访问美容师页面，美容师不能访问顾客页面
  const isCustomerRoute = to.path.startsWith('/customer')
  const isBeauticianRoute = to.path.startsWith('/beautician')

  if (isCustomerRoute && userRole === 'beautician') {
    next('/beautician/dashboard')
    return
  }

  if (isBeauticianRoute && userRole === 'customer') {
    next('/customer/home')
    return
  }

  next()
})

export default router
