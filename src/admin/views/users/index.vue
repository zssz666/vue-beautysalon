<template>
  <div class="users-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">用户管理</h2>
        <span class="page-subtitle">共 {{ userList.length }} 位用户（顾客 {{ customerCount }} / 美容师 {{ beauticianCount }}）</span>
      </div>
      <div class="header-right">
        <el-input
          v-model="keyword"
          placeholder="搜索姓名/手机号"
          :prefix-icon="Search"
          clearable
          style="width: 240px;"
        />
      </div>
    </div>

    <!-- 筛选栏 -->
    <el-card shadow="never" class="filter-card">
      <el-row :gutter="20" align="middle">
        <el-col :span="5">
          <el-select v-model="filterType" placeholder="用户类型" clearable style="width: 100%;">
            <el-option label="全部" value="" />
            <el-option label="顾客" value="customer" />
            <el-option label="美容师" value="beautician" />
          </el-select>
        </el-col>
        <el-col :span="5">
          <el-select v-model="filterStatus" placeholder="账号状态" clearable style="width: 100%;">
            <el-option label="正常" value="active" />
            <el-option label="禁用" value="disabled" />
          </el-select>
        </el-col>
        <el-col :span="8">
          <el-date-picker
            v-model="filterDateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="注册开始"
            end-placeholder="注册结束"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
          />
        </el-col>
        <el-col :span="6" style="text-align: right;">
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="never" class="stat-card">
          <div class="stat-inner">
            <div class="stat-icon" style="background: rgba(64, 158, 255, 0.1);">
              <el-icon :size="24" style="color: #409EFF;"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ userList.length }}</div>
              <div class="stat-label">总用户数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never" class="stat-card">
          <div class="stat-inner">
            <div class="stat-icon" style="background: rgba(255, 107, 129, 0.1);">
              <el-icon :size="24" style="color: #ff6b81;"><UserFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ customerCount }}</div>
              <div class="stat-label">顾客数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never" class="stat-card">
          <div class="stat-inner">
            <div class="stat-icon" style="background: rgba(103, 194, 58, 0.1);">
              <el-icon :size="24" style="color: #67c23a;"><Avatar /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ beauticianCount }}</div>
              <div class="stat-label">美容师数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="never" class="stat-card">
          <div class="stat-inner">
            <div class="stat-icon" style="background: rgba(230, 162, 60, 0.1);">
              <el-icon :size="24" style="color: #e6a23c;"><Plus /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ todayNewCount }}</div>
              <div class="stat-label">今日新增</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 用户列表表格 -->
    <el-card shadow="never" class="table-card">
      <el-table :data="displayList" stripe style="width: 100%" v-loading="loading">
        <!-- 用户类型 -->
        <el-table-column prop="type" label="类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.type === 'customer' ? 'primary' : 'success'" effect="light">
              {{ row.type === 'customer' ? '顾客' : '美容师' }}
            </el-tag>
          </template>
        </el-table-column>

        <!-- 用户信息 -->
        <el-table-column label="用户信息" min-width="220">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="45" :src="row.avatar">
                {{ row.name?.charAt(0) }}
              </el-avatar>
              <div class="user-text">
                <div class="user-name">{{ row.name }}</div>
                <div class="user-phone">
                  <el-icon :size="12"><Phone /></el-icon>
                  {{ row.phone }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 注册时间 -->
        <el-table-column prop="registerTime" label="注册时间" width="160" align="center" sortable>
          <template #default="{ row }">
            <span class="time-text">{{ row.registerTime }}</span>
          </template>
        </el-table-column>

        <!-- 最后登录 -->
        <el-table-column prop="lastLoginTime" label="最后登录" width="160" align="center">
          <template #default="{ row }">
            <span class="time-text secondary">{{ row.lastLoginTime || '未登录' }}</span>
          </template>
        </el-table-column>

        <!-- 状态 -->
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'danger'" effect="light" round>
              {{ row.status === 'active' ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>

        <!-- 操作（只读） -->
        <el-table-column label="操作" width="120" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">
              <el-icon><View /></el-icon> 查看详情
            </el-button>
          </template>
        </el-table-column>

        <!-- 无数据 -->
        <template #empty>
          <el-empty description="暂无符合条件的用户" />
        </template>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper" v-if="displayList.length > 0">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredList.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </el-card>

    <!-- 用户详情弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="用户详情"
      width="600px"
      align-center
      :close-on-click-modal="true"
      destroy-on-close
    >
      <template v-if="userDetail">
        <!-- 基本信息 -->
        <el-descriptions :column="2" border>
          <el-descriptions-item label="用户ID" :span="2">{{ userDetail.id }}</el-descriptions-item>
          <el-descriptions-item label="用户类型">
            <el-tag :type="userDetail.type === 'customer' ? 'primary' : 'success'" size="small">
              {{ userDetail.type === 'customer' ? '顾客' : '美容师' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="账号状态">
            <el-tag :type="userDetail.status === 'active' ? 'success' : 'danger'" size="small">
              {{ userDetail.status === 'active' ? '正常' : '禁用' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="姓名">{{ userDetail.name }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ userDetail.phone }}</el-descriptions-item>
          <el-descriptions-item label="注册时间" :span="2">{{ userDetail.registerTime }}</el-descriptions-item>
          <el-descriptions-item label="最后登录" :span="2">{{ userDetail.lastLoginTime || '未登录' }}</el-descriptions-item>
        </el-descriptions>

        <!-- 顾客消费统计 -->
        <template v-if="userDetail.type === 'customer'">
          <div class="detail-section-title">消费统计</div>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="累计消费">¥{{ userDetail.totalSpend || 0 }}</el-descriptions-item>
            <el-descriptions-item label="预约次数">{{ userDetail.appointmentCount || 0 }}次</el-descriptions-item>
            <el-descriptions-item label="商品订单">{{ userDetail.orderCount || 0 }}次</el-descriptions-item>
          </el-descriptions>
        </template>

        <!-- 美容师业绩统计 -->
        <template v-if="userDetail.type === 'beautician'">
          <div class="detail-section-title">业绩统计</div>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="从业年限">{{ userDetail.experience || '-' }}年</el-descriptions-item>
            <el-descriptions-item label="擅长项目">
              <el-tag
                v-for="exp in userDetail.expertise"
                :key="exp"
                size="small"
                style="margin-right: 5px;"
              >
                {{ exp }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="累计服务">{{ userDetail.serviceCount || 0 }}次</el-descriptions-item>
            <el-descriptions-item label="综合评分">
              <el-rate v-model="userDetail.rating" disabled show-score />
            </el-descriptions-item>
          </el-descriptions>
        </template>
      </template>

      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  User, UserFilled, Avatar, Plus, Search, Phone, View,
} from '@element-plus/icons-vue'

// ============ 类型定义 ============
interface UserItem {
  id: string
  type: 'customer' | 'beautician'
  name: string
  phone: string
  avatar: string
  registerTime: string
  lastLoginTime: string
  status: 'active' | 'disabled'
  // 顾客字段
  totalSpend?: number
  appointmentCount?: number
  orderCount?: number
  // 美容师字段
  experience?: number
  expertise?: string[]
  serviceCount?: number
  rating?: number
}

// ============ 状态 ============
const loading = ref(false)
const keyword = ref('')
const filterType = ref('')
const filterStatus = ref('')
const filterDateRange = ref<string[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const dialogVisible = ref(false)
const userDetail = ref<UserItem | null>(null)

// ============ Mock 数据 ============
const allUsers = ref<UserItem[]>([
  {
    id: 'U001', type: 'customer', name: '张女士', phone: '138****1234',
    avatar: 'https://i.pravatar.cc/100?img=1',
    registerTime: '2026-03-15 10:30', lastLoginTime: '2026-04-06 14:20',
    status: 'active', totalSpend: 2580, appointmentCount: 5, orderCount: 3,
  },
  {
    id: 'U002', type: 'beautician', name: '李美容师', phone: '139****5678',
    avatar: 'https://i.pravatar.cc/100?img=2',
    registerTime: '2026-01-10 09:00', lastLoginTime: '2026-04-07 08:00',
    status: 'active', experience: 5, expertise: ['面部护理', '身体SPA'],
    serviceCount: 1256, rating: 4.9,
  },
  {
    id: 'U003', type: 'customer', name: '王小姐', phone: '136****2233',
    avatar: 'https://i.pravatar.cc/100?img=3',
    registerTime: '2026-02-20 11:00', lastLoginTime: '2026-04-05 16:40',
    status: 'active', totalSpend: 1890, appointmentCount: 3, orderCount: 7,
  },
  {
    id: 'U004', type: 'beautician', name: '陈技师', phone: '135****4455',
    avatar: 'https://i.pravatar.cc/100?img=4',
    registerTime: '2025-11-05 08:30', lastLoginTime: '2026-04-06 19:10',
    status: 'active', experience: 3, expertise: ['美甲', '美睫', '纹绣'],
    serviceCount: 892, rating: 4.7,
  },
  {
    id: 'U005', type: 'customer', name: '刘女士', phone: '137****6677',
    avatar: 'https://i.pravatar.cc/100?img=5',
    registerTime: '2026-03-28 15:00', lastLoginTime: '2026-04-07 10:00',
    status: 'active', totalSpend: 560, appointmentCount: 1, orderCount: 1,
  },
  {
    id: 'U006', type: 'beautician', name: '周美容师', phone: '158****8899',
    avatar: 'https://i.pravatar.cc/100?img=6',
    registerTime: '2025-08-15 09:00', lastLoginTime: '2026-04-05 20:30',
    status: 'active', experience: 6, expertise: ['深层清洁', '抗衰护理', '玻尿酸补水'],
    serviceCount: 2103, rating: 4.8,
  },
  {
    id: 'U007', type: 'customer', name: '赵小姐', phone: '186****0011',
    avatar: 'https://i.pravatar.cc/100?img=7',
    registerTime: '2026-01-20 10:00', lastLoginTime: '2026-03-30 11:20',
    status: 'disabled', totalSpend: 420, appointmentCount: 1, orderCount: 0,
  },
  {
    id: 'U008', type: 'customer', name: '孙女士', phone: '187****2233',
    avatar: 'https://i.pravatar.cc/100?img=8',
    registerTime: '2026-04-01 09:30', lastLoginTime: '2026-04-07 09:15',
    status: 'active', totalSpend: 0, appointmentCount: 0, orderCount: 0,
  },
  {
    id: 'U009', type: 'beautician', name: '吴技师', phone: '159****4455',
    avatar: 'https://i.pravatar.cc/100?img=9',
    registerTime: '2026-02-01 10:00', lastLoginTime: '2026-04-06 17:00',
    status: 'active', experience: 2, expertise: ['肩颈按摩', '足部护理'],
    serviceCount: 456, rating: 4.5,
  },
  {
    id: 'U010', type: 'customer', name: '黄女士', phone: '177****6677',
    avatar: 'https://i.pravatar.cc/100?img=10',
    registerTime: '2026-03-10 14:00', lastLoginTime: '2026-04-04 15:30',
    status: 'active', totalSpend: 1360, appointmentCount: 2, orderCount: 4,
  },
])

// 完整列表 = mock + 扩展到 50 条
const today = '2026-04-07'
const expanded = Array.from({ length: 50 }, (_, i) => {
  const idx = i + 11
  const isCustomer = i % 3 !== 2
  return {
    id: `U${String(idx).padStart(3, '0')}`,
    type: isCustomer ? 'customer' : 'beautician',
    name: isCustomer ? `顾客${idx}` : `美容师${idx}`,
    phone: `1${3 + (i % 6)}****${String(idx * 111).slice(0, 4)}`,
    avatar: `https://i.pravatar.cc/100?img=${(i % 70) + 11}`,
    registerTime: `2026-0${String((i % 3) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')} 10:00`,
    lastLoginTime: i % 5 === 0 ? '' : `2026-04-0${String((i % 7) + 1).padStart(2, '0')} ${String(8 + (i % 12)).padStart(2, '0')}:00`,
    status: i % 7 === 0 ? 'disabled' : 'active',
    ...(isCustomer
      ? { totalSpend: (i + 1) * 120, appointmentCount: (i % 6) + 1, orderCount: (i % 8) }
      : {
          experience: (i % 8) + 1,
          expertise: [['面部护理'], ['身体SPA'], ['美甲'], ['肩颈按摩'], ['深层清洁']][i % 5],
          serviceCount: (i + 1) * 45,
          rating: parseFloat((4.0 + (i % 10) * 0.1).toFixed(1)),
        }
    ),
  }
})

const userList = ref<UserItem[]>([...allUsers.value, ...expanded] as UserItem[])

// ============ 计算属性 ============
const customerCount = computed(() => userList.value.filter(u => u.type === 'customer').length)
const beauticianCount = computed(() => userList.value.filter(u => u.type === 'beautician').length)
const todayNewCount = computed(() =>
  userList.value.filter(u => u.registerTime.startsWith(today)).length
)

const filteredList = computed(() => {
  let list = userList.value
  if (keyword.value) {
    const kw = keyword.value.toLowerCase()
    list = list.filter(u =>
      u.name.toLowerCase().includes(kw) || u.phone.includes(kw)
    )
  }
  if (filterType.value) {
    list = list.filter(u => u.type === filterType.value)
  }
  if (filterStatus.value) {
    list = list.filter(u => u.status === filterStatus.value)
  }
  if (filterDateRange.value?.length === 2) {
    const [start, end] = filterDateRange.value
    list = list.filter(u => u.registerTime >= start && u.registerTime <= end)
  }
  return list
})

const displayList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredList.value.slice(start, start + pageSize.value)
})

// ============ 方法 ============
const handleSearch = () => {
  currentPage.value = 1
}

const resetFilter = () => {
  keyword.value = ''
  filterType.value = ''
  filterStatus.value = ''
  filterDateRange.value = []
  currentPage.value = 1
}

const handleViewDetail = (row: UserItem) => {
  userDetail.value = row
  dialogVisible.value = true
}
</script>

<style scoped>
.users-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 页面标题 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.header-left {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #303133;
}

.page-subtitle {
  font-size: 13px;
  color: #909399;
}

/* 筛选栏 */
.filter-card {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

/* 统计卡片 */
.stats-row {
  margin-left: 0 !important;
  margin-right: 0 !important;
}

.stats-row .el-col {
  padding-left: 0 !important;
  padding-right: 10px !important;
}

.stats-row .el-col:last-child {
  padding-right: 0 !important;
}

.stat-card {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.stat-inner {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  line-height: 1;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 6px;
}

/* 表格卡片 */
.table-card {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-name {
  font-weight: 600;
  font-size: 14px;
  color: #303133;
}

.user-phone {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #909399;
  font-size: 13px;
}

.time-text {
  color: #606266;
  font-size: 13px;
}

.time-text.secondary {
  color: #909399;
}

/* 分页 */
.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

/* 详情弹窗 */
.detail-section-title {
  font-weight: 600;
  margin: 20px 0 12px;
  color: #303133;
  font-size: 14px;
}
</style>
