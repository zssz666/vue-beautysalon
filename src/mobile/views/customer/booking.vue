<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import XhNavBar from '@mobile/components/XhNavBar.vue'
import { useCustomerOrderStore } from '@mobile/store/customer-order'

const router = useRouter()
const route = useRoute()
const orderStore = useCustomerOrderStore()

// 当前步骤
const currentStep = ref(1)

// 已选数据
const selectedService = ref<any>(null)
const selectedDate = ref<any>(null)
const selectedTime = ref<string | null>(null)
const selectedBeautician = ref<any>(null)

// 确认弹窗
const showConfirm = ref(false)
const isSubmitting = ref(false)
const submitSuccess = ref(false)
const bookingRemark = ref('')

// 步骤对应的标题
const stepTitles = ['确认服务', '选择时间', '选择美容师']
const navTitle = computed(() => stepTitles[currentStep.value - 1])

// Mock 服务数据
const servicesData = [
  {
    id: 1,
    title: '深层清洁',
    desc: '采用进口仪器，深层清洁毛孔，去除黑头粉刺。适合油性肌肤和混合性肌肤，温和不刺激。',
    price: 299,
    originalPrice: 399,
    duration: '60分钟',
    tags: ['深层清洁', '敏感肌适用', '无刺激'],
    notices: ['建议避开经期', '当天勿化妆', '需提前卸妆'],
    image: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&h=1000&fit=crop',
  },
  {
    id: 2,
    title: '玻尿酸补水',
    desc: '深层补水锁水，让肌肤焕发水润光泽。采用医用级玻尿酸，即刻补水，持久保湿。',
    price: 399,
    duration: '75分钟',
    tags: ['补水保湿', '急救护肤', '长效锁水'],
    notices: ['适合所有肤质', '孕期可用', '需配合家用产品'],
    image: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?w=800&h=600&fit=crop',
  },
  {
    id: 3,
    title: '肩颈SPA',
    desc: '舒缓肩颈疲劳，释放压力。采用天然精油配合专业按摩手法，舒缓肌肉紧张。',
    price: 399,
    originalPrice: 499,
    duration: '60分钟',
    tags: ['舒缓放松', '缓解疲劳', '改善睡眠'],
    notices: ['力度可调节', '建议空腹', '按摩后多喝水'],
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&h=880&fit=crop',
  },
  {
    id: 4,
    title: '日式美甲',
    desc: '精致日式美甲，简约时尚。进口甲油胶，色彩饱满，持久不脱落。',
    price: 199,
    duration: '90分钟',
    tags: ['日式风格', '持久定型', '手部护理'],
    notices: ['当天勿沾水', '可维持3-4周', '可卸可换款'],
    image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&h=800&fit=crop',
  },
  {
    id: 5,
    title: '精油按摩',
    desc: '天然精油配合专业手法舒缓身心。采用法国进口精油，芳香疗法与按摩完美结合。',
    price: 499,
    originalPrice: 699,
    duration: '90分钟',
    tags: ['全身放松', '芳香疗法', '排毒养颜'],
    notices: ['建议空腹', '需更换宽松衣物', '按摩后休息15分钟'],
    image: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&h=1040&fit=crop',
  },
  {
    id: 6,
    title: '光子嫩肤',
    desc: '光子技术改善肌肤问题。医美级设备，非侵入式护理，改善色斑、痘印、毛孔粗大。',
    price: 899,
    duration: '60分钟',
    tags: ['科技美肤', '医美级', '改善肤色'],
    notices: ['需避开光敏产品', '当天加强防晒', '建议连续3次'],
    image: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=800&h=600&fit=crop',
  },
]

