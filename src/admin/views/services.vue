<template>
  <div class="services-page">

    <!-- 页面标题 -->
    <div class="page-header">
      <div>
        <h2 class="page-title">服务项目管理</h2>
        <span class="page-sub">共 {{ total }} 项服务</span>
      </div>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增服务</el-button>
    </div>

    <!-- 搜索筛选栏 -->
    <div class="filter-bar">
      <el-input
        v-model="searchName"
        placeholder="搜索服务名称"
        clearable
        prefix-icon="Search"
        style="width: 200px"
        @input="handleFilter"
      />
      <el-select
        v-model="filterCategory"
        placeholder="全部分类"
        clearable
        style="width: 140px"
        @change="handleFilter"
      >
        <el-option v-for="item in categoryOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="全部状态"
        clearable
        style="width: 130px"
        @change="handleFilter"
      >
        <el-option label="已上架" value="active" />
        <el-option label="已下架" value="inactive" />
      </el-select>
      <div class="filter-spacer" />
      <el-button @click="resetFilter">重置</el-button>
      <el-button type="primary" @click="handleFilter">查询</el-button>
    </div>

    <!-- 表格 -->
    <div class="table-card" v-loading="loading">
      <el-empty
        v-if="displayList.length === 0 && !loading"
        description="暂无服务数据"
        class="table-empty"
      >
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增服务</el-button>
      </el-empty>

      <el-table
        v-else
        :data="displayList"
        stripe
        style="width: 100%"
        row-key="id"
        :row-class-name="tableRowClassName"
      >
        <el-table-column label="服务信息" min-width="320">
          <template #default="{ row }">
            <div class="service-cell">
              <el-image
                :src="row.image"
                class="service-image"
                fit="cover"
                loading="lazy"
              />
              <div class="service-info">
                <div class="service-name">{{ row.name }}</div>
                <div class="service-desc">{{ row.description }}</div>
                <div class="service-meta">
                  <span class="category-tag">{{ categoryTextMap[row.category] }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="价格" width="160" align="center">
          <template #default="{ row }">
            <div class="price-wrap">
              <div class="price-main">¥{{ row.price.toFixed(2) }}</div>
              <div v-if="row.originalPrice" class="price-original">¥{{ row.originalPrice.toFixed(2) }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="duration" label="时长" width="120" align="center">
          <template #default="{ row }">
            <div class="duration-cell">
              <el-icon :size="15" color="#909399"><Timer /></el-icon>
              <span>{{ row.duration }} 分钟</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <span class="status-pill" :class="row.status">
              {{ row.status === 'active' ? '已上架' : '已下架' }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-btns">
              <el-button link type="primary" size="small" :icon="Edit" @click="handleEdit(row)">编辑</el-button>
              <el-button
                link
                :type="row.status === 'active' ? 'danger' : 'success'"
                size="small"
                @click="handleToggleStatus(row)"
              >
                {{ row.status === 'active' ? '下架' : '上架' }}
              </el-button>
              <el-popconfirm
                :title="`确定删除服务「${row.name}」吗？`"
                confirm-button-text="删除"
                cancel-button-text="取消"
                confirm-button-type="danger"
                @confirm="handleDelete(row)"
              >
                <template #reference>
                  <el-button link type="danger" size="small">删除</el-button>
                </template>
              </el-popconfirm>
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
      :title="isEdit ? '编辑服务' : '新增服务'"
      width="680px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="90px"
        class="service-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="服务名称" prop="name">
              <el-input v-model="form.name" placeholder="如：深层清洁护理" maxlength="30" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="服务分类" prop="category">
              <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%">
                <el-option v-for="item in categoryOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="价格" prop="price">
              <el-input-number v-model="form.price" :min="0" :precision="2" :max="99999" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="原价">
              <el-input-number v-model="form.originalPrice" :min="0" :precision="2" :max="99999" style="width: 100%" placeholder="选填" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="服务时长" prop="duration">
          <div class="duration-slider">
            <el-slider
              v-model="form.duration"
              :min="15"
              :max="180"
              :step="15"
              :marks="durationMarks"
              style="flex: 1; margin-right: 12px;"
            />
            <span class="duration-label">{{ form.duration }} 分钟</span>
          </div>
        </el-form-item>

        <!-- 服务图片 -->
        <el-form-item label="服务图片" prop="image">
          <div class="image-upload-area">
            <div v-if="form.image" class="image-preview">
              <el-image :src="form.image" fit="cover" class="preview-img" />
              <div class="image-mask">
                <el-icon @click="form.image = ''"><Close /></el-icon>
              </div>
            </div>
            <el-upload
              v-else
              :show-file-list="false"
              :before-upload="handleImageUpload"
              accept="image/*"
              class="upload-trigger"
            >
              <el-icon :size="28" color="#c0c4cc"><Plus /></el-icon>
              <div class="upload-text">上传图片</div>
            </el-upload>
            <div class="upload-tip">支持 JPG / PNG，建议尺寸 400×300</div>
          </div>
        </el-form-item>

        <el-form-item label="服务介绍" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入服务详细介绍..."
            maxlength="300"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="active">立即上架</el-radio>
            <el-radio value="inactive">暂不上架</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { Plus, Search, Edit, Timer, Close } from '@element-plus/icons-vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'

// ============ 常量 & Mock 数据 ============
const categoryOptions = [
  { label: '面部护理', value: 'facial' },
  { label: '身体SPA', value: 'spa' },
  { label: '美甲美睫', value: 'nail' },
  { label: '美发造型', value: 'hair' },
]

const categoryTextMap: Record<string, string> = {
  facial: '面部护理',
  spa: '身体SPA',
  nail: '美甲美睫',
  hair: '美发造型',
}

const serviceImages = [
  'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1596704017254-9759879e2f68?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&h=300&fit=crop',
]

const mockList = [
  { id: 1, name: '深层清洁护理', category: 'facial', price: 298, originalPrice: 398, duration: 60, image: serviceImages[0], description: '采用韩国进口院线产品，深层清洁毛孔污垢，配合小气泡仪器，还原净透肌肤。', status: 'active' },
  { id: 2, name: '肩颈舒压SPA', category: 'spa', price: 368, originalPrice: 0, duration: 90, image: serviceImages[1], description: '融合泰式按摩与中式经络技法，疏通肩颈僵硬肌肉，缓解久坐疲劳。', status: 'active' },
  { id: 3, name: '日式美睫延长', category: 'nail', price: 198, originalPrice: 268, duration: 90, image: serviceImages[2], description: '采用进口睫毛原料，单根嫁接，自然舒适，持久度可达4-6周。', status: 'active' },
  { id: 4, name: '玻尿酸深层补水', category: 'facial', price: 458, originalPrice: 580, duration: 75, image: serviceImages[3], description: '高浓度玻尿酸导入，搭配无针水光技术，为肌肤注入源源水分滋养。', status: 'active' },
  { id: 5, name: '韩式皮肤管理', category: 'skin', price: 528, originalPrice: 0, duration: 90, image: serviceImages[4], description: '韩国皮肤科同款管理方案，包含清洁→焕肤→镇定→营养四步曲。', status: 'active' },
  { id: 6, name: '全身经络疏通', category: 'spa', price: 488, originalPrice: 620, duration: 120, image: serviceImages[5], description: '中医经络理论指导，配合草本精油，按摩全身12条经络，驱寒祛湿。', status: 'inactive' },
  { id: 7, name: '精致美甲套餐', category: 'nail', price: 168, originalPrice: 0, duration: 60, image: serviceImages[6], description: '包含手足护理、指甲修剪、甲油涂抹（可选胶/油）全套服务。', status: 'active' },
  { id: 8, name: '美发造型设计', category: 'hair', price: 388, originalPrice: 500, duration: 90, image: serviceImages[7], description: '资深造型师1对1设计，包含洗护、剪发、吹风造型，全程约90分钟。', status: 'inactive' },
]

const durationMarks = {
  15: '15分',
  60: '60分',
  120: '120分',
  180: '180分',
}

// ============ 状态 ============
const loading = ref(false)
const searchName = ref('')
const filterCategory = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(mockList.length)
const filteredTotal = ref(mockList.length)
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const editingId = ref<number | null>(null)

// ============ 表格数据 ============
const serviceList = ref<any[]>([...mockList])

const filteredList = computed(() => {
  let list = [...serviceList.value]

  if (searchName.value) {
    list = list.filter(item => item.name.includes(searchName.value))
  }
  if (filterCategory.value) {
    list = list.filter(item => item.category === filterCategory.value)
  }
  if (filterStatus.value) {
    list = list.filter(item => item.status === filterStatus.value)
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

// ============ 表单 ============
const defaultForm = () => ({
  name: '',
  category: '',
  price: 0,
  originalPrice: 0,
  duration: 60,
  image: '',
  description: '',
  status: 'active' as 'active' | 'inactive',
})

const form = reactive<ReturnType<typeof defaultForm>>(defaultForm())

const formRules: FormRules = {
  name: [{ required: true, message: '请输入服务名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择服务分类', trigger: 'change' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }],
  duration: [{ required: true, message: '请选择服务时长', trigger: 'change' }],
  image: [{ required: true, message: '请上传服务图片', trigger: 'change' }],
  description: [{ required: true, message: '请输入服务介绍', trigger: 'blur' }],
}

// ============ 操作 ============
const handleFilter = () => {
  currentPage.value = 1
}

const resetFilter = () => {
  searchName.value = ''
  filterCategory.value = ''
  filterStatus.value = ''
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
    name: row.name,
    category: row.category,
    price: row.price,
    originalPrice: row.originalPrice || 0,
    duration: row.duration,
    image: row.image,
    description: row.description,
    status: row.status,
  })
  dialogVisible.value = true
}

const handleImageUpload = (file: File) => {
  form.image = URL.createObjectURL(file)
  return false
}

const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    submitting.value = true
    await new Promise(r => setTimeout(r, 600))

    if (isEdit.value && editingId.value !== null) {
      const idx = serviceList.value.findIndex(i => i.id === editingId.value)
      if (idx !== -1) {
        serviceList.value[idx] = { ...serviceList.value[idx], ...form }
      }
      ElMessage.success('服务信息已更新')
    } else {
      serviceList.value.unshift({ id: Date.now(), ...form })
      total.value = serviceList.value.length
      ElMessage.success('新增服务成功')
    }

    dialogVisible.value = false
  } catch {
    // 校验失败
  } finally {
    submitting.value = false
  }
}

const handleToggleStatus = async (row: any) => {
  const action = row.status === 'active' ? '下架' : '上架'
  const newStatus = row.status === 'active' ? 'inactive' : 'active'
  const item = serviceList.value.find(i => i.id === row.id)
  if (item) {
    item.status = newStatus
    ElMessage.success(`「${row.name}」已${action}`)
  }
}

const handleDelete = (row: any) => {
  serviceList.value = serviceList.value.filter(i => i.id !== row.id)
  total.value = serviceList.value.length
  ElMessage.success(`「${row.name}」已删除`)
}
</script>

<style scoped>
/* ============ 页面整体 ============ */
.services-page {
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

.table-empty {
  padding: 60px 0;
}

/* 表格样式 */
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

:deep(.el-table .el-table__body tr:first-child td:first-child .cell),
:deep(.el-table .el-table__header th:first-child .cell) {
  padding-left: 20px;
}

:deep(.el-table .el-table__body tr td:last-child .cell) {
  padding-right: 20px;
}

/* ============ 服务单元格 ============ */
.service-cell {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 0;
}

.service-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  flex-shrink: 0;
  border: 1px solid #f0f0f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.service-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.service-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.service-desc {
  font-size: 12px;
  color: #909399;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.service-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
}

.category-tag {
  display: inline-block;
  padding: 2px 8px;
  font-size: 12px;
  border-radius: 4px;
  background: #ecf5ff;
  color: #409eff;
  line-height: 18px;
}

/* ============ 价格 ============ */
.price-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.price-main {
  color: #ff6b81;
  font-size: 18px;
  font-weight: 700;
  font-family: 'DIN Alternate', Arial, sans-serif;
}

.price-original {
  color: #c0c4cc;
  font-size: 13px;
  text-decoration: line-through;
}

/* ============ 时长 ============ */
.duration-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 13px;
  color: #606266;
}

/* ============ 状态标签 ============ */
.status-pill {
  display: inline-block;
  padding: 3px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.status-pill.active {
  background: #e1f3d8;
  color: #67c23a;
}

.status-pill.inactive {
  background: #f4f4f5;
  color: #909399;
}

/* ============ 操作按钮 ============ */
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
.service-form {
  padding-right: 4px;
}

:deep(.el-dialog__body) {
  padding: 24px 24px 8px;
}

:deep(.el-dialog__footer) {
  padding: 8px 24px 20px;
  border-top: 1px solid #f0f0f0;
}

:deep(.el-slider__marks-text) {
  font-size: 12px;
  color: #909399;
}

/* 时长滑块 */
.duration-slider {
  display: flex;
  align-items: center;
  width: 100%;
}

.duration-label {
  color: #ff6b81;
  font-weight: 700;
  font-size: 15px;
  white-space: nowrap;
  min-width: 70px;
}

/* 图片上传 */
.image-upload-area {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.image-preview {
  position: relative;
  width: 160px;
  height: 120px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #f0f0f0;
}

.preview-img {
  width: 100%;
  height: 100%;
}

.image-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
  color: #fff;
  font-size: 20px;
}

.image-preview:hover .image-mask {
  opacity: 1;
}

.upload-trigger {
  width: 160px;
  height: 120px;
  border: 1px dashed #dcdfe6;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
  background: #fafafa;
}

.upload-trigger:hover {
  border-color: #ff6b81;
  background: #fff5f6;
}

.upload-text {
  font-size: 12px;
  color: #909399;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  line-height: 1.6;
  align-self: flex-end;
  padding-bottom: 8px;
}

/* ============ 响应式 ============ */
@media (max-width: 1024px) {
  .services-page {
    padding: 16px;
  }

  .filter-bar {
    flex-wrap: wrap;
  }
}
</style>
