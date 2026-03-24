<template>
  <div class="products-page">

    <!-- 页面标题 -->
    <div class="page-header">
      <div>
        <h2 class="page-title">商品管理</h2>
        <span class="page-sub">
          共 {{ total }} 件商品
          <template v-if="lowStockCount > 0">
            ，<span class="warn-text">库存预警 {{ lowStockCount }} 件</span>
          </template>
        </span>
      </div>
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增商品</el-button>
    </div>

    <!-- 指标卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card active">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><Shop /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ activeCount }}</div>
            <div class="stat-label">在售商品</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card inactive">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><Remove /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ inactiveCount }}</div>
            <div class="stat-label">已下架</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card low">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ lowStockCount }}</div>
            <div class="stat-label">库存紧张</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card sales">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><TrendCharts /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ todaySales }}</div>
            <div class="stat-label">今日销量</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-input
        v-model="searchName"
        placeholder="搜索商品名称"
        clearable
        prefix-icon="Search"
        style="width: 190px"
        @input="handleFilter"
      />
      <el-select
        v-model="filterCategory"
        placeholder="商品分类"
        clearable
        style="width: 140px"
        @change="handleFilter"
      >
        <el-option v-for="item in categoryOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select
        v-model="filterStatus"
        placeholder="状态"
        clearable
        style="width: 130px"
        @change="handleFilter"
      >
        <el-option label="在售" value="active" />
        <el-option label="已下架" value="inactive" />
      </el-select>
      <el-select
        v-model="filterStock"
        placeholder="库存状态"
        clearable
        style="width: 130px"
        @change="handleFilter"
      >
        <el-option label="库存充足" value="normal" />
        <el-option label="库存紧张" value="low" />
        <el-option label="已售罄" value="empty" />
      </el-select>
      <div class="filter-spacer" />
      <el-button @click="resetFilter">重置</el-button>
      <el-button type="primary" @click="handleFilter">查询</el-button>
    </div>

    <!-- 表格 -->
    <div class="table-card" v-loading="loading">
      <!-- 批量操作条 -->
      <transition name="el-fade-in-linear">
        <div class="batch-bar" v-if="selectedRows.length > 0">
          <el-space>
            <span class="batch-tip">已选中 <strong>{{ selectedRows.length }}</strong> 件</span>
            <el-select v-model="batchAction" placeholder="批量操作" style="width: 130px">
              <el-option label="批量上架" value="online" />
              <el-option label="批量下架" value="offline" />
              <el-option label="批量删除" value="delete" />
            </el-select>
            <el-button type="primary" size="small" plain @click="handleBatch">确定</el-button>
            <el-button size="small" @click="selectedRows = []">取消</el-button>
          </el-space>
        </div>
      </transition>

      <el-empty
        v-if="displayList.length === 0 && !loading"
        description="暂无商品数据"
        class="table-empty"
      >
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增商品</el-button>
      </el-empty>

      <el-table
        v-else
        :data="displayList"
        stripe
        style="width: 100%"
        row-key="id"
        @selection-change="handleSelectionChange"
        :row-class-name="tableRowClassName"
      >
        <el-table-column type="selection" width="48" fixed />

        <!-- 商品信息 -->
        <el-table-column label="商品信息" min-width="320">
          <template #default="{ row }">
            <div class="product-cell">
              <el-image :src="row.image" class="product-image" fit="cover" loading="lazy" />
              <div class="product-info">
                <div class="product-name">{{ row.name }}</div>
                <div class="product-meta">{{ row.categoryText }} | {{ row.spec }}</div>
                <div v-if="row.tags && row.tags.length" class="product-tags">
                  <span v-for="tag in row.tags" :key="tag" class="item-tag" :class="getTagType(tag)">{{ tag }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 价格 -->
        <el-table-column label="价格" width="140" align="center">
          <template #default="{ row }">
            <div class="price-wrap">
              <div class="price-main">¥{{ row.price.toFixed(2) }}</div>
              <div v-if="row.originalPrice" class="price-original">¥{{ row.originalPrice.toFixed(2) }}</div>
            </div>
          </template>
        </el-table-column>

        <!-- 库存（关键列） -->
        <el-table-column label="库存" width="120" align="center">
          <template #default="{ row }">
            <div class="stock-wrap">
              <div class="stock-num" :class="getStockClass(row.stock)">{{ row.stock }}</div>
              <div v-if="row.stock === 0" class="stock-tip empty">已售罄</div>
              <div v-else-if="row.stock < 10" class="stock-tip low">库存紧张</div>
            </div>
          </template>
        </el-table-column>

        <!-- 销量 -->
        <el-table-column prop="sales" label="销量" width="100" align="center">
          <template #default="{ row }">
            <span class="sales-val">{{ row.sales }} 件</span>
          </template>
        </el-table-column>

        <!-- 状态 -->
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <span class="status-pill" :class="row.status">
              {{ row.status === 'active' ? '在售' : '已下架' }}
            </span>
          </template>
        </el-table-column>

        <!-- 操作 -->
        <el-table-column label="操作" width="220" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-btns">
              <el-button link type="primary" size="small" :icon="Edit" @click="handleEdit(row)">编辑</el-button>
              <el-button link type="warning" size="small" :icon="Box" @click="handleStock(row)">库存</el-button>
              <el-button
                link
                :type="row.status === 'active' ? 'danger' : 'success'"
                size="small"
                @click="handleToggleStatus(row)"
              >
                {{ row.status === 'active' ? '下架' : '上架' }}
              </el-button>
              <el-popconfirm
                :title="`确定删除商品「${row.name}」吗？`"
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
        <span class="page-info">共 {{ filteredTotal }} 件</span>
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

    <!-- ============ 新增 / 编辑商品弹窗 ============ -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑商品' : '新增商品'"
      width="800px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="90px"
        class="product-form"
      >
        <el-row :gutter="16">
          <el-col :span="14">
            <el-form-item label="商品名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入商品名称" maxlength="50" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item label="商品分类" prop="category">
              <el-select v-model="form.category" placeholder="请选择" style="width: 100%">
                <el-option v-for="item in categoryOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="售价" prop="price">
              <el-input-number v-model="form.price" :min="0" :precision="2" :max="99999" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="原价">
              <el-input-number v-model="form.originalPrice" :min="0" :precision="2" :max="99999" style="width: 100%" placeholder="选填" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="成本价">
              <el-input-number v-model="form.costPrice" :min="0" :precision="2" :max="99999" style="width: 100%" placeholder="选填" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="库存数量" prop="stock">
              <el-input-number v-model="form.stock" :min="0" :max="99999" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="16">
            <el-form-item label="商品规格">
              <el-input v-model="form.spec" placeholder="如：100ml / 50g" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 商品标签 -->
        <el-form-item label="商品标签">
          <el-checkbox-group v-model="form.tags">
            <el-checkbox v-for="t in tagOptions" :key="t" :label="t">{{ t }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <!-- 封面图 -->
        <el-form-item label="封面图片" prop="image">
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
              <div class="upload-text">上传封面</div>
            </el-upload>
            <div class="upload-tip">建议尺寸 400×400，支持 JPG / PNG</div>
          </div>
        </el-form-item>

        <!-- 商品详情图 -->
        <el-form-item label="详情图片">
          <div class="detail-images">
            <div v-for="(img, idx) in form.detailImages" :key="idx" class="detail-img-item">
              <el-image :src="img" fit="cover" class="detail-img" />
              <div class="detail-img-mask">
                <el-icon @click="form.detailImages.splice(idx, 1)"><Close /></el-icon>
              </div>
            </div>
            <el-upload
              v-if="form.detailImages.length < 5"
              :show-file-list="false"
              :before-upload="handleDetailUpload"
              accept="image/*"
              class="upload-trigger detail-upload-trigger"
            >
              <el-icon :size="24" color="#c0c4cc"><Plus /></el-icon>
              <div class="upload-text" style="font-size: 11px;">添加</div>
            </el-upload>
            <div class="upload-tip" style="align-self: flex-end; margin-left: 8px;">最多 5 张</div>
          </div>
        </el-form-item>

        <!-- 商品详情 -->
        <el-form-item label="商品详情" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入商品详细介绍..."
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="active">立即上架</el-radio>
            <el-radio value="inactive">放入仓库</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- ============ 库存管理弹窗 ============ -->
    <el-dialog
      v-model="stockDialogVisible"
      title="库存管理"
      width="480px"
      destroy-on-close
    >
      <div v-if="stockRow" class="stock-dialog">
        <div class="stock-product-info">
          <el-image :src="stockRow.image" class="stock-thumb" fit="cover" />
          <div class="stock-product-detail">
            <div class="sp-name">{{ stockRow.name }}</div>
            <div class="sp-meta">{{ stockRow.categoryText }} | {{ stockRow.spec }}</div>
          </div>
        </div>

        <el-divider />

        <div class="current-stock">
          <span class="cs-label">当前库存</span>
          <span class="cs-value" :class="getStockClass(stockRow.stock)">{{ stockRow.stock }}</span>
        </div>

        <el-form ref="stockFormRef" :model="stockForm" :rules="stockFormRules" label-width="90px">
          <el-form-item label="调整类型" prop="type">
            <el-radio-group v-model="stockForm.type">
              <el-radio value="add">增加</el-radio>
              <el-radio value="sub">减少</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="调整数量" prop="count">
            <el-input-number v-model="stockForm.count" :min="1" :max="9999" style="width: 100%" />
          </el-form-item>
          <el-form-item label="变动原因" prop="reason">
            <el-select v-model="stockForm.reason" placeholder="请选择原因" style="width: 100%">
              <el-option label="采购入库" value="purchase" />
              <el-option label="盘点盘盈" value="check_in" />
              <el-option label="退货入库" value="return" />
              <el-option label="样品领用" value="sample" />
              <el-option label="盘点损耗" value="check_out" />
              <el-option label="过期报损" value="expired" />
              <el-option label="其他出库" value="other_out" />
            </el-select>
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="stockForm.note" placeholder="选填，补充说明" maxlength="100" />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <el-button @click="stockDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="stockSubmitting" @click="handleStockSubmit">确认调整</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { Plus, Edit, Box, Close, Shop, Remove, Warning, TrendCharts } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

// ============ 常量 ============
const categoryOptions = [
  { label: '面膜', value: 'mask' },
  { label: '精华', value: 'essence' },
  { label: '乳液面霜', value: 'cream' },
  { label: '洁面', value: 'cleanser' },
  { label: '防晒', value: 'sunscreen' },
  { label: '套装', value: 'set' },
]

const categoryTextMap: Record<string, string> = {
  mask: '面膜',
  essence: '精华',
  cream: '乳液面霜',
  cleanser: '洁面',
  sunscreen: '防晒',
  set: '套装',
}

const tagOptions = ['热卖', '新品', '限时特惠']

const productImages = [
  'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1522338242042-2d1c50e7cf22?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1512909006721-3d6018887383?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1570194065650-d99fb4b8ccb0?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1594951903505-7e72acbc21e7?w=300&h=300&fit=crop',
]

const mockList = [
  { id: 1, name: '玻尿酸保湿面膜', category: 'mask', categoryText: '面膜', price: 128, originalPrice: 168, costPrice: 45, stock: 86, sales: 320, spec: '10片/盒', tags: ['热卖'], image: productImages[0], detailImages: [], status: 'active', description: '深层补水锁水，蕴含高浓度玻尿酸精华，敷后肌肤水润透亮。' },
  { id: 2, name: 'VC美白精华液', category: 'essence', categoryText: '精华', price: 268, originalPrice: 328, costPrice: 85, stock: 45, sales: 185, spec: '30ml', tags: ['热卖'], image: productImages[1], detailImages: [], status: 'active', description: '高浓度VC美白精华，改善暗沉肤色，淡化色斑痘印。' },
  { id: 3, name: '神经酰胺修护面霜', category: 'cream', categoryText: '乳液面霜', price: 198, originalPrice: 0, costPrice: 62, stock: 8, sales: 94, spec: '50g', tags: ['新品'], image: productImages[2], detailImages: [], status: 'active', description: '添加三重神经酰胺，修复肌肤屏障，改善敏感肌干燥脱皮。' },
  { id: 4, name: '氨基酸洁面慕斯', category: 'cleanser', categoryText: '洁面', price: 88, originalPrice: 108, costPrice: 22, stock: 120, sales: 560, spec: '150ml', tags: ['热卖'], image: productImages[3], detailImages: [], status: 'active', description: '弱酸性氨基酸配方，温和清洁不紧绷，敏感肌适用。' },
  { id: 5, name: '防晒隔离霜SPF50+', category: 'sunscreen', categoryText: '防晒', price: 158, originalPrice: 0, costPrice: 48, stock: 0, sales: 210, spec: '50ml', tags: ['热卖'], image: productImages[4], detailImages: [], status: 'active', description: '高倍物理+化学防晒，清爽不油腻，成膜快，全波段防护。' },
  { id: 6, name: '胶原蛋白眼霜', category: 'cream', categoryText: '乳液面霜', price: 218, originalPrice: 268, costPrice: 72, stock: 33, sales: 128, spec: '20g', tags: [], image: productImages[5], detailImages: [], status: 'active', description: '富含胶原蛋白及多肽成分，紧致眼周淡化细纹黑眼圈。' },
  { id: 7, name: '水杨酸祛痘精华', category: 'essence', categoryText: '精华', price: 148, originalPrice: 0, costPrice: 38, stock: 5, sales: 76, spec: '30ml', tags: ['新品'], image: productImages[6], detailImages: [], status: 'active', description: '2%水杨酸配方，疏通毛孔溶解油脂，有效改善粉刺痘痘。' },
  { id: 8, name: '玻尿酸补水喷雾', category: 'essence', categoryText: '精华', price: 68, originalPrice: 0, costPrice: 15, stock: 200, sales: 430, spec: '100ml', tags: [], image: productImages[7], detailImages: [], status: 'active', description: '随时随地补水舒缓，小巧便携，妆前妆后均可使用。' },
  { id: 9, name: '焕肤亮颜套装', category: 'set', categoryText: '套装', price: 598, originalPrice: 798, costPrice: 185, stock: 15, sales: 42, spec: '含5件', tags: ['限时特惠'], image: productImages[8], detailImages: [], status: 'active', description: '焕肤亮颜五件套装，包含洁面、精华、面霜、面膜、防晒。' },
  { id: 10, name: '茶树精油控油面膜', category: 'mask', categoryText: '面膜', price: 98, originalPrice: 0, costPrice: 28, stock: 0, sales: 165, spec: '8片/盒', tags: [], image: productImages[9], detailImages: [], status: 'inactive', description: '茶树精油配合活性炭，深层清洁毛孔，控油抑痘。' },
  { id: 11, name: '视黄醇抗皱精华', category: 'essence', categoryText: '精华', price: 328, originalPrice: 398, costPrice: 95, stock: 22, sales: 55, spec: '30ml', tags: ['新品'], image: productImages[10], detailImages: [], status: 'inactive', description: '0.3%视黄醇搭配多肽，夜间修护抗皱，紧致肌肤轮廓。' },
  { id: 12, name: '玫瑰深层滋养霜', category: 'cream', categoryText: '乳液面霜', price: 178, originalPrice: 0, costPrice: 52, stock: 67, sales: 38, spec: '50g', tags: [], image: productImages[11], detailImages: [], status: 'inactive', description: '大马士革玫瑰精粹，深层滋养肌肤，改善干燥暗沉。' },
]

// ============ 状态 ============
const loading = ref(false)
const searchName = ref('')
const filterCategory = ref('')
const filterStatus = ref('')
const filterStock = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(mockList.length)
const filteredTotal = ref(mockList.length)
const selectedRows = ref<any[]>([])
const batchAction = ref('')
const dialogVisible = ref(false)
const stockDialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const stockSubmitting = ref(false)
const formRef = ref<FormInstance>()
const stockFormRef = ref<FormInstance>()
const editingId = ref<number | null>(null)
const stockRow = ref<any>(null)

// ============ 计算属性 ============
const productList = ref<any[]>([...mockList])

const activeCount = computed(() => productList.value.filter(i => i.status === 'active').length)
const inactiveCount = computed(() => productList.value.filter(i => i.status === 'inactive').length)
const lowStockCount = computed(() => productList.value.filter(i => i.stock > 0 && i.stock < 10).length)
const todaySales = computed(() => productList.value.reduce((s, i) => s + i.sales, 0))

const filteredList = computed(() => {
  let list = [...productList.value]

  if (searchName.value) {
    list = list.filter(item => item.name.includes(searchName.value))
  }
  if (filterCategory.value) {
    list = list.filter(item => item.category === filterCategory.value)
  }
  if (filterStatus.value) {
    list = list.filter(item => item.status === filterStatus.value)
  }
  if (filterStock.value) {
    if (filterStock.value === 'normal') list = list.filter(i => i.stock >= 10)
    else if (filterStock.value === 'low') list = list.filter(i => i.stock > 0 && i.stock < 10)
    else if (filterStock.value === 'empty') list = list.filter(i => i.stock === 0)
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

// ============ 辅助方法 ============
const getStockClass = (stock: number) => {
  if (stock === 0) return 'empty'
  if (stock < 10) return 'low'
  return 'normal'
}

const getTagType = (tag: string) => {
  const map: Record<string, string> = { '热卖': 'hot', '新品': 'new', '限时特惠': 'deal' }
  return map[tag] || ''
}

// ============ 表单 ============
const defaultForm = () => ({
  name: '',
  category: '',
  price: 0,
  originalPrice: 0,
  costPrice: 0,
  stock: 0,
  spec: '',
  tags: [] as string[],
  image: '',
  detailImages: [] as string[],
  description: '',
  status: 'active' as 'active' | 'inactive',
})

const form = reactive<ReturnType<typeof defaultForm>>(defaultForm())

const stockForm = reactive({
  type: 'add' as 'add' | 'sub',
  count: 1,
  reason: '',
  note: '',
})

const formRules: FormRules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择商品分类', trigger: 'change' }],
  price: [{ required: true, message: '请输入售价', trigger: 'blur' }],
  stock: [{ required: true, message: '请输入库存数量', trigger: 'blur' }],
  image: [{ required: true, message: '请上传封面图片', trigger: 'change' }],
  description: [{ required: true, message: '请输入商品详情', trigger: 'blur' }],
}

const stockFormRules: FormRules = {
  type: [{ required: true, message: '请选择调整类型', trigger: 'change' }],
  count: [{ required: true, message: '请输入调整数量', trigger: 'blur' }],
  reason: [{ required: true, message: '请选择变动原因', trigger: 'change' }],
}

// ============ 操作 ============
const handleFilter = () => { currentPage.value = 1 }

const resetFilter = () => {
  searchName.value = ''
  filterCategory.value = ''
  filterStatus.value = ''
  filterStock.value = ''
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
    category: row.category,
    price: row.price,
    originalPrice: row.originalPrice || 0,
    costPrice: row.costPrice || 0,
    stock: row.stock,
    spec: row.spec || '',
    tags: [...(row.tags || [])],
    image: row.image,
    detailImages: [...(row.detailImages || [])],
    description: row.description || '',
    status: row.status,
  })
  dialogVisible.value = true
}

const handleImageUpload = (file: File) => {
  form.image = URL.createObjectURL(file)
  return false
}

const handleDetailUpload = (file: File) => {
  form.detailImages.push(URL.createObjectURL(file))
  return false
}

const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    submitting.value = true
    await new Promise(r => setTimeout(r, 600))

    const categoryText = categoryTextMap[form.category] || form.category

    if (isEdit.value && editingId.value !== null) {
      const idx = productList.value.findIndex(i => i.id === editingId.value)
      if (idx !== -1) {
        productList.value[idx] = { ...productList.value[idx], ...form, categoryText }
      }
      ElMessage.success('商品信息已更新')
    } else {
      productList.value.unshift({ id: Date.now(), ...form, categoryText, sales: 0 })
      total.value = productList.value.length
      ElMessage.success('新增商品成功')
    }

    dialogVisible.value = false
  } catch {
    // 校验失败
  } finally {
    submitting.value = false
  }
}

