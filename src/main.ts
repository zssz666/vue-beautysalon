import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { isMobile } from '@/shared/utils/device'

const pinia = createPinia()

// 移动端（顾客 / 美容师）
if (isMobile()) {
  const { default: MobileApp } = await import('@/mobile/App.vue')
  const { default: mobileRouter } = await import('@mobile/router')

  await import('@mobile/styles/theme.css')
  await import('vant/es/dialog/style')
  await import('vant/es/toast/style')

  const app = createApp(MobileApp)
  app.use(pinia)
  app.use(mobileRouter)
  app.mount('#app')

  console.log('[App] 移动端已启动')
}
// PC 管理后台
else {
  const { default: AdminApp } = await import('@/admin/App.vue')
  const { default: adminRouter } = await import('@admin/router')

  await import('element-plus/dist/index.css')
  const app = createApp(AdminApp)
  app.use(pinia)
  const { default: ElementPlus } = await import('element-plus')
  app.use(ElementPlus)
  app.use(adminRouter)
  app.mount('#app')

  console.log('[App] PC管理后台已启动')
}