// Mock 美容师数据 - 竖向列表格式
const beauticians = [
  {
    id: 1,
    name: '1号美容师-小雅',
    avatar: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=200&h=200&fit=crop',
    expertise: '擅长：面部护理、深层清洁、补水保湿',
    experience: '5年经验 | 服务过1000+客户',
    rating: 4.9,
  },
  {
    id: 2,
    name: '2号美容师-婷婷',
    avatar: 'https://images.unsplash.com/photo-1557862921-37829c790f19?w=200&h=200&fit=crop',
    expertise: '擅长：美甲美睫、精致彩妆、手足护理',
    experience: '3年经验 | 服务过500+客户',
    rating: 4.8,
  },
  {
    id: 3,
    name: '3号美容师-玲玲',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop',
    expertise: '擅长：身体SPA、肩颈按摩、精油按摩',
    experience: '8年经验 | 服务过2000+客户',
    rating: 4.7,
  },
  {
    id: 4,
    name: '4号美容师-雪儿',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop',
    expertise: '擅长：皮肤管理、光子嫩肤、水光针',
    experience: '6年经验 | 服务过1500+客户',
    rating: 4.9,
  },
  {
    id: 5,
    name: '5号美容师-芳芳',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    expertise: '擅长：美发造型、烫发染发、头皮护理',
    experience: '4年经验 | 服务过800+客户',
    rating: 4.6,
  },
]

// 生成日期数据（往后7天）
const generateDates = () => {
  const dates = []
  const today = new Date()
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

  for (let i = 0; i < 7; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    dates.push({
      date,
      day: weekDays[date.getDay()],
      dateNum: date.getDate(),
      isToday: i === 0,
    })
  }
  return dates
}

const dates = generateDates()

// 生成时段数据
const generateTimeSlots = () => {
  const slots = []
  const hours = [9, 9.5, 10, 10.5, 11, 11.5, 12, 14, 14.5, 15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19, 19.5, 20]

  hours.forEach((hour) => {
    const h = Math.floor(hour)
    const m = (hour % 1) * 60
    const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    const isFull = Math.random() < 0.3

    slots.push({
      time: timeStr,
      available: !isFull,
    })
  })

  return slots
}

const timeSlots = generateTimeSlots()

// 从 URL 获取 serviceId
onMounted(() => {
  const serviceId = route.query.serviceId
  if (serviceId) {
    const service = servicesData.find((s) => s.id === Number(serviceId))
    if (service) {
      selectedService.value = service
    }
  }
  if (!selectedService.value) {
    selectedService.value = servicesData[0]
  }
})

// 选择日期
const selectDate = (dateItem: any) => {
  selectedDate.value = dateItem
  selectedTime.value = null
}

// 选择时间
const selectTime = (slot: any) => {
  if (slot.available) {
    selectedTime.value = slot.time
  }
}

// 选择美容师
const selectBeautician = (beautician: any) => {
  selectedBeautician.value = beautician
}

// 下一步
const nextStep = () => {
  if (currentStep.value === 1) {
    currentStep.value = 2
  } else if (currentStep.value === 2) {
    if (!selectedTime.value) {
      showToast('请选择预约时间')
      return
    }
    currentStep.value = 3
  } else {
    handleConfirm()
  }
}

// 上一步
const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  } else {
    router.back()
  }
}

// 确认预约
const handleConfirm = async () => {
  showConfirm.value = true
}

// 提交预约
const submitBooking = async () => {
  isSubmitting.value = true

  await new Promise((resolve) => setTimeout(resolve, 1500))

  // 保存订单数据到 store
  orderStore.orders.unshift({
    id: `ORDER${Date.now()}`,
    serviceName: selectedService.value?.title || '',
    beauticianName: selectedBeautician.value?.name || '',
    beauticianAvatar: selectedBeautician.value?.avatar || '',
    serviceImage: selectedService.value?.image || '',
    price: selectedService.value?.price || 0,
    status: 'pending_service' as const,
    appointmentDate: selectedDate.value
      ? `${selectedDate.value.date.getMonth() + 1}月${selectedDate.value.date.getDate()}日`
      : '',
    appointmentTime: selectedTime.value || '',
    createTime: new Date().toISOString().split('T')[0],
    remark: bookingRemark.value,
    modifyRecords: [],
  })

  isSubmitting.value = false
  submitSuccess.value = true

  setTimeout(() => {
    showConfirm.value = false
    submitSuccess.value = false
    router.replace('/customer/orders')
  }, 1000)
}

// 返回
const goBack = () => {
  if (currentStep.value > 1) {
    prevStep()
  } else {
    router.back()
  }
}

