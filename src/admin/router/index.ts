import { createRouter, createWebHashHistory } from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    public?: boolean
  }
}

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/admin/dashboard',
    },
    {
      path: '/admin/login',
      name: 'AdminLogin',
      component: () => import('@admin/views/login.vue'),
      meta: { public: true },
    },
    {
      path: '/admin',
      component: () => import('@admin/layout/index.vue'),
      redirect: '/admin/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'AdminDashboard',
          component: () => import('@admin/views/dashboard.vue'),
          meta: { title: '仪表盘' },
        },
        {
          path: 'beauticians',
          name: 'AdminBeauticians',
          component: () => import('@admin/views/beauticians.vue'),
          meta: { title: '美容师管理' },
        },
        {
          path: 'services',
          name: 'AdminServices',
          component: () => import('@admin/views/services.vue'),
          meta: { title: '服务项目管理' },
        },
        {
          path: 'appointments',
          name: 'AdminAppointments',
          component: () => import('@admin/views/appointments.vue'),
          meta: { title: '预约管理' },
        },
        {
          path: 'schedule',
          name: 'AdminSchedule',
          component: () => import('@admin/views/schedule.vue'),
          meta: { title: '排班管理' },
        },
        {
          path: 'product-orders',
          name: 'AdminProductOrders',
          component: () => import('@admin/views/product-orders.vue'),
          meta: { title: '商品订单' },
        },
        {
          path: 'products',
          name: 'AdminProducts',
          component: () => import('@admin/views/products.vue'),
          meta: { title: '商品管理' },
        },
        {
          path: 'statistics',
          name: 'AdminStatistics',
          component: () => import('@admin/views/statistics.vue'),
          meta: { title: '数据统计' },
        },
      ],
    },
  ],
})

// 路由守卫
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('admin_token')
  const role = localStorage.getItem('role')

  // 公开页面直接放行
  if (to.meta.public) {
    if (token && role === 'admin' && to.path !== '/admin/login') {
      next('/admin/dashboard')
    } else {
      next()
    }
    return
  }

  // 管理员页面需登录
  if (to.path.startsWith('/admin')) {
    if (!token || role !== 'admin') {
      next('/admin/login')
      return
    }
  }

  next()
})

export default router
