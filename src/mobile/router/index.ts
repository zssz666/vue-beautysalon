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
    meta: { title: '我的订单', hideNavBar: true },
  },
  {
    path: '/customer/order/:id',
    name: 'CustomerOrderDetail',
    component: () => import('@mobile/views/customer/order-detail.vue'),
    meta: { title: '订单详情', hideNavBar: true },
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
    meta: { title: '商品订单', hideNavBar: true },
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
  {
    path: '/beautician/stats',
    name: 'BeauticianStats',
    component: () => import('@mobile/views/beautician/stats.vue'),
    meta: { title: '业绩统计', hideNavBar: true },
  },
  {
    path: '/beautician/service-records',
    name: 'BeauticianServiceRecords',
    component: () => import('@mobile/views/beautician/service-records.vue'),
    meta: { title: '服务记录', hideNavBar: true },
  },
  {
    path: '/beautician/service-record-form/:id',
    name: 'BeauticianServiceRecordForm',
    component: () => import('@mobile/views/beautician/service-record-form.vue'),
    meta: { title: '填写服务记录', hideNavBar: true },
  },
  {
    path: '/beautician/appointment/:id',
    name: 'BeauticianAppointmentDetail',
    component: () => import('@mobile/views/beautician/appointment-detail.vue'),
    meta: { title: '预约详情', hideNavBar: true },
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

// 路由守卫
router.beforeEach((to, _from, next) => {
  // 访问 /login：已登录根据 role 重定向，否则放行
  if (to.path === '/login') {
    const token = localStorage.getItem('beauty_token')
    const userInfoStr = localStorage.getItem('beauty_user_info')
    if (token && userInfoStr) {
      try {
        const userInfo = JSON.parse(userInfoStr)
        if (userInfo.role === 'admin') {
          // 管理员强制退出移动端
          next('/login')
          return
        }
        if (userInfo.role === 'beautician') {
          next('/beautician/dashboard')
        } else {
          next('/customer/home')
        }
        return
      } catch {}
    }
    next()
    return
  }

  // 未登录，跳转登录页
  const token = localStorage.getItem('beauty_token')
  const userInfoStr = localStorage.getItem('beauty_user_info')

  if (!token) {
    next('/login')
    return
  }

  let userRole: string = 'customer'
  try {
    userRole = JSON.parse(userInfoStr || '{}').role || 'customer'
  } catch {}

  // 管理员禁止进入移动端
  if (userRole === 'admin') {
    next('/login')
    return
  }

  // 角色路由隔离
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