// 底部按钮文字
const buttonText = computed(() => {
  if (currentStep.value === 1) return '选择时间'
  if (currentStep.value === 2) return '选择美容师'
  return '确认预约'
})

// 已选时间显示
const selectedTimeText = computed(() => {
  if (!selectedDate.value || !selectedTime.value) return ''
  const month = selectedDate.value.date.getMonth() + 1
  const day = selectedDate.value.date.getDate()
  return `${month}月${day}日 ${selectedTime.value}`
})
</script>

<template>
  <div class="booking-page">
    <!-- 顶部导航 -->
    <XhNavBar :title="navTitle" :left-arrow="true" fixed @click-left="goBack" />

    <!-- 步骤指示器 -->
    <div class="step-indicator">
      <div
        v-for="(step, index) in stepTitles"
        :key="index"
        class="step-item"
        :class="{ active: currentStep > index, current: currentStep === index + 1 }"
      >
        <div class="step-dot">
          <van-icon v-if="currentStep > index + 1" name="success" size="10" />
          <span v-else>{{ index + 1 }}</span>
        </div>
        <div class="step-label">{{ step }}</div>
      </div>
    </div>

    <!-- 第1步：服务确认 -->
    <div v-if="currentStep === 1" class="step-content step-1">
      <!-- 大背景图 -->
      <div class="service-image-wrapper">
        <img
          v-if="selectedService"
          :src="selectedService.image"
          :alt="selectedService.title"
          class="service-image"
        />
        <div v-if="selectedService" class="price-tag">
          <span class="price-label">¥</span>
          <span class="price-value">{{ selectedService.price }}</span>
          <span class="price-suffix">起</span>
        </div>
        <div v-if="selectedService" class="duration-tag">
          <span>⏱ {{ selectedService.duration }}</span>
        </div>
      </div>

      <!-- 内容区 -->
      <div class="service-content">
        <div class="service-name">{{ selectedService?.title }}</div>

        <div class="service-tags">
          <van-tag
            v-for="tag in selectedService?.tags"
            :key="tag"
            type="primary"
            plain
            round
            class="service-tag"
          >
            {{ tag }}
          </van-tag>
        </div>

        <div class="service-desc">{{ selectedService?.desc }}</div>

        <div class="divider"></div>

        <div class="notices">
          <div v-for="notice in selectedService?.notices" :key="notice" class="notice-item">
            <van-icon name="success" size="14" color="#52c41a" />
            <span>{{ notice }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 第2步：时间选择 -->
    <div v-if="currentStep === 2" class="step-content step-2">
      <!-- 日期选择 -->
      <div class="date-scroll-wrapper">
        <div class="date-scroll">
          <div
            v-for="dateItem in dates"
            :key="dateItem.date.getTime()"
            class="date-item"
            :class="{ active: selectedDate?.date.getTime() === dateItem.date.getTime() }"
            @click="selectDate(dateItem)"
          >
            <div class="date-day">{{ dateItem.isToday ? '今天' : dateItem.day }}</div>
            <div class="date-num">{{ dateItem.dateNum }}</div>
          </div>
        </div>
      </div>

      <!-- 时段选择 -->
      <div class="time-section">
        <div class="time-line"></div>
        <div class="time-list">
          <div
            v-for="slot in timeSlots"
            :key="slot.time"
            class="time-item"
            :class="{
              selected: selectedTime === slot.time,
              unavailable: !slot.available,
            }"
            @click="selectTime(slot)"
          >
            <div class="time-dot" :class="{ active: selectedTime === slot.time }"></div>
            <div class="time-content">
              <span class="time-text">{{ slot.time }}</span>
              <span class="time-status" :class="{ available: slot.available }">
                {{ slot.available ? '可预约' : '已满' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 已选时间提示 -->
      <div v-if="selectedTimeText" class="selected-time-tip">
        <van-icon name="clock" size="14" />
        <span>已选择：{{ selectedTimeText }}</span>
      </div>
    </div>

    <!-- 第3步：美容师选择 - 竖向列表 -->
    <div v-if="currentStep === 3" class="step-content step-3">
      <div class="beautician-list">
        <div
          v-for="beautician in beauticians"
          :key="beautician.id"
          class="beautician-card"
          :class="{ selected: selectedBeautician?.id === beautician.id }"
          @click="selectBeautician(beautician)"
        >
          <!-- 左侧图片 -->
          <div class="beautician-avatar">
            <img :src="beautician.avatar" :alt="beautician.name" />
          </div>

          <!-- 右侧信息 -->
          <div class="beautician-info">
            <div class="info-top">
              <div class="info-left">
                <span class="beautician-name">{{ beautician.name }}</span>
                <van-rate v-model="beautician.rating" :size="10" readonly color="#ff6b81" allow-half />
                <span class="rating-text">{{ beautician.rating }}</span>
              </div>
            </div>
            <div class="beautician-expertise">{{ beautician.expertise }}</div>
            <div class="beautician-experience">{{ beautician.experience }}</div>
          </div>

          <!-- 选中标记 -->
          <div v-if="selectedBeautician?.id === beautician.id" class="selected-check">
            <van-icon name="checked" size="16" color="#fff" />
          </div>
        </div>
      </div>
    </div>

    <!-- 底部固定栏 -->
    <div class="bottom-bar">
      <div v-if="currentStep === 1" class="bar-left">
        <span class="total-label">合计</span>
        <span class="total-price">¥{{ selectedService?.price }}</span>
      </div>
      <div v-else-if="currentStep === 2" class="bar-left">
        <span class="time-hint">
          <van-icon name="clock" size="14" />
          {{ selectedTimeText || '请选择时间' }}
        </span>
      </div>
      <div v-else class="bar-left">
        <span class="final-price">¥{{ selectedService?.price }}</span>
        <span class="final-duration">{{ selectedService?.duration }}</span>
      </div>

      <van-button
        class="next-btn"
        type="primary"
        round
        :gradient-color="['#ff6b81', '#ff8a9b']"
        @click="nextStep"
      >
        {{ buttonText }}
      </van-button>
    </div>

    <!-- 确认弹窗 -->
    <van-overlay :show="showConfirm" z-index="200">
      <div class="confirm-overlay" @click="!isSubmitting && (showConfirm = false)">
        <div class="confirm-card" @click.stop>
          <!-- 成功状态 -->
          <div v-if="submitSuccess" class="success-content">
            <div class="success-icon">
              <van-icon name="success" size="48" color="#52c41a" />
            </div>
            <div class="success-text">预约成功</div>
            <div class="success-hint">正在跳转到订单页...</div>
          </div>

          <!-- 确认内容 -->
          <template v-else>
            <div class="confirm-title">确认预约信息</div>

            <div class="confirm-info">
              <div class="info-item">
                <span class="info-label">服务</span>
                <span class="info-value">{{ selectedService?.title }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">时间</span>
                <span class="info-value">{{ selectedTimeText }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">美容师</span>
                <span class="info-value">{{ selectedBeautician?.name }}</span>
              </div>
              <div class="info-divider"></div>
              <div class="info-item total">
                <span class="info-label">应付金额</span>
                <span class="info-price">¥{{ selectedService?.price }}</span>
              </div>
              <div class="info-item remark">
                <span class="info-label">备注</span>
              </div>
              <van-field
                v-model="bookingRemark"
                type="textarea"
                rows="2"
                autosize
                placeholder="如有特殊需求请备注，如：对光敏感、过敏体质等"
                maxlength="100"
                show-word-limit
                class="remark-field"
              />
            </div>

            <div class="confirm-actions">
              <van-button class="cancel-btn" round @click="showConfirm = false">取消</van-button>
              <van-button
                class="submit-btn"
                type="primary"
                round
                :loading="isSubmitting"
                :gradient-color="['#ff6b81', '#ff8a9b']"
                @click="submitBooking"
              >
                确认支付
              </van-button>
            </div>
          </template>
        </div>
      </div>
    </van-overlay>
  </div>
</template>

<style scoped>
.booking-page {
  min-height: 100vh;
  background: var(--xh-bg);
  padding-bottom: 80px;
}

/* 步骤指示器 */
.step-indicator {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 12px 20px;
  background: #fff;
  margin-top: 56px;
  gap: 0;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
}

.step-item:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 12px;
  left: 60%;
  width: 80%;
  height: 2px;
  background: #e8e8e8;
}

.step-item.active:not(:last-child)::after {
  background: #ff6b81;
}

.step-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #e8e8e8;
  color: #999;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 500;
  z-index: 1;
  transition: all 0.3s;
}

.step-item.active .step-dot {
  background: #ff6b81;
  color: #fff;
}

.step-item.current .step-dot {
  transform: scale(1.1);
  box-shadow: 0 2px 8px rgba(255, 107, 129, 0.3);
}

.step-label {
  font-size: 11px;
  color: #999;
  margin-top: 6px;
  text-align: center;
  transition: color 0.3s;
}

.step-item.active .step-label {
  color: #ff6b81;
}

.step-item.current .step-label {
  color: #ff6b81;
  font-weight: 600;
}

/* 步骤内容区 */
.step-content {
  overflow-y: auto;
  position: relative;
}

/* 第1步：服务确认 */
.step-1 {
  background: #fff;
}

.service-image-wrapper {
  position: relative;
  width: 100%;
  height: 45vh;
}

.service-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.price-tag {
  position: absolute;
  bottom: 16px;
  right: 16px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 8px 16px;
  display: flex;
  align-items: baseline;
  color: #fff;
}

.price-label {
  font-size: 12px;
  margin-right: 2px;
}

.price-value {
  font-size: 20px;
  font-weight: 700;
}

.price-suffix {
  font-size: 12px;
  margin-left: 4px;
  opacity: 0.8;
}

.duration-tag {
  position: absolute;
  bottom: 16px;
  left: 16px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 12px;
  padding: 8px 16px;
  color: #fff;
  font-size: 13px;
}

.service-content {
  background: #fff;
  border-radius: 24px 24px 0 0;
  margin-top: -24px;
  padding: 24px 16px 100px;
  position: relative;
}

.service-name {
  font-size: 22px;
  font-weight: 700;
  color: #333;
  margin-bottom: 12px;
}

.service-tags {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
}

.service-tags::-webkit-scrollbar {
  display: none;
}

:deep(.service-tag) {
  background: rgba(255, 107, 129, 0.1) !important;
  color: #ff6b81 !important;
  border-color: transparent !important;
  flex-shrink: 0;
}

.service-desc {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin-top: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.divider {
  height: 1px;
  background: #f5f5f5;
  margin: 20px 0;
}

.notices {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.notice-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #999;
}

/* 第2步：时间选择 */
.step-2 {
  background: var(--xh-bg);
  min-height: calc(100vh - 56px - 60px - 70px);
}

.date-scroll-wrapper {
  background: #fff;
  padding: 16px 0;
  position: sticky;
  top: 0;
  z-index: 5;
}

.date-scroll {
  display: flex;
  overflow-x: auto;
  padding: 0 12px;
  scrollbar-width: none;
  gap: 10px;
}

.date-scroll::-webkit-scrollbar {
  display: none;
}

.date-item {
  min-width: 60px;
  height: 80px;
  background: #fff;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
}

.date-item:active {
  transform: scale(0.96);
}

.date-item.active {
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%);
  box-shadow: 0 4px 12px rgba(255, 107, 129, 0.3);
}

.date-day {
  font-size: 12px;
  color: #999;
}

.date-item.active .date-day {
  color: rgba(255, 255, 255, 0.9);
}

.date-num {
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.date-item.active .date-num {
  color: #fff;
}

.time-section {
  padding: 20px 16px;
  position: relative;
}

.time-line {
  position: absolute;
  left: 32px;
  top: 20px;
  bottom: 20px;
  width: 1px;
  background: #e8e8e8;
}

.time-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.time-item {
  display: flex;
  align-items: center;
  padding: 12px 16px 12px 48px;
  position: relative;
  cursor: pointer;
}

.time-dot {
  position: absolute;
  left: 28px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #e8e8e8;
  border: 2px solid #fff;
  z-index: 1;
}

.time-dot.active {
  background: #ff6b81;
  box-shadow: 0 0 0 3px rgba(255, 107, 129, 0.2);
}

.time-content {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.2s;
}

.time-item.selected .time-content {
  border: 2px solid #ff6b81;
  background: rgba(255, 107, 129, 0.02);
}

.time-item.unavailable .time-content {
  opacity: 0.5;
}

.time-text {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.time-item.selected .time-text {
  color: #ff6b81;
}

.time-status {
  font-size: 12px;
  color: #999;
}

.time-status.available {
  color: #52c41a;
}

.selected-time-tip {
  margin: 0 16px 16px;
  background: rgba(255, 107, 129, 0.1);
  border-radius: 8px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #ff6b81;
  font-size: 14px;
}

/* 第3步：美容师选择 - 竖向列表 */
.step-3 {
  background: var(--xh-bg);
  min-height: calc(100vh - 56px - 60px - 70px);
}

.beautician-list {
  padding: 16px;
}

.beautician-card {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  position: relative;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.beautician-card:active {
  transform: scale(0.98);
}

.beautician-card.selected {
  border-color: #ff6b81;
  box-shadow: 0 4px 12px rgba(255, 107, 129, 0.2);
}

/* 左侧图片 */
.beautician-avatar {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  background: #f5f5f5;
}

.beautician-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 右侧信息 */
.beautician-info {
  flex: 1;
  padding-left: 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.info-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.info-left {
  display: flex;
  align-items: center;
  gap: 6px;
}

.beautician-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.rating-text {
  font-size: 12px;
  color: #ff6b81;
  font-weight: 600;
}

.beautician-expertise {
  font-size: 13px;
  color: #666;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.beautician-experience {
  font-size: 12px;
  color: #999;
}

/* 选中标记 */
.selected-check {
  position: absolute;
  right: 12px;
  bottom: 12px;
  width: 24px;
  height: 24px;
  background: #ff6b81;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 底部固定栏 */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: #fff;
  border-top: 1px solid #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 100;
}

.bar-left {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.total-label {
  font-size: 12px;
  color: #999;
}

.total-price {
  font-size: 20px;
  font-weight: 700;
  color: #ff6b81;
}

.time-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #ff6b81;
}

.final-price {
  font-size: 20px;
  font-weight: 700;
  color: #ff6b81;
}

.final-duration {
  font-size: 12px;
  color: #999;
  margin-left: 8px;
}

.next-btn {
  width: 140px;
  height: 44px;
  font-size: 15px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(255, 107, 129, 0.3);
}

:deep(.next-btn) {
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%) !important;
  border: none !important;
}

/* 确认弹窗 */
.confirm-overlay {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
}

.confirm-card {
  width: 320px;
  background: #fff;
  border-radius: 20px;
  padding: 24px;
  margin: 20px;
}

.confirm-title {
  font-size: 18px;
  font-weight: 700;
  color: #333;
  text-align: center;
  margin-bottom: 20px;
}

.confirm-info {
  margin-bottom: 24px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
}

.info-label {
  font-size: 14px;
  color: #999;
}

.info-value {
  font-size: 14px;
  color: #333;
}

.info-divider {
  height: 1px;
  background: #f5f5f5;
  margin: 4px 0;
}

.info-item.total .info-label {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.info-item.remark {
  padding-bottom: 0;
}

.info-item.remark .info-label {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.remark-field {
  margin-top: 8px;
  background: #f7f8fa;
  border-radius: 8px;
  padding: 10px 12px !important;
}

:deep(.remark-field .van-field__control) {
  font-size: 13px;
  color: #666;
}

.info-price {
  font-size: 18px;
  font-weight: 700;
  color: #ff6b81;
}

.confirm-actions {
  display: flex;
  gap: 12px;
}

.cancel-btn {
  flex: 1;
  height: 44px;
}

.submit-btn {
  flex: 1;
  height: 44px;
  font-weight: 600;
}

:deep(.submit-btn) {
  background: linear-gradient(135deg, #ff6b81 0%, #ff8a9b 100%) !important;
  border: none !important;
}

/* 成功状态 */
.success-content {
  text-align: center;
  padding: 20px 0;
}

.success-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(82, 196, 26, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
}

.success-text {
  font-size: 20px;
  font-weight: 700;
  color: #333;
  margin-bottom: 8px;
}

.success-hint {
  font-size: 14px;
  color: #999;
}
</style>
