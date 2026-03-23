import { createApp } from 'vue'
import { createPinia } from 'pinia'
import MobileApp from '@mobile/App.vue'
import mobileRouter from '@mobile/router'
import '@mobile/styles/theme.css'
// showConfirmDialog / showToast 等函数调用的样式必须显式引入
import 'vant/es/dialog/style'
import 'vant/es/toast/style'

const app = createApp(MobileApp)
const pinia = createPinia()

app.use(pinia)
app.use(mobileRouter)
app.mount('#app')
