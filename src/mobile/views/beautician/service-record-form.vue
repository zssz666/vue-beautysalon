<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppointmentStore } from '@mobile/store/appointment'
import { showToast, showConfirmDialog } from 'vant'
import XhCard from '@mobile/components/XhCard.vue'

const router = useRouter()
const route = useRoute()
const appointmentStore = useAppointmentStore()

// 从路由获取预约ID
const appointmentId = computed(() => route.params.id as string)
const appointment = computed(() => appointmentStore.getAppointmentById(appointmentId.value))

// 表单数据
const form = ref({
  actualDuration: 60,
  usedProducts: '',
  remark: '',
  skinCondition: '正常',
  nextSuggestion: '',
})

// 皮肤状况选项
const skinConditionOptions = [
  { text: '正常', value: '正常' },
  { text: '敏感', value: '敏感' },
  { text: '泛红', value: '泛红' },
  { text: '干燥', value: '干燥' },
  { text: '出油', value: '出油' },
]

// 初始化时长
onMounted(() => {
  if (appointment.value) {
    form.value.actualDuration = appointment.value.duration
  }
})

// 返回
const handleBack = () => {
  router.back()
}

// 提交记录
const submitRecord = async () => {
  if (!appointment.value) {
    showToast('预约信息不存在')
    return
  }

  try {
    await showConfirmDialog({
      title: '确认提交',
      message: '确认提交服务记录？提交后预约状态将变为"已完成"。',
      confirmButtonColor: '#ff6b81',
    })

    // 保存服务记录
    appointmentStore.saveServiceRecord(appointmentId.value, {
      actualDuration: form.value.actualDuration,
      usedProducts: form.value.usedProducts,
      remark: form.value.remark,
      skinCondition: form.value.skinCondition,
      nextSuggestion: form.value.nextSuggestion,
    })

    showToast('记录已保存')
    router.push('/beautician/dashboard')
  } catch {
    // 用户取消
  }
}
</script>

<template>
  <div class="form-page">
    <!-- 顶部导航 -->
    <div class="page-header">
      <div class="header-left" @click="handleBack">
        <van-icon name="arrow-left" size="20" color="#333" />
      </div>
      <div class="header-title">填写服务记录</div>
      <div class="header-right"></div>
    </div>

    <!-- 找不到预约 -->
    <van-empty v-if="!appointment" description="未找到���预约" />

    <template v-else>
      <!-- 顾客信息卡片 -->
      <div class="customer-section">
        <XhCard :padding="true" :margin="false" class="customer-card">
          <div class="customer-info">
            <img
              :src="appointment.customerAvatar"
              :alt="appointment.customerName"
              class="customer-avatar"
            />
            <div class="customer-detail">
              <div class="customer-name">{{ appointment.customerName }}</div>
              <div class="customer-service">
                <van-icon name="gift-o" size="14" color="#ff6b81" />
                {{ appointment.serviceName }}
              </div>
            </div>
          </div>
        </XhCard>
      </div>

      <!-- 表单区域 -->
      <div class="form-section">
        <div class="form-card">
          <!-- 实际服务时长 -->
          <div class="form-item">
            <div class="form-label">实际服务时长</div>
            <div class="duration-input">
              <van-stepper
                v-model="form.actualDuration"
                min="15"
                max="300"
                step="15"
                integer
              />
              <span class="duration-unit">分钟</span>
            </div>
          </div>

          <!-- 使用产品 -->
          <div class="form-item">
            <div class="form-label">使用产品</div>
            <van-field
              v-model="form.usedProducts"
              placeholder="填写使用的主要产品，如：玻尿酸精华、玫瑰精油..."
              autosize
              maxlength="200"
              show-word-limit
            />
          </div>

          <!-- 服务备注 -->
          <div class="form-item">
            <div class="form-label">服务备注</div>
            <van-field
              v-model="form.remark"
              type="textarea"
              rows="4"
              placeholder="记录服务过程中的特殊情况、顾客反馈、下次建议等..."
              maxlength="500"
              show-word-limit
              autosize
            />
          </div>

          <!-- 顾客皮肤状况 -->
          <div class="form-item">
            <div class="form-label">顾客皮肤状况</div>
            <van-radio-group v-model="form.skinCondition" direction="horizontal">
              <van-radio
                v-for="option in skinConditionOptions"
                :key="option.value"
                :name="option.value"
                shape="square"
              >
                {{ option.text }}
              </van-radio>
            </van-radio-group>
          </div>

          <!-- 下次服务建议 -->
          <div class="form-item">
            <div class="form-label">下次服务建议</div>
            <van-field
              v-model="form.nextSuggestion"
              placeholder="如：建议2周后来做补水护理"
              maxlength="200"
              show-word-limit
            />
          </div>
        </div>
      </div>

      <!-- 底部提交按钮 -->
      <div class="submit-section">
        <van-button
          type="primary"
          block
          round
          class="submit-btn"
          @click="submitRecord"
        >
          提交记录
        </van-button>
      </div>
    </template>

    <!-- 底部占位 -->
    <div class="bottom-placeholder"></div>
  </div>
</template>

<style scoped>
.form-page {
  min-height: 100vh;
  background: var(--xh-bg);
  padding-top: 44px;
  box-sizing: border-box;
}

/* 顶部导航 */
.page-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 44px;
  padding: 0 16px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  z-index: 100;
}

.header-left,
.header-right {
  min-width: 60px;
  display: flex;
  align-items: center;
  cursor: pointer;
}

.header-title {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  text-align: center;
}

/* 顾客信息卡片 */
.customer-section {
  padding: 12px 16px;
}

:deep(.customer-card) {
  border-radius: 14px !important;
  padding: 16px !important;
  margin: 0 !important;
}

.customer-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.customer-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.customer-detail {
  flex: 1;
}

.customer-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 6px;
}

.customer-service {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: #666;
}

/* 表单区域 */
.form-section {
  padding: 0 16px;
}

.form-card {
  background: #fff;
  border-radius: 14px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.form-item {
  margin-bottom: 20px;
}

.form-item:last-child {
  margin-bottom: 0;
}

.form-label {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 10px;
}

/* 服务时长输入 */
.duration-input {
  display: flex;
  align-items: center;
  gap: 8px;
}

.duration-unit {
  font-size: 14px;
  color: #666;
}

/* 提交按钮 */
.submit-section {
  padding: 20px 16px;
}

.submit-btn {
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #ff6b81, #ff8e9e) !important;
  border: none !important;
}

/* 底部占位 */
.bottom-placeholder {
  height: 40px;
}
</style>