const handleStock = (row: any) => {
  stockRow.value = row
  stockForm.type = 'add'
  stockForm.count = 1
  stockForm.reason = ''
  stockForm.note = ''
  stockDialogVisible.value = true
}

const handleStockSubmit = async () => {
  if (!stockFormRef.value) return
  try {
    await stockFormRef.value.validate()
    stockSubmitting.value = true
    await new Promise(r => setTimeout(r, 400))

    const item = productList.value.find(i => i.id === stockRow.value.id)
    if (item) {
      if (stockForm.type === 'add') item.stock += stockForm.count
      else item.stock = Math.max(0, item.stock - stockForm.count)
      stockRow.value = item
    }

    const actionText = stockForm.type === 'add' ? '增加' : '减少'
    ElMessage.success(`库存${actionText} ${stockForm.count} 件成功`)
    stockDialogVisible.value = false
  } catch {
    // 校验失败
  } finally {
    stockSubmitting.value = false
  }
}

const handleToggleStatus = async (row: any) => {
  const action = row.status === 'active' ? '下架' : '上架'
  const newStatus = row.status === 'active' ? 'inactive' : 'active'
  const item = productList.value.find(i => i.id === row.id)
  if (item) {
    item.status = newStatus
    ElMessage.success(`「${row.name}」已${action}`)
  }
}

