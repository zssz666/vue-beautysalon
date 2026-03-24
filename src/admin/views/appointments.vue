<template>
  <div class="appointments-page">

    <!-- 页面标题 -->
    <div class="page-header">
      <div>
        <h2 class="page-title">预约管理</h2>
        <span class="page-sub">今日预约 {{ todayCount }} 单，待处理 {{ pendingCount }} 单</span>
      </div>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增预约</el-button>
    </div>

    <!-- 关键指标卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card pending">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ pendingCount }}</div>
            <div class="stat-label">待确认</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card today">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><Calendar /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ todayConfirmedCount }}</div>
            <div class="stat-label">今日待服务</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card in-service">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><Loading /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ inServiceCount }}</div>
            <div class="stat-label">服务中</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card completed">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ todayCompletedCount }}</div>
            <div class="stat-label">今日已完成</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-input
        v-model="searchCustomer"
        placeholder="顾客姓名 / 手机号"
        clearable
        prefix-icon="Search"
        style="width: 190px"
        @input="handleFilter"
      />
      <el-select
        v-model="filterStatus"
        placeholder="预约状态"
        clearable
        style="width: 130px"
        @change="handleFilter"
      >
        <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select
        v-model="filterBeautician"
        placeholder="选择美容师"
        clearable
        style="width: 140px"
        @change="handleFilter"
      >
        <el-option v-for="b in beauticians" :key="b.id" :label="b.name" :value="b.id" />
      </el-select>
      <el-date-picker
        v-model="filterDate"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
        style="width: 260px"
        @change="handleFilter"
      />
      <div class="filter-spacer" />
      <el-button @click="resetFilter">重置</el-button>
      <el-button type="primary" @click="handleFilter">查询</el-button>
    </div>

    <!-- 表格 -->
    <div class="table-card" v-loading="loading">
      <el-empty
        v-if="displayList.length === 0 && !loading"
        description="暂无预约数据"
        class="table-empty"
      />

      <el-table
        v-else
        :data="displayList"
        stripe
        style="width: 100%"
        row-key="id"
        :row-class-name="tableRowClassName"
      >
        <!-- 预约单号 -->
        <el-table-column prop="orderNo" label="预约单号" width="145" align="center">
          <template #default="{ row }">
            <el-link type="primary" underline="never" class="order-link" @click="handleDetail(row)">
              {{ row.orderNo }}
            </el-link>
          </template>
        </el-table-column>

        <!-- 顾客信息 -->
        <el-table-column label="顾客信息" min-width="160">
          <template #default="{ row }">
            <div class="customer-cell">
              <el-avatar :size="36" :src="row.customerAvatar" />
              <div class="customer-info">
                <div class="customer-name">{{ row.customerName }}</div>
                <div class="customer-phone">{{ row.customerPhone }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 预约服务 -->
        <el-table-column label="预约服务" min-width="180">
          <template #default="{ row }">
            <div class="service-name">{{ row.serviceName }}</div>
            <div class="service-meta">
              <span class="price-tag">¥{{ row.price }}</span>
              <span class="duration-tag">{{ row.duration }}分钟</span>
            </div>
          </template>
        </el-table-column>

        <!-- 美容师 -->
        <el-table-column prop="beauticianName" label="美容师" width="120" align="center">
          <template #default="{ row }">
            <span class="beautician-tag">{{ row.beauticianName }}</span>
          </template>
        </el-table-column>

        <!-- 预约时间 -->
        <el-table-column label="预约时间" width="160" align="center">
          <template #default="{ row }">
            <div class="time-cell">
              <div class="time-date">{{ row.date }}</div>
              <div class="time-slot">{{ row.time }}</div>
              <el-tag v-if="isToday(row.date)" type="danger" effect="dark" size="small" round class="today-tag">今天</el-tag>
            </div>
          </template>
        </el-table-column>

        <!-- 状态 -->
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <span class="status-pill" :class="row.status">
              {{ getStatusText(row.status) }}
            </span>
          </template>
        </el-table-column>

        <!-- 备注 -->
        <el-table-column prop="remark" label="备注" min-width="130" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="remark-text">{{ row.remark || '—' }}</span>
          </template>
        </el-table-column>

        <!-- 操作 -->
        <el-table-column label="操作" width="220" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-btns">
              <el-button
                v-if="row.status === 'pending'"
                link type="success" size="small"
                @click="handleConfirm(row)"
              >确认</el-button>
              <el-button
                v-if="['pending', 'confirmed'].includes(row.status)"
                link type="primary" size="small"
                @click="handleEdit(row)"
              >修改</el-button>
              <el-button
                v-if="!['completed', 'cancelled'].includes(row.status)"
                link type="danger" size="small"
                @click="handleCancel(row)"
              >取消</el-button>
              <el-button link type="info" size="small" @click="handleDetail(row)">详情</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrap" v-if="displayList.length > 0">
        <span class="page-info">共 {{ filteredTotal }} 条</span>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="filteredTotal"
          layout="sizes, prev, pager, next"
          background
        />
      </div>
    </div>

    <!-- ============ 新增 / 编辑预约弹窗 ============ -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '修改预约' : '新增预约'"
      width="620px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="90px"
        class="appointment-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="顾客姓名" prop="customerName">
              <el-input v-model="form.customerName" placeholder="请输入顾客姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="customerPhone">
              <el-input v-model="form.customerPhone" placeholder="请输入手机号" maxlength="11" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="选择服务" prop="serviceId">
              <el-select v-model="form.serviceId" placeholder="请选择服务" style="width: 100%" @change="handleServiceChange">
                <el-option v-for="s in services" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="美容师" prop="beauticianId">
              <el-select v-model="form.beauticianId" placeholder="请选择美容师" style="width: 100%" @change="handleBeauticianChange">
                <el-option v-for="b in activeBeauticians" :key="b.id" :label="b.name" :value="b.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 已选服务信息展示 -->
        <div v-if="selectedService" class="service-summary">
          <span class="summary-label">已选服务</span>
          <span class="summary-service">{{ selectedService.name }}</span>
          <span class="summary-price">¥{{ selectedService.price }}</span>
          <span class="summary-duration">{{ selectedService.duration }}分钟</span>
        </div>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="预约日期" prop="date">
              <el-date-picker
                v-model="form.date"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                style="width: 100%"
                :disabled-date="disabledDate"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预约时间" prop="time">
              <el-select v-model="form.time" placeholder="选择时段" style="width: 100%">
                <el-option v-for="t in timeSlots" :key="t" :label="t" :value="t" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            placeholder="可选：特殊需求、过敏信息等"
            maxlength="200"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- ============ 预约详情抽屉 ============ -->
    <el-drawer
      v-model="detailVisible"
      title="预约详情"
      direction="rtl"
      size="480px"
    >
      <div class="detail-content" v-if="currentRow">
        <!-- 顶部状态 -->
        <div class="detail-header">
          <div class="detail-order-no">{{ currentRow.orderNo }}</div>
          <span class="status-pill" :class="currentRow.status">{{ getStatusText(currentRow.status) }}</span>
        </div>

        <!-- 顾客信息卡 -->
        <div class="detail-section">
          <div class="section-title">顾客信息</div>
          <div class="customer-detail">
            <el-avatar :size="48" :src="currentRow.customerAvatar" />
            <div class="customer-detail-info">
              <div class="cd-name">{{ currentRow.customerName }}</div>
              <div class="cd-phone">{{ currentRow.customerPhone }}</div>
              <el-tag v-if="currentRow.memberLevel" size="small" type="warning" style="margin-top: 4px;">
                {{ currentRow.memberLevel }}
              </el-tag>
            </div>
          </div>
        </div>

        <!-- 服务信息 -->
        <div class="detail-section">
          <div class="section-title">服务信息</div>
          <div class="service-detail">
            <el-image :src="currentRow.serviceImage" class="service-thumb" fit="cover" />
            <div class="service-detail-info">
              <div class="sd-name">{{ currentRow.serviceName }}</div>
              <div class="sd-meta">
                <span class="sd-price">¥{{ currentRow.price }}</span>
                <span class="sd-duration">{{ currentRow.duration }}分钟</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 预约信息 -->
        <div class="detail-section">
          <div class="section-title">预约信息</div>
          <div class="info-list">
            <div class="info-row">
              <span class="info-label">美容师</span>
              <span class="info-value">{{ currentRow.beauticianName }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">预约日期</span>
              <span class="info-value highlight">{{ currentRow.date }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">预约时间</span>
              <span class="info-value highlight">{{ currentRow.time }}</span>
            </div>
            <div class="info-row" v-if="currentRow.remark">
              <span class="info-label">备注</span>
              <span class="info-value remark">{{ currentRow.remark }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">创建时间</span>
              <span class="info-value">{{ currentRow.createTime }}</span>
            </div>
          </div>
        </div>

        <!-- 进度时间轴 -->
        <div class="detail-section">
          <div class="section-title">预约进度</div>
          <el-timeline class="timeline">
            <el-timeline-item
              v-for="(step, idx) in currentRow.timeline"
              :key="idx"
              :type="step.type"
              :hollow="!step.done"
              :timestamp="step.time"
              placement="top"
            >
              <div class="timeline-text" :class="{ done: step.done }">{{ step.label }}</div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>

      <template #footer>
        <div class="drawer-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
          <template v-if="currentRow && !['completed', 'cancelled'].includes(currentRow.status)">
            <el-button
              v-if="currentRow.status === 'pending'"
              type="success"
              @click="handleConfirm(currentRow); detailVisible = false"
            >确认预约</el-button>
            <el-button
              v-if="['pending', 'confirmed'].includes(currentRow.status)"
              type="primary"
              @click="handleEdit(currentRow); detailVisible = false"
            >修改预约</el-button>
            <el-button
              type="danger"
              @click="handleCancel(currentRow); detailVisible = false"
            >取消预约</el-button>
          </template>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { Plus, Search, Clock, Calendar, Loading, CircleCheck } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

// ============ 常量 ============
const statusOptions = [
  { label: '待确认', value: 'pending' },
  { label: '待服务', value: 'confirmed' },
  { label: '服务中', value: 'in_service' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
]

const statusTextMap: Record<string, string> = {
  pending: '待确认',
  confirmed: '待服务',
  in_service: '服务中',
  completed: '已完成',
  cancelled: '已取消',
}

const statusTypeMap: Record<string, string> = {
  pending: 'warning',
  confirmed: 'primary',
  in_service: 'success',
  completed: 'info',
  cancelled: 'info',
}

const timeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '13:00', '13:30', '14:00', '14:30', '15:00',
  '15:30', '16:00', '16:30', '17:00', '17:30', '18:00',
  '18:30', '19:00', '19:30', '20:00',
]

const today = '2026-03-24'
const tomorrow = '2026-03-25'
const dayAfter = '2026-03-26'

// ============ Mock 数据 ============
const beauticians = [
  { id: 1, name: '李雅琪', avatar: 'https://i.pravatar.cc/150?img=1' },
  { id: 2, name: '王思琪', avatar: 'https://i.pravatar.cc/150?img=2' },
  { id: 3, name: '张美玲', avatar: 'https://i.pravatar.cc/150?img=3' },
  { id: 4, name: '陈丽娜', avatar: 'https://i.pravatar.cc/150?img=4' },
]

const services = [
  { id: 1, name: '深层清洁护理', price: 298, duration: 60, image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=200&h=150&fit=crop' },
  { id: 2, name: '肩颈舒压SPA', price: 368, duration: 90, image: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=200&h=150&fit=crop' },
  { id: 3, name: '玻尿酸补水', price: 458, duration: 75, image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=200&h=150&fit=crop' },
  { id: 4, name: '日式美睫', price: 198, duration: 90, image: 'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=200&h=150&fit=crop' },
  { id: 5, name: '精致美甲', price: 168, duration: 60, image: 'https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=200&h=150&fit=crop' },
]

const makeTimeline = (status: string) => {
  const steps = [
    { label: '创建预约', time: '2026-03-23 10:00', done: true, type: 'primary' },
    { label: '预约确认', time: status !== 'pending' ? '2026-03-23 12:00' : '', done: status !== 'pending', type: 'success' },
    { label: '服务中', time: ['in_service', 'completed'].includes(status) ? '2026-03-24 10:00' : '', done: ['in_service', 'completed'].includes(status), type: 'warning' },
    { label: '服务完成', time: status === 'completed' ? '2026-03-24 11:00' : '', done: status === 'completed', type: 'info' },
  ]
  return steps
}

const mockList = [
  { id: 1, orderNo: 'APT2026032401', customerName: '张女士', customerPhone: '13812340001', customerAvatar: 'https://i.pravatar.cc/150?img=31', serviceId: 1, serviceName: '深层清洁护理', price: 298, duration: 60, serviceImage: services[0].image, beauticianId: 1, beauticianName: '李雅琪', date: today, time: '10:00', status: 'pending', remark: '敏感肌，请用温和产品', createTime: '2026-03-23 10:00', memberLevel: '黄金会员', timeline: makeTimeline('pending') },
  { id: 2, orderNo: 'APT2026032402', customerName: '王女士', customerPhone: '13812340002', customerAvatar: 'https://i.pravatar.cc/150?img=32', serviceId: 2, serviceName: '肩颈舒压SPA', price: 368, duration: 90, serviceImage: services[1].image, beauticianId: 2, beauticianName: '王思琪', date: today, time: '14:00', status: 'pending', remark: '', createTime: '2026-03-23 14:30', memberLevel: '', timeline: makeTimeline('pending') },
  { id: 3, orderNo: 'APT2026032403', customerName: '李女士', customerPhone: '13812340003', customerAvatar: 'https://i.pravatar.cc/150?img=33', serviceId: 3, serviceName: '玻尿酸补水', price: 458, duration: 75, serviceImage: services[2].image, beauticianId: 1, beauticianName: '李雅琪', date: today, time: '10:00', status: 'confirmed', remark: '', createTime: '2026-03-22 09:00', memberLevel: '钻石会员', timeline: makeTimeline('confirmed') },
  { id: 4, orderNo: 'APT2026032404', customerName: '赵女士', customerPhone: '13812340004', customerAvatar: 'https://i.pravatar.cc/150?img=34', serviceId: 1, serviceName: '深层清洁护理', price: 298, duration: 60, serviceImage: services[0].image, beauticianId: 3, beauticianName: '张美玲', date: today, time: '10:00', status: 'in_service', remark: '需要毛巾', createTime: '2026-03-21 16:00', memberLevel: '白银会员', timeline: makeTimeline('in_service') },
  { id: 5, orderNo: 'APT2026032405', customerName: '陈女士', customerPhone: '13812340005', customerAvatar: 'https://i.pravatar.cc/150?img=35', serviceId: 4, serviceName: '日式美睫', price: 198, duration: 90, serviceImage: services[3].image, beauticianId: 4, beauticianName: '陈丽娜', date: today, time: '10:00', status: 'in_service', remark: '', createTime: '2026-03-23 08:00', memberLevel: '', timeline: makeTimeline('in_service') },
  { id: 6, orderNo: 'APT2026032406', customerName: '孙女士', customerPhone: '13812340006', customerAvatar: 'https://i.pravatar.cc/150?img=36', serviceId: 1, serviceName: '深层清洁护理', price: 298, duration: 60, serviceImage: services[0].image, beauticianId: 1, beauticianName: '李雅琪', date: today, time: '10:00', status: 'completed', remark: '', createTime: '2026-03-23 20:00', memberLevel: '黄金会员', timeline: makeTimeline('completed') },
  { id: 7, orderNo: 'APT2026032407', customerName: '周女士', customerPhone: '13812340007', customerAvatar: 'https://i.pravatar.cc/150?img=37', serviceId: 5, serviceName: '精致美甲', price: 168, duration: 60, serviceImage: services[4].image, beauticianId: 4, beauticianName: '陈丽娜', date: today, time: '10:00', status: 'completed', remark: '选浅粉色', createTime: '2026-03-22 15:00', memberLevel: '', timeline: makeTimeline('completed') },
  { id: 8, orderNo: 'APT2026032408', customerName: '吴女士', customerPhone: '13812340008', customerAvatar: 'https://i.pravatar.cc/150?img=38', serviceId: 2, serviceName: '肩颈舒压SPA', price: 368, duration: 90, serviceImage: services[1].image, beauticianId: 2, beauticianName: '王思琪', date: tomorrow, time: '14:00', status: 'pending', remark: '', createTime: '2026-03-24 09:00', memberLevel: '钻石会员', timeline: makeTimeline('pending') },
  { id: 9, orderNo: 'APT2026032409', customerName: '郑女士', customerPhone: '13812340009', customerAvatar: 'https://i.pravatar.cc/150?img=39', serviceId: 3, serviceName: '玻尿酸补水', price: 458, duration: 75, serviceImage: services[2].image, beauticianId: 1, beauticianName: '李雅琪', date: tomorrow, time: '10:00', status: 'confirmed', remark: '', createTime: '2026-03-24 11:00', memberLevel: '', timeline: makeTimeline('confirmed') },
  { id: 10, orderNo: 'APT2026032410', customerName: '黄女士', customerPhone: '13812340010', customerAvatar: 'https://i.pravatar.cc/150?img=40', serviceId: 1, serviceName: '深层清洁护理', price: 298, duration: 60, serviceImage: services[0].image, beauticianId: 3, beauticianName: '张美玲', date: dayAfter, time: '15:00', status: 'confirmed', remark: '首次到店', createTime: '2026-03-24 14:00', memberLevel: '', timeline: makeTimeline('confirmed') },
]

// ============ 状态 ============
const loading = ref(false)
const searchCustomer = ref('')
const filterStatus = ref('')
const filterBeautician = ref<number | null>(null)
const filterDate = ref<string[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const filteredTotal = ref(mockList.length)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const editingId = ref<number | null>(null)
const currentRow = ref<any>(null)

// ============ 计算属性 ============
const appointmentList = ref<any[]>([...mockList])

const todayCount = computed(() => mockList.filter(i => i.date === today).length)
const pendingCount = computed(() => appointmentList.value.filter(i => i.status === 'pending').length)
const todayConfirmedCount = computed(() => mockList.filter(i => i.date === today && i.status === 'confirmed').length)
const inServiceCount = computed(() => appointmentList.value.filter(i => i.status === 'in_service').length)
const todayCompletedCount = computed(() => mockList.filter(i => i.date === today && i.status === 'completed').length)

const activeBeauticians = computed(() => beauticians)

const filteredList = computed(() => {
  let list = [...appointmentList.value]

  if (searchCustomer.value) {
    const kw = searchCustomer.value.toLowerCase()
    list = list.filter(item =>
      item.customerName.toLowerCase().includes(kw) ||
      item.customerPhone.includes(kw)
    )
  }
  if (filterStatus.value) {
    list = list.filter(item => item.status === filterStatus.value)
  }
  if (filterBeautician.value) {
    list = list.filter(item => item.beauticianId === filterBeautician.value)
  }
  if (filterDate.value?.length === 2) {
    const [s, e] = filterDate.value
    list = list.filter(item => item.date >= s && item.date <= e)
  }

  return list
})

const displayList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  filteredTotal.value = filteredList.value.length
  return filteredList.value.slice(start, end)
})

const tableRowClassName = ({ rowIndex }: { rowIndex: number }) =>
  rowIndex % 2 === 0 ? 'even-row' : 'odd-row'

const selectedService = computed(() => services.find(s => s.id === form.serviceId) || null)

// ============ 辅助方法 ============
const getStatusText = (status: string) => statusTextMap[status] || status
const getStatusType = (status: string) => statusTypeMap[status] || 'info'

const isToday = (date: string) => date === today

const disabledDate = (time: Date) => time.getTime() < Date.now() - 8.64e7

const getNextOrderNo = () => {
  const n = appointmentList.value.length + 1
  return `APT${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(n).padStart(4, '0')}`
}

// ============ 表单 ============
const defaultForm = () => ({
  customerName: '',
  customerPhone: '',
  serviceId: null as number | null,
  beauticianId: null as number | null,
  date: '',
  time: '',
  remark: '',
})

const form = reactive<ReturnType<typeof defaultForm>>(defaultForm())

const validatePhone = (_rule: any, value: string, callback: any) => {
  if (!value) return callback(new Error('请输入手机号'))
  if (!/^1[3-9]\d{9}$/.test(value)) return callback(new Error('手机号格式不正确'))
  callback()
}

const formRules: FormRules = {
  customerName: [{ required: true, message: '请输入顾客姓名', trigger: 'blur' }],
  customerPhone: [{ required: true, validator: validatePhone, trigger: 'blur' }],
  serviceId: [{ required: true, message: '请选择服务', trigger: 'change' }],
  beauticianId: [{ required: true, message: '请选择美容师', trigger: 'change' }],
  date: [{ required: true, message: '请选择预约日期', trigger: 'change' }],
  time: [{ required: true, message: '请选择预约时间', trigger: 'change' }],
}

const handleServiceChange = () => {}
const handleBeauticianChange = () => {}

// ============ 操作 ============
const handleFilter = () => { currentPage.value = 1 }

const resetFilter = () => {
  searchCustomer.value = ''
  filterStatus.value = ''
  filterBeautician.value = null
  filterDate.value = []
  currentPage.value = 1
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, defaultForm())
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  isEdit.value = true
  editingId.value = row.id
  Object.assign(form, {
    customerName: row.customerName,
    customerPhone: row.customerPhone,
    serviceId: row.serviceId,
    beauticianId: row.beauticianId,
    date: row.date,
    time: row.time,
    remark: row.remark || '',
  })
  detailVisible.value = false
  dialogVisible.value = true
}

const handleDetail = (row: any) => {
  currentRow.value = row
  detailVisible.value = true
}

const handleConfirm = async (row: any) => {
  const item = appointmentList.value.find(i => i.id === row.id)
  if (item) {
    item.status = 'confirmed'
    item.timeline = makeTimeline('confirmed')
    ElMessage.success(`预约「${row.customerName}」已确认`)
  }
}

const handleCancel = async (row: any) => {
  await ElMessageBox.prompt(
    `确定取消「${row.customerName}」的预约吗？请输入取消原因：`,
    '取消预约',
    {
      confirmButtonText: '确定取消',
      cancelButtonText: '返回',
      type: 'warning',
      inputPlaceholder: '选填：取消原因',
    }
  )
  const item = appointmentList.value.find(i => i.id === row.id)
  if (item) {
    item.status = 'cancelled'
    ElMessage.success('预约已取消')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    submitting.value = true
    await new Promise(r => setTimeout(r, 600))

    const svc = services.find(s => s.id === form.serviceId)
    const bct = beauticians.find(b => b.id === form.beauticianId)

    if (isEdit.value && editingId.value !== null) {
      const idx = appointmentList.value.findIndex(i => i.id === editingId.value)
      if (idx !== -1) {
        appointmentList.value[idx] = {
          ...appointmentList.value[idx],
          customerName: form.customerName,
          customerPhone: form.customerPhone,
          serviceId: form.serviceId!,
          serviceName: svc?.name || '',
          price: svc?.price || 0,
          duration: svc?.duration || 0,
          serviceImage: svc?.image || '',
          beauticianId: form.beauticianId!,
          beauticianName: bct?.name || '',
          date: form.date,
          time: form.time,
          remark: form.remark,
        }
      }
      ElMessage.success('预约信息已更新')
    } else {
      appointmentList.value.unshift({
        id: Date.now(),
        orderNo: getNextOrderNo(),
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        customerAvatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`,
        serviceId: form.serviceId!,
        serviceName: svc?.name || '',
        price: svc?.price || 0,
        duration: svc?.duration || 0,
        serviceImage: svc?.image || '',
        beauticianId: form.beauticianId!,
        beauticianName: bct?.name || '',
        date: form.date,
        time: form.time,
        remark: form.remark,
        status: 'pending',
        createTime: new Date().toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-'),
        memberLevel: '',
        timeline: makeTimeline('pending'),
      })
      ElMessage.success('新增预约成功')
    }

    dialogVisible.value = false
  } catch {
    // 校验失败
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
/* ============ 页面整体 ============ */
.appointments-page {
  padding: 24px 32px 40px;
  max-width: 1440px;
  margin: 0 auto;
  background: #f5f7fa;
  min-height: 100vh;
}

/* ============ 页面标题 ============ */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.page-title {
  font-size: 18px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 2px;
}

.page-sub {
  font-size: 13px;
  color: #909399;
  display: block;
}

/* ============ 指标卡片 ============ */
.stat-row {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  border-radius: 10px;
  border: none;
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-card.pending { background: linear-gradient(135deg, #E6A23C, #f0b15a); }
.stat-card.today { background: linear-gradient(135deg, #409EFF, #79bbff); }
.stat-card.in-service { background: linear-gradient(135deg, #67C23A, #8ed876); }
.stat-card.completed { background: linear-gradient(135deg, #909399, #b1b4bb); }

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: #fff;
  line-height: 1.1;
  font-family: 'DIN Alternate', Arial, sans-serif;
}

.stat-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
  margin-top: 2px;
}

/* ============ 筛选栏 ============ */
.filter-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 20px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  margin-bottom: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.filter-spacer {
  flex: 1;
}

/* ============ 表格卡片 ============ */
.table-card {
  background: #fff;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.table-empty {
  padding: 60px 0;
}

:deep(.el-table th) {
  background: #fafafa !important;
  color: #606266;
  font-weight: 600;
  font-size: 13px;
  padding: 12px 0;
  border: none !important;
}

:deep(.el-table td) {
  padding: 14px 0 !important;
  border: none !important;
  vertical-align: middle;
}

:deep(.el-table tr) {
  border: none !important;
}

:deep(.el-table .odd-row > td) {
  background: #fff !important;
}

:deep(.el-table .even-row > td) {
  background: #fafafa !important;
}

:deep(.el-table tr:hover > td) {
  background: #fdf6f7 !important;
}

:deep(.el-table .cell) {
  padding: 0 12px;
}

/* ============ 单元格样式 ============ */
.order-link {
  font-family: 'DIN Alternate', monospace;
  font-size: 13px;
  font-weight: 600;
}

.customer-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.customer-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.customer-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.customer-phone {
  font-size: 12px;
  color: #909399;
}

.service-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.service-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}

.price-tag {
  font-size: 13px;
  color: #ff6b81;
  font-weight: 700;
}

.duration-tag {
  font-size: 12px;
  color: #909399;
}

.beautician-tag {
  display: inline-block;
  padding: 3px 10px;
  font-size: 12px;
  background: #ecf5ff;
  color: #409eff;
  border-radius: 4px;
}

.time-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.time-date {
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.time-slot {
  font-size: 12px;
  color: #606266;
}

.today-tag {
  margin-top: 2px;
}

.status-pill {
  display: inline-block;
  padding: 3px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.status-pill.pending { background: #fdf6ec; color: #E6A23C; }
.status-pill.confirmed { background: #ecf5ff; color: #409eff; }
.status-pill.in_service { background: #e1f3d8; color: #67c23a; }
.status-pill.completed { background: #f4f4f5; color: #909399; }
.status-pill.cancelled { background: #f4f4f5; color: #909399; }

.remark-text {
  color: #909399;
  font-size: 13px;
}

.action-btns {
  display: flex;
  align-items: center;
  gap: 2px;
  justify-content: center;
}

/* ============ 分页 ============ */
.pagination-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  border-top: 1px solid #f0f0f0;
}

.page-info {
  font-size: 13px;
  color: #909399;
}

/* ============ 弹窗 ============ */
.appointment-form {
  padding-right: 4px;
}

:deep(.el-dialog__body) {
  padding: 24px 24px 8px;
}

:deep(.el-dialog__footer) {
  padding: 8px 24px 20px;
  border-top: 1px solid #f0f0f0;
}

.service-summary {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: #fff5f6;
  border-radius: 6px;
  margin: 0 0 16px 90px;
}

.summary-label {
  font-size: 12px;
  color: #909399;
}

.summary-service {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.summary-price {
  font-size: 14px;
  color: #ff6b81;
  font-weight: 700;
}

.summary-duration {
  font-size: 12px;
  color: #909399;
}

/* ============ 详情抽屉 ============ */
.detail-content {
  padding: 0;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.detail-order-no {
  font-size: 16px;
  font-weight: 700;
  color: #303133;
  font-family: 'DIN Alternate', monospace;
}

.detail-section {
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #909399;
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.customer-detail {
  display: flex;
  align-items: center;
  gap: 12px;
}

.customer-detail-info {
  display: flex;
  flex-direction: column;
}

.cd-name {
  font-size: 16px;
  font-weight: 700;
  color: #303133;
}

.cd-phone {
  font-size: 13px;
  color: #909399;
  margin-top: 2px;
}

.service-detail {
  display: flex;
  align-items: center;
  gap: 12px;
}

.service-thumb {
  width: 80px;
  height: 60px;
  border-radius: 8px;
  flex-shrink: 0;
  border: 1px solid #f0f0f0;
}

.service-detail-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sd-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.sd-meta {
  display: flex;
  gap: 10px;
}

.sd-price {
  font-size: 14px;
  color: #ff6b81;
  font-weight: 700;
}

.sd-duration {
  font-size: 13px;
  color: #909399;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.info-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.info-label {
  font-size: 13px;
  color: #909399;
  min-width: 70px;
  flex-shrink: 0;
}

.info-value {
  font-size: 13px;
  color: #606266;
}

.info-value.highlight {
  color: #303133;
  font-weight: 600;
}

.info-value.remark {
  color: #909399;
  font-style: italic;
}

.timeline {
  padding-top: 4px;
}

.timeline-text {
  font-size: 13px;
  color: #606266;
}

.timeline-text.done {
  color: #303133;
  font-weight: 600;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 14px 20px;
  border-top: 1px solid #f0f0f0;
}

/* ============ 响应式 ============ */
@media (max-width: 1024px) {
  .appointments-page {
    padding: 16px;
  }

  .stat-row .el-col {
    margin-bottom: 12px;
  }

  .filter-bar {
    flex-wrap: wrap;
  }
}
</style>
