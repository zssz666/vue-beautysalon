<template>
  <div class="product-orders-page">

    <!-- ========== 页面标题 ========== -->
    <div class="page-header">
      <div>
        <h2 class="page-title">商品订单</h2>
        <span class="page-sub">共 {{ totalCount }} 笔订单</span>
      </div>
    </div>

    <!-- ========== 统计卡片 ========== -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card pending-delivery">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ pendingDeliveryCount }}</div>
            <div class="stat-label">待发货</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card pending-receive">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><Van /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ pendingReceiveCount }}</div>
            <div class="stat-label">待收货</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card completed">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ completedCount }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <div class="stat-card refund">
          <div class="stat-icon-wrap">
            <el-icon :size="22" color="white"><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ refundCount }}</div>
            <div class="stat-label">退款/售后</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- ========== 筛选栏 ========== -->
    <div class="filter-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="订单号 / 顾客姓名 / 手机号"
        clearable
        prefix-icon="Search"
        style="width: 200px"
        @input="handleFilter"
      />
      <el-select
        v-model="filterStatus"
        placeholder="订单状态"
        clearable
        style="width: 130px"
        @change="handleFilter"
      >
        <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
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
      <el-input
        v-model="filterProduct"
        placeholder="商品名称"
        clearable
        prefix-icon="Search"
        style="width: 160px"
        @input="handleFilter"
      />
      <div class="filter-spacer" />
      <el-button @click="resetFilter">重置</el-button>
      <el-button type="primary" @click="handleFilter">查询</el-button>
    </div>

    <!-- ========== 数据表格 ========== -->
    <div class="table-card" v-loading="loading">
      <el-empty
        v-if="displayList.length === 0 && !loading"
        description="暂无订单数据"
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
        <!-- 订单号 -->
        <el-table-column prop="orderNo" label="订单号" width="170" align="center">
          <template #default="{ row }">
            <el-link type="primary" underline="never" class="order-link" @click="handleDetail(row)">
              {{ row.orderNo }}
            </el-link>
            <div class="order-time">{{ row.createTime }}</div>
          </template>
        </el-table-column>

        <!-- 商品信息 -->
        <el-table-column label="商品信息" min-width="260">
          <template #default="{ row }">
            <div class="product-cell">
              <el-image :src="row.productImage" class="product-img" fit="cover" />
              <div class="product-info">
                <div class="product-name">{{ row.productName }}</div>
                <div class="product-spec">{{ row.spec }}</div>
                <div class="product-price">
                  <span class="price">¥{{ row.price }}</span>
                  <span class="quantity">× {{ row.quantity }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 顾客信息 -->
        <el-table-column label="顾客" width="140" align="center">
          <template #default="{ row }">
            <div class="customer-cell">
              <div class="customer-name">{{ row.customerName }}</div>
              <div class="customer-phone">{{ row.customerPhone }}</div>
            </div>
          </template>
        </el-table-column>

        <!-- 收货地址 -->
        <el-table-column label="收货地址" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="address-text">
              {{ row.province }}{{ row.city }}{{ row.district }}{{ row.detail }}
            </span>
          </template>
        </el-table-column>

        <!-- 实付金额 -->
        <el-table-column label="实付金额" width="120" align="center">
          <template #default="{ row }">
            <div class="amount-cell">
              <div class="total-amount">¥{{ row.totalAmount }}</div>
              <div v-if="row.freight > 0" class="freight">含运费¥{{ row.freight }}</div>
            </div>
          </template>
        </el-table-column>

        <!-- 状态 -->
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="light" round size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <!-- 操作 -->
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-btns">
              <el-button
                v-if="row.status === 'paid'"
                type="primary"
                size="small"
                link
                @click="handleShip(row)"
              >发货</el-button>
              <el-button
                v-if="row.status === 'shipped'"
                size="small"
                link
                @click="handleViewLogistics(row)"
              >查看物流</el-button>
              <el-button
                v-if="['paid', 'shipped'].includes(row.status)"
                type="danger"
                size="small"
                link
                @click="handleRefund(row)"
              >退款</el-button>
              <el-button size="small" link @click="handleDetail(row)">详情</el-button>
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

    <!-- ========== 发货弹窗 ========== -->
    <el-dialog
      v-model="shipDialogVisible"
      title="发货"
      width="520px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <div class="ship-info" v-if="currentOrder">
        <div class="ship-order-no">订单号：{{ currentOrder.orderNo }}</div>
        <div class="ship-product">
          <el-image :src="currentOrder.productImage" class="ship-product-img" fit="cover" />
          <div class="ship-product-info">
            <div class="ship-product-name">{{ currentOrder.productName }}</div>
            <div class="ship-product-spec">{{ currentOrder.spec }}</div>
          </div>
        </div>
      </div>

      <el-divider />

      <el-form ref="shipFormRef" :model="shipForm" :rules="shipFormRules" label-width="90px">
        <el-form-item label="物流公司" prop="expressCompany">
          <el-select v-model="shipForm.expressCompany" placeholder="请选择物流公司" style="width: 100%;">
            <el-option label="顺丰速运" value="顺丰速运" />
            <el-option label="中通快递" value="中通快递" />
            <el-option label="圆通速递" value="圆通速递" />
            <el-option label="韵达快递" value="韵达快递" />
            <el-option label="申通快递" value="申通快递" />
            <el-option label="京东物流" value="京东物流" />
            <el-option label="EMS" value="EMS" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="运单号" prop="trackingNo">
          <el-input
            v-model="shipForm.trackingNo"
            placeholder="请输入运单号"
            maxlength="30"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="shipForm.remark"
            type="textarea"
            :rows="2"
            placeholder="可选：备注信息"
            maxlength="100"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="shipDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="shipLoading" @click="handleShipSubmit">确认发货</el-button>
      </template>
    </el-dialog>

    <!-- ========== 物流信息弹窗 ========== -->
    <el-dialog
      v-model="logisticsDialogVisible"
      title="物流信息"
      width="560px"
      :close-on-click-modal="false"
    >
      <div class="logistics-info" v-if="currentOrder">
        <div class="logistics-header">
          <div class="logistics-status">
            <el-tag v-if="currentOrder.logisticsStatus === 'transit'" type="warning" effect="light" round>
              运输中
            </el-tag>
            <el-tag v-else-if="currentOrder.logisticsStatus === 'delivered'" type="success" effect="light" round>
              已签收
            </el-tag>
            <el-tag v-else type="info" effect="light" round>
              {{ currentOrder.logisticsStatus }}
            </el-tag>
          </div>
          <div class="logistics-detail">
            <div class="logistics-company">{{ currentOrder.expressCompany }}</div>
            <div class="logistics-no">运单号：{{ currentOrder.trackingNo }}</div>
          </div>
        </div>

        <el-divider />

        <div class="logistics-timeline">
          <el-timeline>
            <el-timeline-item
              v-for="(item, index) in currentOrder.logisticsList"
              :key="index"
              :type="index === 0 ? 'primary' : 'info'"
              :hollow="index !== 0"
              :timestamp="item.time"
              placement="top"
            >
              <div class="logistics-item">
                <div class="logistics-content">{{ item.content }}</div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>

      <template #footer>
        <el-button @click="logisticsDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- ========== 订单详情抽屉 ========== -->
    <el-drawer
      v-model="detailVisible"
      title="订单详情"
      direction="rtl"
      size="520px"
    >
      <div class="detail-content" v-if="currentOrder">
        <!-- 订单状态 -->
        <div class="detail-status-bar">
          <el-tag :type="getStatusType(currentOrder.status)" effect="dark" round size="large">
            {{ getStatusText(currentOrder.status) }}
          </el-tag>
          <div class="detail-order-no">{{ currentOrder.orderNo }}</div>
        </div>

        <!-- 订单进度 -->
        <div class="detail-section">
          <div class="section-title">订单进度</div>
          <el-timeline class="order-timeline">
            <el-timeline-item
              v-for="(step, idx) in currentOrder.progress"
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

        <!-- 商品信息 -->
        <div class="detail-section">
          <div class="section-title">商品信息</div>
          <div class="product-detail">
            <el-image :src="currentOrder.productImage" class="detail-product-img" fit="cover" />
            <div class="detail-product-info">
              <div class="detail-product-name">{{ currentOrder.productName }}</div>
              <div class="detail-product-spec">{{ currentOrder.spec }}</div>
              <div class="detail-product-price">
                <span>¥{{ currentOrder.price }}</span>
                <span class="qty">× {{ currentOrder.quantity }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 收货信息 -->
        <div class="detail-section">
          <div class="section-title">收货信息</div>
          <div class="info-list">
            <div class="info-row">
              <span class="info-label">收货人</span>
              <span class="info-value">{{ currentOrder.customerName }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">联系电话</span>
              <span class="info-value">{{ currentOrder.customerPhone }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">收货地址</span>
              <span class="info-value address">
                {{ currentOrder.province }}{{ currentOrder.city }}{{ currentOrder.district }}{{ currentOrder.detail }}
              </span>
            </div>
          </div>
        </div>

        <!-- 金额信息 -->
        <div class="detail-section">
          <div class="section-title">金额信息</div>
          <div class="info-list">
            <div class="info-row">
              <span class="info-label">商品金额</span>
              <span class="info-value">¥{{ (currentOrder.price * currentOrder.quantity).toFixed(2) }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">运费</span>
              <span class="info-value">¥{{ currentOrder.freight }}</span>
            </div>
            <div class="info-row total">
              <span class="info-label">实付金额</span>
              <span class="info-value highlight">¥{{ currentOrder.totalAmount }}</span>
            </div>
          </div>
        </div>

        <!-- 物流信息 -->
        <div class="detail-section" v-if="currentOrder.trackingNo">
          <div class="section-title">物流信息</div>
          <div class="info-list">
            <div class="info-row">
              <span class="info-label">物流公司</span>
              <span class="info-value">{{ currentOrder.expressCompany }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">运单号</span>
              <span class="info-value tracking-no">{{ currentOrder.trackingNo }}</span>
            </div>
          </div>
        </div>

        <!-- 订单信息 -->
        <div class="detail-section">
          <div class="section-title">订单信息</div>
          <div class="info-list">
            <div class="info-row">
              <span class="info-label">下单时间</span>
              <span class="info-value">{{ currentOrder.createTime }}</span>
            </div>
            <div class="info-row" v-if="currentOrder.payTime">
              <span class="info-label">付款时间</span>
              <span class="info-value">{{ currentOrder.payTime }}</span>
            </div>
            <div class="info-row" v-if="currentOrder.shipTime">
              <span class="info-label">发货时间</span>
              <span class="info-value">{{ currentOrder.shipTime }}</span>
            </div>
          </div>
        </div>

        <!-- 备注 -->
        <div class="detail-section" v-if="currentOrder.buyerRemark">
          <div class="section-title">买家备注</div>
          <div class="buyer-remark">{{ currentOrder.buyerRemark }}</div>
        </div>
      </div>

      <template #footer>
        <div class="drawer-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
          <template v-if="currentOrder">
            <el-button
              v-if="currentOrder.status === 'paid'"
              type="primary"
              @click="handleShip(currentOrder); detailVisible = false"
            >去发货</el-button>
            <el-button
              v-if="currentOrder.status === 'shipped'"
              @click="handleViewLogistics(currentOrder); detailVisible = false"
            >查看物流</el-button>
            <el-button
              v-if="['paid', 'shipped'].includes(currentOrder.status)"
              type="danger"
              @click="handleRefund(currentOrder); detailVisible = false"
            >退款</el-button>
          </template>
        </div>
      </template>
    </el-drawer>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { Plus, Search, Clock, Van, CircleCheck, Warning } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

// ============ 常量 ============
const statusOptions = [
  { label: '待付款', value: 'unpaid' },
  { label: '待发货', value: 'paid' },
  { label: '待收货', value: 'shipped' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
  { label: '退款中', value: 'refunding' },
  { label: '已退款', value: 'refunded' },
]

const statusTextMap: Record<string, string> = {
  unpaid: '待付款',
  paid: '待发货',
  shipped: '待收货',
  completed: '已完成',
  cancelled: '已取消',
  refunding: '退款中',
  refunded: '已退款',
}

const statusTypeMap: Record<string, string> = {
  unpaid: 'warning',
  paid: 'danger',
  shipped: 'primary',
  completed: 'success',
  cancelled: 'info',
  refunding: 'warning',
  refunded: 'info',
}

const getStatusText = (status: string) => statusTextMap[status] || status
const getStatusType = (status: string) => statusTypeMap[status] || 'info'

// ============ Mock 数据 ============
const makeProgress = (status: string) => {
  const steps = [
    { label: '提交订单', time: '2026-03-20 10:30', done: true, type: 'primary' },
    { label: '完成付款', time: status !== 'unpaid' && status !== 'cancelled' ? '2026-03-20 10:45' : '', done: !['unpaid', 'cancelled'].includes(status), type: 'success' },
    { label: '商家发货', time: ['shipped', 'completed'].includes(status) ? '2026-03-21 14:00' : '', done: ['shipped', 'completed'].includes(status), type: 'primary' },
    { label: '确认收货', time: status === 'completed' ? '2026-03-23 18:30' : '', done: status === 'completed', type: 'info' },
  ]
  return steps
}

const makeLogisticsList = [
  { time: '2026-03-21 14:30:00', content: '[深圳市] 快件已由【深圳南山站】发往【广州中转部】' },
  { time: '2026-03-21 12:15:00', content: '[深圳市] 【深圳南山站】已收取快件，揽收员：张师傅' },
  { time: '2026-03-21 11:30:00', content: '卖家正在通知顺丰速运取件' },
]

const products = [
  { name: '玻尿酸保湿面膜（10片装）', spec: '10片/盒', price: 129, image: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=200&h=200&fit=crop' },
  { name: '氨基酸洁面乳', spec: '150ml/支', price: 89, image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&h=200&fit=crop' },
  { name: '胶原蛋白眼霜', spec: '15g/支', price: 268, image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=200&h=200&fit=crop' },
  { name: '防晒隔离霜 SPF50+', spec: '50ml/瓶', price: 158, image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=200&h=200&fit=crop' },
  { name: '玫瑰精华爽肤水', spec: '120ml/瓶', price: 198, image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=200&h=200&fit=crop' },
]

const mockList = [
  { id: 1, orderNo: 'PRD20260320001', productId: 1, productName: products[0].name, spec: products[0].spec, price: products[0].price, quantity: 2, productImage: products[0].image, customerName: '张女士', customerPhone: '13812340001', province: '广东省', city: '深圳市', district: '南山区', detail: '科技园南路XX号', totalAmount: 278, freight: 10, status: 'paid', buyerRemark: '请发顺丰', createTime: '2026-03-20 10:30', payTime: '2026-03-20 10:45', progress: makeProgress('paid') },
  { id: 2, orderNo: 'PRD20260319002', productId: 2, productName: products[1].name, spec: products[1].spec, price: products[1].price, quantity: 1, productImage: products[1].image, customerName: '李女士', customerPhone: '13812340002', province: '广东省', city: '广州市', district: '天河区', detail: '体育西路XX号', totalAmount: 99, freight: 10, status: 'shipped', expressCompany: '顺丰速运', trackingNo: 'SF1234567890', logisticsStatus: 'transit', logisticsList: makeLogisticsList, createTime: '2026-03-19 14:20', payTime: '2026-03-19 14:35', shipTime: '2026-03-20 10:00', progress: makeProgress('shipped') },
  { id: 3, orderNo: 'PRD20260318003', productId: 3, productName: products[2].name, spec: products[2].spec, price: products[2].price, quantity: 1, productImage: products[2].image, customerName: '王女士', customerPhone: '13812340003', province: '北京市', city: '北京市', district: '朝阳区', detail: '建国路XX号', totalAmount: 278, freight: 10, status: 'completed', expressCompany: '中通快递', trackingNo: 'ZTO9876543210', logisticsStatus: 'delivered', logisticsList: makeLogisticsList, createTime: '2026-03-18 09:15', payTime: '2026-03-18 09:30', shipTime: '2026-03-18 16:00', progress: makeProgress('completed') },
  { id: 4, orderNo: 'PRD20260321004', productId: 4, productName: products[3].name, spec: products[3].spec, price: products[3].price, quantity: 3, productImage: products[3].image, customerName: '赵女士', customerPhone: '13812340004', province: '上海市', city: '上海市', district: '浦东新区', detail: '世纪大道XX号', totalAmount: 494, freight: 10, status: 'unpaid', buyerRemark: '', createTime: '2026-03-21 11:00', progress: makeProgress('unpaid') },
  { id: 5, orderNo: 'PRD20260317005', productId: 5, productName: products[4].name, spec: products[4].spec, price: products[4].price, quantity: 2, productImage: products[4].image, customerName: '陈女士', customerPhone: '13812340005', province: '浙江省', city: '杭州市', district: '西湖区', detail: '文三路XX号', totalAmount: 416, freight: 10, status: 'refunding', buyerRemark: '不想要了', createTime: '2026-03-17 16:45', payTime: '2026-03-17 17:00', progress: makeProgress('refunding') },
  { id: 6, orderNo: 'PRD20260316006', productId: 1, productName: products[0].name, spec: products[0].spec, price: products[0].price, quantity: 1, productImage: products[0].image, customerName: '刘女士', customerPhone: '13812340006', province: '江苏省', city: '南京市', district: '鼓楼区', detail: '中山北路XX号', totalAmount: 139, freight: 0, status: 'completed', expressCompany: '京东物流', trackingNo: 'JD0012345678', logisticsStatus: 'delivered', createTime: '2026-03-16 20:00', payTime: '2026-03-16 20:15', shipTime: '2026-03-17 09:00', progress: makeProgress('completed') },
  { id: 7, orderNo: 'PRD20260322007', productId: 2, productName: products[1].name, spec: products[1].spec, price: products[1].price, quantity: 1, productImage: products[1].image, customerName: '周女士', customerPhone: '13812340007', province: '广东省', city: '深圳市', district: '福田区', detail: '福华路XX号', totalAmount: 99, freight: 10, status: 'paid', buyerRemark: '', createTime: '2026-03-22 08:30', payTime: '2026-03-22 08:45', progress: makeProgress('paid') },
  { id: 8, orderNo: 'PRD20260315008', productId: 3, productName: products[2].name, spec: products[2].spec, price: products[2].price, quantity: 1, productImage: products[2].image, customerName: '吴女士', customerPhone: '13812340008', province: '四川省', city: '成都市', district: '锦江区', detail: '春熙路XX号', totalAmount: 268, freight: 10, status: 'cancelled', buyerRemark: '', createTime: '2026-03-15 12:00', progress: makeProgress('cancelled') },
  { id: 9, orderNo: 'PRD20260314009', productId: 4, productName: products[3].name, spec: products[3].spec, price: products[3].price, quantity: 2, productImage: products[3].image, customerName: '郑女士', customerPhone: '13812340009', province: '湖北省', city: '武汉市', district: '江汉区', detail: '解放大道XX号', totalAmount: 336, freight: 10, status: 'shipped', expressCompany: '圆通速递', trackingNo: 'YT5566778899', logisticsStatus: 'transit', logisticsList: makeLogisticsList, createTime: '2026-03-14 15:20', payTime: '2026-03-14 15:35', shipTime: '2026-03-15 10:00', progress: makeProgress('shipped') },
  { id: 10, orderNo: 'PRD20260310010', productId: 5, productName: products[4].name, spec: products[4].spec, price: products[4].price, quantity: 1, productImage: products[4].image, customerName: '孙女士', customerPhone: '13812340010', province: '福建省', city: '厦门市', district: '思明区', detail: '鹭江道XX号', totalAmount: 208, freight: 0, status: 'refunded', buyerRemark: '商品有破损', createTime: '2026-03-10 18:00', payTime: '2026-03-10 18:15', progress: makeProgress('refunded') },
]

// ============ 状态 ============
const loading = ref(false)
const searchKeyword = ref('')
const filterStatus = ref('')
const filterDate = ref<string[]>([])
const filterProduct = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const filteredTotal = ref(mockList.length)
const orderList = ref<any[]>([...mockList])

// 发货弹窗
const shipDialogVisible = ref(false)
const shipLoading = ref(false)
const shipFormRef = ref<FormInstance>()
const shipForm = reactive({
  expressCompany: '',
  trackingNo: '',
  remark: '',
})

// 物流弹窗
const logisticsDialogVisible = ref(false)

// 详情抽屉
const detailVisible = ref(false)
const currentOrder = ref<any>(null)

// ============ 计算属性 ============
const totalCount = computed(() => orderList.value.length)

const pendingDeliveryCount = computed(() =>
  orderList.value.filter(i => i.status === 'paid').length
)

const pendingReceiveCount = computed(() =>
  orderList.value.filter(i => i.status === 'shipped').length
)

const completedCount = computed(() =>
  orderList.value.filter(i => i.status === 'completed').length
)

const refundCount = computed(() =>
  orderList.value.filter(i => ['refunding', 'refunded'].includes(i.status)).length
)

const filteredList = computed(() => {
  let list = [...orderList.value]

  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.orderNo.toLowerCase().includes(kw) ||
      item.customerName.toLowerCase().includes(kw) ||
      item.customerPhone.includes(kw)
    )
  }
  if (filterStatus.value) {
    list = list.filter(item => item.status === filterStatus.value)
  }
  if (filterDate.value?.length === 2) {
    const [s, e] = filterDate.value
    list = list.filter(item => item.createTime >= s && item.createTime <= e)
  }
  if (filterProduct.value) {
    const kw = filterProduct.value.toLowerCase()
    list = list.filter(item => item.productName.toLowerCase().includes(kw))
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

// ============ 表单规则 ============
const shipFormRules: FormRules = {
  expressCompany: [{ required: true, message: '请选择物流公司', trigger: 'change' }],
  trackingNo: [{ required: true, message: '请输入运单号', trigger: 'blur' }],
}

// ============ 操作 ============
const handleFilter = () => {
  currentPage.value = 1
}

const resetFilter = () => {
  searchKeyword.value = ''
  filterStatus.value = ''
  filterDate.value = []
  filterProduct.value = ''
  currentPage.value = 1
}

const handleDetail = (row: any) => {
  currentOrder.value = row
  detailVisible.value = true
}

const handleShip = (row: any) => {
  currentOrder.value = row
  Object.assign(shipForm, {
    expressCompany: '',
    trackingNo: '',
    remark: '',
  })
  shipDialogVisible.value = true
}

const handleShipSubmit = async () => {
  if (!shipFormRef.value) return
  try {
    await shipFormRef.value.validate()
    shipLoading.value = true
    await new Promise(r => setTimeout(r, 600))

    const item = orderList.value.find(i => i.id === currentOrder.value?.id)
    if (item) {
      item.status = 'shipped'
      item.expressCompany = shipForm.expressCompany
      item.trackingNo = shipForm.trackingNo
      item.shipTime = new Date().toLocaleString('zh-CN', {
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit',
      }).replace(/\//g, '-')
      item.logisticsStatus = 'transit'
      item.logisticsList = [
        { time: `${item.shipTime}:00`, content: `[${item.province}] 【${item.city}】已发出，揽收员：系统` },
        { time: `${item.shipTime}:30`, content: `${item.expressCompany} 已取件` },
      ]
      item.progress = makeProgress('shipped')
    }

    ElMessage.success('发货成功')
    shipDialogVisible.value = false
  } catch {
    // 校验失败
  } finally {
    shipLoading.value = false
  }
}

const handleViewLogistics = (row: any) => {
  currentOrder.value = row
  logisticsDialogVisible.value = true
}

const handleRefund = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定退款订单「${row.orderNo}」吗？退款金额：¥${row.totalAmount}`,
      '退款确认',
      {
        confirmButtonText: '确认退款',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    const item = orderList.value.find(i => i.id === row.id)
    if (item) {
      item.status = 'refunded'
      item.progress = makeProgress('refunded')
    }

    ElMessage.success('退款成功')
  } catch {
    // 用户取消
  }
}
</script>

<style scoped>
/* ============ 页面整体 ============ */
.product-orders-page {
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

.stat-card.pending-delivery { background: linear-gradient(135deg, #f56c6c, #f78989); }
.stat-card.pending-receive { background: linear-gradient(135deg, #409EFF, #79bbff); }
.stat-card.completed { background: linear-gradient(135deg, #67C23A, #8ed876); }
.stat-card.refund { background: linear-gradient(135deg, #E6A23C, #f0b15a); }

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 26px;
  font-weight: 700;
  color: #fff;
  line-height: 1.1;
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

.order-time {
  color: #909399;
  font-size: 12px;
  margin-top: 2px;
}

.product-cell {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.product-img {
  width: 60px;
  height: 60px;
  border-radius: 4px;
  flex-shrink: 0;
  border: 1px solid #f0f0f0;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.product-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.product-spec {
  font-size: 12px;
  color: #909399;
}

.product-price {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}

.product-price .price {
  font-size: 14px;
  color: #ff6b81;
  font-weight: 700;
}

.product-price .quantity {
  font-size: 12px;
  color: #909399;
}

.customer-cell {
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

.address-text {
  font-size: 13px;
  color: #606266;
}

.amount-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.total-amount {
  font-size: 16px;
  font-weight: 700;
  color: #ff6b81;
}

.freight {
  font-size: 12px;
  color: #909399;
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

/* ============ 发货弹窗 ============ */
.ship-info {
  background: #fafafa;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 8px;
}

.ship-order-no {
  font-size: 13px;
  color: #909399;
  margin-bottom: 12px;
  font-family: 'DIN Alternate', monospace;
}

.ship-product {
  display: flex;
  gap: 10px;
  align-items: center;
}

.ship-product-img {
  width: 48px;
  height: 48px;
  border-radius: 4px;
  border: 1px solid #f0f0f0;
}

.ship-product-info {
  flex: 1;
}

.ship-product-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.ship-product-spec {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

/* ============ 物流弹窗 ============ */
.logistics-info {
  padding: 0;
}

.logistics-header {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 16px;
}

.logistics-detail {
  flex: 1;
}

.logistics-company {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.logistics-no {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

.logistics-timeline {
  max-height: 360px;
  overflow-y: auto;
}

.logistics-item {
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
}

/* ============ 详情抽屉 ============ */
.detail-content {
  padding: 0;
}

.detail-status-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.detail-order-no {
  font-size: 14px;
  color: #909399;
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

.product-detail {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.detail-product-img {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  flex-shrink: 0;
  border: 1px solid #f0f0f0;
}

.detail-product-info {
  flex: 1;
}

.detail-product-name {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.detail-product-spec {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.detail-product-price {
  font-size: 15px;
  color: #ff6b81;
  font-weight: 700;
  margin-top: 6px;
}

.detail-product-price .qty {
  font-size: 13px;
  color: #909399;
  font-weight: 400;
  margin-left: 8px;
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

.info-row.total {
  padding-top: 10px;
  border-top: 1px dashed #f0f0f0;
  margin-top: 4px;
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
  font-size: 18px;
  color: #ff6b81;
  font-weight: 700;
}

.info-value.address {
  line-height: 1.5;
}

.info-value.tracking-no {
  font-family: 'DIN Alternate', monospace;
}

.order-timeline {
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

.buyer-remark {
  font-size: 13px;
  color: #909399;
  background: #fafafa;
  padding: 10px 12px;
  border-radius: 6px;
  line-height: 1.5;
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
  .product-orders-page {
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
