<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock, Iphone } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

const router = useRouter()

const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
})

const rules: FormRules = {
  username: [
    { required: true, message: '请输入管理员账号', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
  ],
}

const handleLogin = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    loading.value = true

    // 模拟登录请求
    await new Promise(resolve => setTimeout(resolve, 800))

    // 管理员账号：admin / admin123
    if (form.username.toLowerCase() !== 'admin' || form.password !== 'admin123') {
      ElMessage.error('账号或密码错误，仅限管理员登录')
      loading.value = false
      return
    }

    localStorage.setItem('admin_token', 'mock_admin_token_2026')
    localStorage.setItem('role', 'admin')
    localStorage.setItem('admin_user', JSON.stringify({ name: form.username, role: 'admin' }))

    // 同步清除移动端登录状态（防止跨端残留）
    localStorage.removeItem('beauty_token')
    localStorage.removeItem('beauty_user_info')

    ElMessage.success('登录成功，欢迎回来！')
    router.replace('/admin/dashboard')
  } catch {
    // 验证失败
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <!-- 左侧品牌区 -->
    <div class="login-left">
      <div class="brand-content">
        <div class="brand-title">Beauty Salon</div>
        <div class="brand-sub">智能美容管理系统</div>
        <div class="brand-desc">数字化管理 · 提升运营效率 · 赋能美丽事业</div>
      </div>
    </div>

    <!-- 右侧表单区 -->
    <div class="login-right">
      <div class="login-card">
        <div class="card-header">
          <h2 class="card-title">管理员登录</h2>
          <p class="card-sub">请输入账号信息以继续</p>
        </div>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          class="login-form"
        >
          <el-form-item prop="username">
            <el-input
              v-model="form.username"
              placeholder="请输入管理员账号"
              size="large"
              :prefix-icon="User"
              @keyup.enter="handleLogin"
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              size="large"
              :prefix-icon="Lock"
              show-password
              @keyup.enter="handleLogin"
            />
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              class="login-btn"
              @click="handleLogin"
            >
              登 录
            </el-button>
          </el-form-item>
        </el-form>

        <div class="login-tip">仅限系统管理员访问</div>

        <!-- 移动端提示 -->
        <div class="mobile-tip">
          <el-icon><Iphone /></el-icon>
          <span>顾客 / 美容师请使用手机访问</span>
        </div>
      </div>
    </div>
  </div>
</template>


<style scoped>
.login-page {
  width: 100%;
  height: 100vh;
  display: flex;
}

.login-left {
  width: 42%;
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 50%, #ffa8b4 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.login-left::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 60%);
  animation: shimmer 8s ease-in-out infinite;
}

@keyframes shimmer {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(5%, 5%); }
}

.brand-content {
  position: relative;
  z-index: 1;
  text-align: center;
  color: #fff;
}

.brand-title {
  font-size: 42px;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 12px;
  text-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

.brand-sub {
  font-size: 20px;
  font-weight: 500;
  margin-bottom: 20px;
  opacity: 0.95;
}

.brand-desc {
  font-size: 14px;
  opacity: 0.8;
  line-height: 1.6;
  max-width: 280px;
  margin: 0 auto;
}

.login-right {
  flex: 1;
  background: #f0f2f5;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-card {
  width: 400px;
  background: #fff;
  border-radius: 12px;
  padding: 48px 40px 40px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.card-header {
  margin-bottom: 36px;
}

.card-title {
  font-size: 26px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 8px;
}

.card-sub {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.login-form {
  margin-bottom: 8px;
}

:deep(.el-input__wrapper) {
  border-radius: 6px;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
  padding: 4px 12px;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #c0c4cc inset;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #ff6b81 inset !important;
}

:deep(.el-form-item) {
  margin-bottom: 22px;
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 4px;
  border: none;
  background: linear-gradient(135deg, #ff6b81, #ff8a9b);
  border-radius: 6px;
  transition: all 0.3s;
}

.login-btn:hover {
  background: linear-gradient(135deg, #ff4d6a, #ff7a8e);
  box-shadow: 0 4px 16px rgba(255, 107, 129, 0.4);
  transform: translateY(-1px);
}

.login-btn:active {
  transform: translateY(0);
}

.login-tip {
  text-align: center;
  font-size: 12px;
  color: #c0c4cc;
  margin-top: 4px;
}

.mobile-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-size: 12px;
  color: #a0cfff;
  margin-top: 12px;
}
</style>
