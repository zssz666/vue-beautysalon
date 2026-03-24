<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import { useUserStore } from '@mobile/store/user'
import XhCard from '@mobile/components/XhCard.vue'

const router = useRouter()
const userStore = useUserStore()

const phone = ref('')
const code = ref('')
const isSending = ref(false)
const countdown = ref(0)
const isLoading = ref(false)

// 页面加载时检查是否已登录
onMounted(() => {
  if (userStore.isLoggedIn) {
    const role = userStore.checkRole()
    // 管理员不允许进入移动端
    if (role === 'admin') {
      router.replace('/login')
      return
    }
    router.replace(role === 'beautician' ? '/beautician/dashboard' : '/customer/home')
  }
})

// 发送验证码
const handleSendCode = () => {
  if (!/^1\d{10}$/.test(phone.value)) {
    showToast('请输入正确手机号')
    return
  }
  if (countdown.value > 0) return

  isSending.value = true
  setTimeout(() => {
    isSending.value = false
    countdown.value = 60
    code.value = '123456'
    showToast('验证码已发送')

    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) clearInterval(timer)
    }, 1000)
  }, 500)
}

// 登录
const handleLogin = async () => {
  if (!/^1\d{10}$/.test(phone.value)) {
    showToast('请输入正确手机号')
    return
  }

  if (!code.value || code.value.length !== 6) {
    showToast('请输入6位验证码')
    return
  }

  isLoading.value = true

  try {
    await userStore.login(phone.value, code.value)

    const role = userStore.checkRole()

    // 管理员不允许登录移动端
    if (role === 'admin') {
      await userStore.logout()
      await showConfirmDialog({
        title: '权限提示',
        message: '管理员账号请使用电脑访问后台管理系统',
        confirmButtonText: '知道了',
        showCancelButton: false,
      })
      return
    }

    showToast('登录成功')
    router.replace(role === 'beautician' ? '/beautician/dashboard' : '/customer/home')
  } catch (error) {
    showToast('登录失败，请重试')
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <!-- 顶部图标 -->
    <div class="login-header">
      <div class="login-icon">
        <van-icon name="user" size="36" color="#fff" />
      </div>
    </div>

    <!-- 标题 -->
    <div class="login-title">欢迎预约美丽服务</div>
    <div class="login-subtitle">请先登录 / 注册</div>

    <!-- 表单区 -->
    <XhCard class="login-card" :margin="true" :radius="'16px'" :shadow="true">
      <div class="form-fields">
        <!-- 手机号输入 -->
        <van-field
          v-model="phone"
          type="tel"
          maxlength="11"
          placeholder="请输入手机号"
          class="xh-field"
        >
          <template #left-icon>
            <van-icon name="phone-o" size="18" color="#999" />
          </template>
        </van-field>

        <!-- 验证码输入 -->
        <van-field
          v-model="code"
          type="digit"
          maxlength="6"
          placeholder="请输入验证码"
          class="xh-field"
        >
          <template #left-icon>
            <van-icon name="lock" size="18" color="#999" />
          </template>
          <template #button>
            <van-button
              size="small"
              type="primary"
              plain
              round
              :disabled="countdown > 0"
              @click="handleSendCode"
            >
              {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
            </van-button>
          </template>
        </van-field>
      </div>

      <!-- 登录按钮 -->
      <van-button
        type="primary"
        block
        size="large"
        round
        class="login-btn"
        :loading="isLoading"
        loading-text="登录中..."
        @click="handleLogin"
      >
        登 录
      </van-button>
    </XhCard>

    <!-- 底部提示 -->
    <div class="login-tip">未注册手机号验证后自动创建账号</div>

    <!-- 管理员提示 -->
    <div class="admin-tip">
      <van-icon name="info-o" size="13" />
      <span>管理员请使用电脑访问后台管理系统</span>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  background: var(--xh-bg);
  padding-bottom: 40px;
}

.login-header {
  padding-top: 80px;
  display: flex;
  justify-content: center;
}

.login-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 20px rgba(255, 107, 129, 0.3);
}

.login-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--xh-text);
  text-align: center;
  margin-top: 24px;
}

.login-subtitle {
  font-size: 14px;
  color: var(--xh-text-secondary);
  text-align: center;
  margin-top: 8px;
}

.login-card {
  margin: 32px 16px !important;
}

.form-fields {
  background: #f8f8f8;
  border-radius: 12px;
  overflow: hidden;
}

:deep(.xh-field) {
  padding: 14px 16px;
  background: transparent;
}

:deep(.xh-field:not(:last-child)) {
  border-bottom: 1px solid var(--xh-border);
}

:deep(.van-field__left-icon) {
  margin-right: 10px;
}

.login-btn {
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  margin-top: 24px;
  background: var(--xh-primary) !important;
  border: none !important;
  border-radius: 24px !important;
}

.login-tip {
  text-align: center;
  font-size: 12px;
  color: var(--xh-text-secondary);
  margin-top: 20px;
}

.admin-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 12px;
  color: #c0c4cc;
  margin-top: 12px;
  padding: 0 16px;
}
</style>
