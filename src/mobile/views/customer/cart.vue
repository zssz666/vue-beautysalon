<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@mobile/store/cart'
import { showToast, showConfirmDialog } from 'vant'
import XhNavBar from '@mobile/components/XhNavBar.vue'

const router = useRouter()
const cartStore = useCartStore()

// 管理模式（显示删除按钮）
const isManageMode = ref(false)

// 初始化：从 localStorage 恢复
onMounted(() => {
  cartStore.initFromStorage()
})

// 跳转商城
const goToShop = () => {
  router.push('/customer/shop')
}

// 切换管理模式
const toggleManageMode = () => {
  isManageMode.value = !isManageMode.value
}

// 跳转结算页
const goToCheckout = () => {
  if (cartStore.selectedCount === 0) {
    showToast('请先选择商品')
    return
  }
  router.push('/customer/checkout')
}

// 删除单个商品
const removeItem = async (id: string) => {
  try {
    await showConfirmDialog({
      title: '确认删除',
      message: '确定删除该商品吗？',
      confirmButtonColor: '#ff6b81',
    })
    cartStore.removeFromCart(id)
    showToast('已删除')
  } catch {
    // 用户取消
  }
}

// 数量变化（wrapper 避免模板内联类型标注）
const handleCountChange = (id: string, val: any) => {
  cartStore.updateCount(id, Number(val))
}

// 删除选中商品（管理模式下）
const removeSelected = async () => {
  const selectedItems = cartStore.cartList.filter((item) => item.selected)
  if (selectedItems.length === 0) {
    showToast('请先选择商品')
    return
  }
  try {
    await showConfirmDialog({
      title: '确认删除',
      message: `确定删除选中的 ${selectedItems.length} 件商品吗？`,
      confirmButtonColor: '#ff6b81',
    })
    selectedItems.forEach((item) => {
      cartStore.removeFromCart(item.id)
    })
    showToast('已删除')
  } catch {
    // 用户取消
  }
}
</script>

<template>
  <div class="cart-page">
    <!-- 顶部导航 -->
    <XhNavBar title="购物车" :show-back="false">
      <template #right>
        <span class="manage-btn" @click="toggleManageMode">
          {{ isManageMode ? '完成' : '管理' }}
        </span>
      </template>
    </XhNavBar>

    <!-- 空购物车 -->
    <div v-if="cartStore.cartList.length === 0" class="empty-cart">
      <van-empty description="购物车是空的" image="search">
        <template #default>
          <van-button round type="primary" size="small" @click="goToShop">
            去逛逛
          </van-button>
        </template>
      </van-empty>
    </div>

    <!-- 购物车列表 -->
    <div v-else class="cart-content">
      <div
        v-for="item in cartStore.cartList"
        :key="item.id"
        class="cart-item"
      >
        <!-- 左侧选择框 -->
        <div class="item-left">
          <van-checkbox
            :model-value="item.selected"
            shape="round"
            @click.stop="cartStore.toggleSelect(item.id)"
          />
          <img :src="item.image" :alt="item.name" class="item-image" />
        </div>

          <!-- 中间商品信息 -->
          <div class="item-info">
            <div class="item-name">{{ item.name }}</div>
            <div class="item-spec">{{ item.spec }}</div>
            <div class="item-bottom">
              <div class="item-price">¥{{ item.price }}</div>
            </div>
          </div>

          <!-- 右侧数量控制 -->
          <div class="item-right">
            <van-stepper
              :model-value="item.count"
              min="1"
              :max="item.stock"
              integer
              @change="(val) => handleCountChange(item.id, val)"
            />
            <!-- 管理模式下的删除按钮 -->
            <div v-if="isManageMode" class="delete-btn" @click="removeItem(item.id)">
              <van-icon name="delete-o" size="18" color="#ff6b81" />
            </div>
          </div>
        </div>
    </div>

    <!-- 底部占位 -->
    <div class="bottom-placeholder"></div>

    <!-- 底部结算栏 -->
    <div v-if="cartStore.cartList.length > 0" class="bottom-bar">
      <!-- 左侧：全选 + 合计 -->
      <div class="bottom-left">
        <van-checkbox
          :model-value="cartStore.isAllSelected"
          @click="cartStore.toggleSelectAll()"
        >
          全选
        </van-checkbox>
        <div class="total-info">
          <span class="total-label">合计：</span>
          <span class="total-price">¥{{ cartStore.totalPrice.toFixed(2) }}</span>
        </div>
      </div>

      <!-- 右侧：结算按钮 -->
      <div class="bottom-right">
        <van-button
          v-if="!isManageMode"
          class="checkout-btn"
          round
          type="primary"
          :gradient-color="['#ff6b81', '#ff8a9b']"
          :disabled="cartStore.selectedCount === 0"
          @click="goToCheckout"
        >
          去结算({{ cartStore.selectedCount }})
        </van-button>
        <van-button
          v-else
          class="delete-all-btn"
          round
          @click="removeSelected"
          :disabled="cartStore.selectedCount === 0"
        >
          删除({{ cartStore.selectedCount }})
        </van-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cart-page {
  min-height: 100vh;
  background: var(--xh-bg);
  overflow-x: hidden;
  box-sizing: border-box;
  width: 100%;
}

/* 管理按钮 */
.manage-btn {
  font-size: 14px;
  color: var(--xh-primary);
  padding: 4px 8px;
  cursor: pointer;
}

/* 空购物车 */
.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 80px;
}

/* 购物车内容 */
.cart-content {
  padding: 12px;
}

/* 商品卡片 */
.cart-item {
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
}

/* 左侧：勾选框 + 图片 */
.item-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.item-image {
  width: 90px;
  height: 90px;
  border-radius: 8px;
  object-fit: cover;
  background: #f9f9f9;
}

/* 商品信息 */
.item-info {
  flex: 1;
  padding: 0 10px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.item-name {
  font-size: 14px;
  color: #333;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-all;
}

.item-spec {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
  padding: 2px 6px;
  background: #f5f5f5;
  border-radius: 4px;
  display: inline-block;
  align-self: flex-start;
}

.item-bottom {
  margin-top: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.item-price {
  font-size: 16px;
  color: #ff6b81;
  font-weight: 700;
}

/* 右侧：步进器 + 删除 */
.item-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  flex-shrink: 0;
}

.delete-btn {
  padding: 4px;
  cursor: pointer;
}

/* 底部占位 */
.bottom-placeholder {
  height: 70px;
}

/* 底部结算栏 */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 100;
}

.bottom-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.total-info {
  display: flex;
  align-items: baseline;
}

.total-label {
  font-size: 13px;
  color: #666;
}

.total-price {
  font-size: 20px;
  color: #ff6b81;
  font-weight: 700;
}

.bottom-right {
  display: flex;
  align-items: center;
}

.checkout-btn {
  height: 40px;
  min-width: 120px;
  font-size: 15px;
  font-weight: 600;
  border: none !important;
}

.delete-all-btn {
  height: 40px;
  min-width: 100px;
  font-size: 14px;
  color: #fff;
  background: #ff6b81;
  border: none;
}

:deep(.van-checkbox__label) {
  font-size: 14px;
  color: #666;
}
</style>
