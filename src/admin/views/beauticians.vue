<template>
  <div class="beauticians-page">

    <!-- 页面标题 -->
    <div class="page-header">
      <div>
        <h2 class="page-title">美容师管理</h2>
        <span class="page-sub">共 {{ total }} 位美容师</span>
      </div>
    </div>

    <!-- 筛选栏：白底卡片，横向平铺 -->
    <div class="filter-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索姓名 / 手机号"
        clearable
        prefix-icon="Search"
        style="width: 200px"
        @input="handleFilter"
      />
      <el-select
        v-model="filterStatus"
        placeholder="全部状态"
        clearable
        style="width: 130px"
        @change="handleFilter"
      >
        <el-option label="在职" value="active" />
        <el-option label="休假" value="leave" />
        <el-option label="离职" value="inactive" />
      </el-select>
      <el-select
        v-model="filterExpertise"
        placeholder="擅长项目"
        clearable
        multiple
        collapse-tags
        collapse-tags-tooltip
        style="width: 180px"
        @change="handleFilter"
      >
        <el-option v-for="item in expertiseOptions" :key="item" :label="item" :value="item" />
      </el-select>
      <el-date-picker
        v-model="filterDateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="入职时间"
        end-placeholder=""
        value-format="YYYY-MM-DD"
        style="width: 260px"
        @change="handleFilter"
      />
      <div class="filter-spacer" />
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增美容师</el-button>
    </div>

    <!-- 数据表格 -->
    <div class="table-card" v-loading="loading">

      <!-- 批量操作条 -->
      <transition name="el-fade-in-linear">
        <div class="batch-bar" v-if="selectedRows.length > 0">
          <el-space>
            <span class="batch-tip">已选中 <strong>{{ selectedRows.length }}</strong> 项</span>
            <el-select v-model="batchAction" placeholder="批量操作" style="width: 130px">
              <el-option label="批量启用" value="enable" />
              <el-option label="批量停用" value="disable" />
              <el-option label="批量删除" value="delete" />
            </el-select>
            <el-button type="primary" size="small" plain @click="handleBatch">确定</el-button>
            <el-button size="small" @click="selectedRows = []">取消</el-button>
          </el-space>
        </div>
      </transition>

      <!-- 空状态 -->
      <el-empty
        v-if="displayList.length === 0 && !loading"
        description="暂无美容师数据"
        class="table-empty"
      >
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增美容师</el-button>
      </el-empty>

      <!-- 表格 -->
      <el-table
        v-else
        ref="tableRef"
        :data="displayList"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
        :row-class-name="tableRowClassName"
      >
        <el-table-column type="selection" width="52" fixed />

        <el-table-column label="美容师" width="220" fixed>
          <template #default="{ row }">
            <div class="beautician-cell">
              <el-avatar :size="44" :src="row.avatar" fit="cover" class="beautician-avatar" />
              <div class="beautician-info">
                <div class="beautician-name">{{ row.name }}</div>
                <div class="beautician-phone">{{ row.phone }}</div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="擅长项目" width="180">
          <template #default="{ row }">
            <div class="expertise-tags">
              <span
                v-for="tag in row.expertise"
                :key="tag"
                class="tag-pill"
              >{{ tag }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="experience" label="从业年限" width="100" align="center" />

        <el-table-column prop="rating" label="评分" width="120" align="center">
          <template #default="{ row }">
            <div class="rating-cell">
              <el-rate
                v-model="row.rating"
                disabled
                show-score
                text-color="#ff9900"
                score-template="{value}"
                size="small"
              />
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <span class="status-pill" :class="row.status">
              {{ statusTextMap[row.status] }}
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="joinDate" label="入职时间" width="120" align="center" />

        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <div class="action-btns">
              <el-button link type="primary" size="small" :icon="Edit" @click="handleEdit(row)">编辑</el-button>
              <el-button link type="info" size="small" :icon="View" @click="handleView(row)">详情</el-button>
              <el-button
                link
                :type="row.status === 'active' ? 'danger' : 'success'"
                size="small"
                :icon="row.status === 'active' ? CircleClose : CircleCheck"
                @click="handleToggleStatus(row)"
              >
                {{ row.status === 'active' ? '停用' : '启用' }}
              </el-button>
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

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑美容师' : '新增美容师'"
      width="580px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="90px"
        class="beautician-form"
      >
        <!-- 头像 -->
        <el-form-item label="头像">
          <div class="avatar-upload">
            <el-avatar :size="72" :src="form.avatar" class="avatar-preview" />
            <div class="avatar-tip">
              <p>支持 JPG、PNG 格式</p>
              <el-upload :show-file-list="false" :before-upload="handleAvatarUpload" accept="image/*">
                <el-button size="small" type="primary">上传头像</el-button>
              </el-upload>
            </div>
          </div>
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" placeholder="请输入姓名" maxlength="20" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入手机号" maxlength="11" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="密码" :prop="isEdit ? 'passwordOptional' : 'password'">
          <el-input
            v-model="form.password"
            type="password"
            :placeholder="isEdit ? '留空则不修改密码' : '请输入密码'"
            show-password
          />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="从业年限" prop="experience">
              <el-input-number v-model="form.experience" :min="0" :max="50" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入职时间" prop="joinDate">
              <el-date-picker
                v-model="form.joinDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="擅长项目" prop="expertise">
          <el-checkbox-group v-model="form.expertise">
            <el-checkbox v-for="item in expertiseOptions" :key="item" :label="item">{{ item }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item label="个人简介" prop="bio">
          <el-input
            v-model="form.bio"
            type="textarea"
            :rows="3"
            placeholder="请输入个人简介（选填）"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="active">在职</el-radio>
            <el-radio value="leave">休假</el-radio>
            <el-radio value="inactive">离职</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 详情抽屉 -->
    <el-drawer
      v-model="drawerVisible"
      title="美容师详情"
      direction="rtl"
      size="400px"
      :with-header="true"
    >
      <div class="drawer-content" v-if="currentRow">
        <div class="drawer-profile">
          <el-avatar :size="88" :src="currentRow.avatar" fit="cover" class="drawer-avatar" />
          <div class="drawer-name">{{ currentRow.name }}</div>
          <span class="status-pill" :class="currentRow.status">
            {{ statusTextMap[currentRow.status] }}
          </span>
        </div>

        <el-descriptions :column="1" border class="drawer-desc">
          <el-descriptions-item label="手机号">{{ currentRow.phone }}</el-descriptions-item>
          <el-descriptions-item label="从业年限">{{ currentRow.experience }} 年</el-descriptions-item>
          <el-descriptions-item label="入职时间">{{ currentRow.joinDate }}</el-descriptions-item>
          <el-descriptions-item label="个人评分">
            <el-rate v-model="currentRow.rating" disabled show-score text-color="#ff9900" score-template="{value}" size="small" />
          </el-descriptions-item>
          <el-descriptions-item label="擅长项目">
            <div class="expertise-tags">
              <span v-for="tag in currentRow.expertise" :key="tag" class="tag-pill">{{ tag }}</span>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="个人简介">{{ currentRow.bio || '暂无' }}</el-descriptions-item>
          <el-descriptions-item label="累计服务">
            <span class="stat-highlight">{{ currentRow.serviceCount }} 次</span>
          </el-descriptions-item>
          <el-descriptions-item label="本月业绩">
            <span class="stat-income">¥{{ currentRow.monthIncome.toLocaleString() }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <template #footer>
        <div class="drawer-footer">
          <el-button @click="drawerVisible = false">关闭</el-button>
          <el-button type="primary" @click="handleEditFromDrawer">编辑信息</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { Plus, Search, Edit, View, CircleClose, CircleCheck } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

// ============ 常量 & Mock 数据 ============
const expertiseOptions = ['面部护理', '身体SPA', '美甲美睫', '美发造型', '皮肤管理']

const statusTextMap: Record<string, string> = {
  active: '在职',
  leave: '休假',
  inactive: '离职',
}

const mockList = [
  { id: 1, name: '李雅琪', phone: '13812340001', avatar: 'https://i.pravatar.cc/150?img=1', expertise: ['面部护理', '皮肤管理'], experience: 5, rating: 4.9, status: 'active', joinDate: '2022-03-15', bio: '专注面部护理5年，擅长问题肌修复', serviceCount: 1234, monthIncome: 28500 },
  { id: 2, name: '王思琪', phone: '13812340002', avatar: 'https://i.pravatar.cc/150?img=2', expertise: ['身体SPA', '皮肤管理'], experience: 3, rating: 4.7, status: 'active', joinDate: '2023-01-10', bio: '高级芳疗师，擅长身体经络调理', serviceCount: 856, monthIncome: 19200 },
  { id: 3, name: '张美玲', phone: '13812340003', avatar: 'https://i.pravatar.cc/150?img=3', expertise: ['美甲美睫', '面部护理'], experience: 6, rating: 4.8, status: 'active', joinDate: '2021-06-20', bio: '资深美甲师，精通日式美睫技术', serviceCount: 2100, monthIncome: 32000 },
  { id: 4, name: '陈丽娜', phone: '13812340004', avatar: 'https://i.pravatar.cc/150?img=4', expertise: ['美发造型', '面部护理'], experience: 4, rating: 4.6, status: 'active', joinDate: '2022-09-05', bio: '形象设计师，擅长新娘妆及日常造型', serviceCount: 980, monthIncome: 21500 },
  { id: 5, name: '周雨萱', phone: '13812340005', avatar: 'https://i.pravatar.cc/150?img=5', expertise: ['皮肤管理', '身体SPA'], experience: 2, rating: 4.5, status: 'leave', joinDate: '2024-02-18', bio: '皮肤管理专业，专注仪器抗衰护理', serviceCount: 432, monthIncome: 0 },
  { id: 6, name: '吴欣怡', phone: '13812340006', avatar: 'https://i.pravatar.cc/150?img=6', expertise: ['面部护理', '美甲美睫'], experience: 7, rating: 4.9, status: 'active', joinDate: '2020-11-12', bio: '资深美容师，客单价 top1，员工培训讲师', serviceCount: 3560, monthIncome: 45000 },
  { id: 7, name: '赵诗涵', phone: '13812340007', avatar: 'https://i.pravatar.cc/150?img=7', expertise: ['身体SPA', '美发造型'], experience: 3, rating: 4.4, status: 'active', joinDate: '2023-05-20', bio: '芳疗师，擅长泰式按摩与头皮护理', serviceCount: 678, monthIncome: 15800 },
  { id: 8, name: '孙梦瑶', phone: '13812340008', avatar: 'https://i.pravatar.cc/150?img=8', expertise: ['皮肤管理'], experience: 1, rating: 4.2, status: 'active', joinDate: '2025-01-08', bio: '新晋美容师，学习能力强', serviceCount: 156, monthIncome: 8200 },
  { id: 9, name: '黄雅婷', phone: '13812340009', avatar: 'https://i.pravatar.cc/150?img=9', expertise: ['美甲美睫', '皮肤管理'], experience: 5, rating: 4.8, status: 'active', joinDate: '2022-04-25', bio: '美甲师，作品多次获奖', serviceCount: 1500, monthIncome: 26800 },
  { id: 10, name: '林晓倩', phone: '13812340010', avatar: 'https://i.pravatar.cc/150?img=10', expertise: ['面部护理', '身体SPA'], experience: 8, rating: 4.9, status: 'inactive', joinDate: '2019-08-10', bio: '资深顾问，现已离职', serviceCount: 4500, monthIncome: 0 },
  { id: 11, name: '杨雪晴', phone: '13812340011', avatar: 'https://i.pravatar.cc/150?img=11', expertise: ['美发造型', '美甲美睫'], experience: 4, rating: 4.6, status: 'active', joinDate: '2023-03-14', bio: '全能造型师，审美时尚', serviceCount: 890, monthIncome: 19500 },
  { id: 12, name: '郑婉儿', phone: '13812340012', avatar: 'https://i.pravatar.cc/150?img=12', expertise: ['身体SPA', '面部护理'], experience: 3, rating: 4.5, status: 'leave', joinDate: '2024-07-01', bio: '手法细腻，顾客好评率高', serviceCount: 340, monthIncome: 0 },
]

// ============ 状态 ============
const loading = ref(false)
const searchKeyword = ref('')
const filterStatus = ref('')
const filterExpertise = ref<string[]>([])
const filterDateRange = ref<string[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(mockList.length)
const filteredTotal = ref(mockList.length)
const selectedRows = ref<any[]>([])
const batchAction = ref('')
const tableRef = ref()

// ============ 表格数据 ============
const beauticianList = ref<any[]>([...mockList])

const filteredList = computed(() => {
  let list = [...beauticianList.value]

  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.name.toLowerCase().includes(kw) ||
      item.phone.includes(kw)
    )
  }

  if (filterStatus.value) {
    list = list.filter(item => item.status === filterStatus.value)
  }

  if (filterExpertise.value.length > 0) {
    list = list.filter(item =>
      filterExpertise.value.some(e => item.expertise.includes(e))
    )
  }

  if (filterDateRange.value?.length === 2) {
    const [start, end] = filterDateRange.value
    list = list.filter(item => item.joinDate >= start && item.joinDate <= end)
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

// ============ 弹窗表单 ============
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const editingId = ref<number | null>(null)

const defaultForm = () => ({
  name: '',
  phone: '',
  password: '',
  experience: 0,
  expertise: [] as string[],
  bio: '',
  joinDate: '',
  status: 'active' as 'active' | 'leave' | 'inactive',
  avatar: 'https://i.pravatar.cc/150?img=0',
})

const form = reactive<ReturnType<typeof defaultForm>>(defaultForm())

const validatePhone = (_rule: any, value: string, callback: any) => {
  if (!value) return callback(new Error('请输入手机号'))
  if (!/^1[3-9]\d{9}$/.test(value)) return callback(new Error('手机号格式不正确'))
  callback()
}

const formRules: FormRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [{ required: true, validator: validatePhone, trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  expertise: [{ required: true, message: '请选择至少一项擅长项目', trigger: 'change', type: 'array', min: 1 }],
  joinDate: [{ required: true, message: '请选择入职时间', trigger: 'change' }],
}

// ============ 详情抽屉 ============
const drawerVisible = ref(false)
const currentRow = ref<any>(null)

// ============ 操作 ============
const handleFilter = () => {
  currentPage.value = 1
}

const handleSelectionChange = (rows: any[]) => {
  selectedRows.value = rows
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
    name: row.name,
    phone: row.phone,
    password: '',
    experience: row.experience,
    expertise: [...row.expertise],
    bio: row.bio || '',
    joinDate: row.joinDate,
    status: row.status,
    avatar: row.avatar,
  })
  drawerVisible.value = false
  dialogVisible.value = true
}

const handleEditFromDrawer = () => {
  if (currentRow.value) handleEdit(currentRow.value)
}

const handleView = (row: any) => {
  currentRow.value = row
  drawerVisible.value = true
}

const handleToggleStatus = async (row: any) => {
  const action = row.status === 'active' ? '停用' : '启用'
  const newStatus = row.status === 'active' ? 'inactive' : 'active'
  await ElMessageBox.confirm(
    `确定要${action}美容师「${row.name}」吗？`,
    `提示`,
    { type: 'warning' }
  )
  const item = beauticianList.value.find(i => i.id === row.id)
  if (item) item.status = newStatus
  ElMessage.success(`已${action}「${row.name}」`)
}

const handleAvatarUpload = (file: File) => {
  form.avatar = URL.createObjectURL(file)
  return false
}

const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    submitting.value = true
    await new Promise(r => setTimeout(r, 600))

    if (isEdit.value && editingId.value !== null) {
      const idx = beauticianList.value.findIndex(i => i.id === editingId.value)
      if (idx !== -1) {
        const updated = { ...beauticianList.value[idx], ...form }
        delete (updated as any).password
        beauticianList.value[idx] = updated
      }
      ElMessage.success('美容师信息已更新')
    } else {
      const newItem = {
        id: Date.now(),
        ...form,
        rating: 4.5,
        serviceCount: 0,
        monthIncome: 0,
      }
      delete (newItem as any).password
      beauticianList.value.unshift(newItem)
      total.value = beauticianList.value.length
      ElMessage.success('新增美容师成功')
    }

    dialogVisible.value = false
  } catch {
    // 校验失败，无操作
  } finally {
    submitting.value = false
  }
}

const handleBatch = async () => {
  if (!batchAction.value) { ElMessage.warning('请先选择批量操作'); return }
  if (!selectedRows.value.length) { ElMessage.warning('请先选择要操作的美容师'); return }

  const actionMap: Record<string, string> = { enable: '启用', disable: '停用', delete: '删除' }

  await ElMessageBox.confirm(
    `确定要${actionMap[batchAction.value]}选中的 ${selectedRows.value.length} 位美容师吗？`,
    '批量操作',
    { type: 'warning' }
  )

  if (batchAction.value === 'delete') {
    const ids = new Set(selectedRows.value.map((r: any) => r.id))
    beauticianList.value = beauticianList.value.filter(i => !ids.has(i.id))
    total.value = beauticianList.value.length
  } else {
    const newStatus = batchAction.value === 'enable' ? 'active' : 'inactive'
    selectedRows.value.forEach((row: any) => {
      const item = beauticianList.value.find(i => i.id === row.id)
      if (item) item.status = newStatus
    })
  }

  ElMessage.success(`批量${actionMap[batchAction.value]}成功`)
  selectedRows.value = []
  batchAction.value = ''
}
</script>

<style scoped>
/* ============ 页面整体 ============ */
.beauticians-page {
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
  margin-bottom: 16px;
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

/* 批量操作条 */
.batch-bar {
  padding: 10px 20px;
  background: #fff5f6;
  border-bottom: 1px solid #f0e6e8;
}

.batch-tip {
  font-size: 13px;
  color: #909399;
}

.batch-tip strong {
  color: #ff6b81;
}

/* 空状态 */
.table-empty {
  padding: 60px 0;
}

/* 表格主体 */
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

:deep(.el-table .el-table__header th:first-child .cell),
:deep(.el-table .el-table__body td:first-child .cell) {
  padding-left: 20px;
}

:deep(.el-table--striped .el-table__body tr.el-table__row--striped td) {
  background: #fafafa;
}

/* ============ 美容师单元格 ============ */
.beautician-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.beautician-avatar {
  border: 2px solid #f0f0f0;
  flex-shrink: 0;
}

.beautician-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.beautician-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.beautician-phone {
  font-size: 12px;
  color: #909399;
}

/* ============ 擅长项目标签 ============ */
.expertise-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.tag-pill {
  display: inline-block;
  padding: 2px 8px;
  font-size: 12px;
  border-radius: 4px;
  background: #ecf5ff;
  color: #409eff;
  line-height: 18px;
  white-space: nowrap;
}

/* ============ 状态标签 ============ */
.status-pill {
  display: inline-block;
  padding: 3px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.3px;
}

.status-pill.active {
  background: #e1f3d8;
  color: #67c23a;
}

.status-pill.leave {
  background: #fdf6ec;
  color: #e6a23c;
}

.status-pill.inactive {
  background: #f4f4f5;
  color: #909399;
}

/* ============ 评分 ============ */
.rating-cell {
  display: flex;
  align-items: center;
}

/* ============ 操作按钮 ============ */
.action-btns {
  display: flex;
  align-items: center;
  gap: 2px;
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
.beautician-form {
  padding-right: 4px;
}

:deep(.el-dialog__body) {
  padding: 24px 24px 8px;
}

:deep(.el-dialog__footer) {
  padding: 8px 24px 20px;
  border-top: 1px solid #f0f0f0;
}

:deep(.el-checkbox) {
  margin-right: 10px;
}

.avatar-upload {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar-preview {
  border: 3px solid #f0f0f0;
}

.avatar-tip p {
  font-size: 12px;
  color: #909399;
  margin: 0 0 8px;
}

/* ============ 抽屉 ============ */
.drawer-content {
  padding: 0;
}

.drawer-profile {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28px 24px 20px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 4px;
}

.drawer-avatar {
  border: 3px solid #f0f0f0;
  margin-bottom: 12px;
}

.drawer-name {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 10px;
}

.drawer-desc {
  padding: 4px 0;
}

.stat-highlight {
  color: #409eff;
  font-weight: 600;
}

.stat-income {
  color: #ff6b81;
  font-weight: 700;
  font-size: 15px;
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
  .beauticians-page {
    padding: 16px;
  }

  .filter-bar {
    flex-wrap: wrap;
  }

  .filter-spacer {
    width: 100%;
    display: none;
  }
}

@media (max-width: 768px) {
  .filter-bar {
    gap: 8px;
  }
}
</style>