const handleDelete = (row: any) => {
  productList.value = productList.value.filter(i => i.id !== row.id)
  total.value = productList.value.length
  ElMessage.success(`「${row.name}」已删除`)
}

const handleBatch = async () => {
  if (!batchAction.value) { ElMessage.warning('请先选择批量操作'); return }
  if (!selectedRows.value.length) { ElMessage.warning('请先选择要操作的商品'); return }

  const actionMap: Record<string, string> = { online: '上架', offline: '下架', delete: '删除' }

  await ElMessageBox.confirm(
    `确定要${actionMap[batchAction.value]}选中的 ${selectedRows.value.length} 件商品吗？`,
    '批量操作',
    { type: 'warning' }
  )

  if (batchAction.value === 'delete') {
    const ids = new Set(selectedRows.value.map(r => r.id))
    productList.value = productList.value.filter(i => !ids.has(i.id))
    total.value = productList.value.length
  } else {
    const newStatus = batchAction.value === 'online' ? 'active' : 'inactive'
    selectedRows.value.forEach(row => {
      const item = productList.value.find(i => i.id === row.id)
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
.products-page {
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

.warn-text {
  color: #f56c6c;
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

.stat-card.active { background: linear-gradient(135deg, #67C23A, #8ed876); }
.stat-card.inactive { background: linear-gradient(135deg, #909399, #b1b4bb); }
.stat-card.low { background: linear-gradient(135deg, #f56c6c, #f78989); }
.stat-card.sales { background: linear-gradient(135deg, #409EFF, #79bbff); }

.stat-info { flex: 1; }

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

.filter-spacer { flex: 1; }

/* ============ 表格卡片 ============ */
.table-card {
  background: #fff;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.batch-bar {
  padding: 10px 20px;
  background: #fff5f6;
  border-bottom: 1px solid #f0e6e8;
}

.batch-tip {
  font-size: 13px;
  color: #909399;
}

.batch-tip strong { color: #ff6b81; }

.table-empty { padding: 60px 0; }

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

:deep(.el-table tr) { border: none !important; }
:deep(.el-table .odd-row > td) { background: #fff !important; }
:deep(.el-table .even-row > td) { background: #fafafa !important; }
:deep(.el-table tr:hover > td) { background: #fdf6f7 !important; }
:deep(.el-table .cell) { padding: 0 12px; }

/* ============ 商品单元格 ============ */
.product-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.product-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-meta {
  font-size: 12px;
  color: #909399;
}

.product-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  margin-top: 2px;
}

.item-tag {
  display: inline-block;
  padding: 1px 7px;
  font-size: 11px;
  border-radius: 4px;
}

.item-tag.hot { background: #fdf6ec; color: #E6A23C; }
.item-tag.new { background: #ecf5ff; color: #409eff; }
.item-tag.deal { background: #f0f9eb; color: #67c23a; }

/* ============ 价格 ============ */
.price-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.price-main {
  color: #ff6b81;
  font-size: 16px;
  font-weight: 700;
  font-family: 'DIN Alternate', Arial, sans-serif;
}

.price-original {
  color: #c0c4cc;
  font-size: 12px;
  text-decoration: line-through;
}

/* ============ 库存 ============ */
.stock-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stock-num {
  font-size: 16px;
  font-weight: 700;
  font-family: 'DIN Alternate', Arial, sans-serif;
}

.stock-num.normal { color: #67c23a; }
.stock-num.low { color: #E6A23C; }
.stock-num.empty { color: #f56c6c; }

.stock-tip {
  font-size: 11px;
  font-weight: 500;
}

.stock-tip.low { color: #E6A23C; }
.stock-tip.empty { color: #f56c6c; }

/* ============ 销量 ============ */
.sales-val {
  color: #606266;
  font-size: 13px;
  font-weight: 500;
}

/* ============ 状态标签 ============ */
.status-pill {
  display: inline-block;
  padding: 3px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.status-pill.active { background: #e1f3d8; color: #67c23a; }
.status-pill.inactive { background: #f4f4f5; color: #909399; }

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

.page-info { font-size: 13px; color: #909399; }

/* ============ 弹窗 ============ */
.product-form { padding-right: 4px; }

:deep(.el-dialog__body) { padding: 24px 24px 8px; }
:deep(.el-dialog__footer) { padding: 8px 24px 20px; border-top: 1px solid #f0f0f0; }

/* 图片上传 */
.image-upload-area {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.image-preview {
  position: relative;
  width: 140px;
  height: 140px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #f0f0f0;
}

.preview-img { width: 100%; height: 100%; }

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

.image-preview:hover .image-mask { opacity: 1; }

.upload-trigger {
  width: 140px;
  height: 140px;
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

/* 详情图片 */
.detail-images {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.detail-img-item {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #f0f0f0;
}

.detail-img { width: 100%; height: 100%; }

.detail-img-mask {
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
  font-size: 18px;
}

.detail-img-item:hover .detail-img-mask { opacity: 1; }

.detail-upload-trigger {
  width: 100px;
  height: 100px;
}

/* ============ 库存管理弹窗 ============ */
.stock-dialog {
  padding: 4px 0;
}

.stock-product-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
}

.stock-thumb {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  flex-shrink: 0;
}

.stock-product-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sp-name {
  font-size: 15px;
  font-weight: 700;
  color: #303133;
}

.sp-meta {
  font-size: 13px;
  color: #909399;
}

.current-stock {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 4px 16px;
}

.cs-label {
  font-size: 14px;
  color: #606266;
}

.cs-value {
  font-size: 28px;
  font-weight: 700;
  font-family: 'DIN Alternate', Arial, sans-serif;
}

.cs-value.normal { color: #67c23a; }
.cs-value.low { color: #E6A23C; }
.cs-value.empty { color: #f56c6c; }

/* ============ 响应式 ============ */
@media (max-width: 1024px) {
  .products-page { padding: 16px; }
  .stat-row .el-col { margin-bottom: 12px; }
  .filter-bar { flex-wrap: wrap; }
}
</style>
