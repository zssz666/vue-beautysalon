import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

export interface CartItem {
  id: string
  name: string
  image: string
  price: number
  spec: string
  count: number
  selected: boolean
  stock: number
}

const STORAGE_KEY = 'beauty_cart'

export const useCartStore = defineStore('cart', () => {
  const cartList = ref<CartItem[]>([])

  // 计算属性：总商品数
  const totalCount = computed(() => cartList.value.reduce((sum, item) => sum + item.count, 0))

  // 计算属性：选中商品数
  const selectedCount = computed(() =>
    cartList.value.filter((item) => item.selected).reduce((sum, item) => sum + item.count, 0)
  )

  // 计算属性：选中商品总价
  const totalPrice = computed(() => {
    return cartList.value
      .filter((item) => item.selected)
      .reduce((sum, item) => sum + item.price * item.count, 0)
  })

  // 计算属性：是否全选
  const isAllSelected = computed(() => {
    if (cartList.value.length === 0) return false
    return cartList.value.every((item) => item.selected)
  })

  // 添加商品到购物车
  const addToCart = (product: { id: string; name: string; image: string; price: number; stock?: number }, spec: string, count: number) => {
    const existing = cartList.value.find(
      (item) => item.id === product.id && item.spec === spec
    )
    if (existing) {
      existing.count += count
      if (existing.count > existing.stock) {
        existing.count = existing.stock
      }
    } else {
      cartList.value.push({
        id: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        spec,
        count,
        selected: true,
        stock: product.stock ?? 99,
      })
    }
    saveToStorage()
  }

  // 从购物车删除
  const removeFromCart = (id: string) => {
    const index = cartList.value.findIndex((item) => item.id === id)
    if (index > -1) {
      cartList.value.splice(index, 1)
      saveToStorage()
    }
  }

  // 修改商品数量
  const updateCount = (id: string, count: number) => {
    const item = cartList.value.find((item) => item.id === id)
    if (item) {
      if (count <= 0) {
        removeFromCart(id)
      } else {
        item.count = Math.min(count, item.stock)
        saveToStorage()
      }
    }
  }

  // 切换单个选中状态
  const toggleSelect = (id: string) => {
    const item = cartList.value.find((item) => item.id === id)
    if (item) {
      item.selected = !item.selected
      saveToStorage()
    }
  }

  // 切换全选/取消全选
  const toggleSelectAll = () => {
    const newState = !isAllSelected.value
    cartList.value.forEach((item) => {
      item.selected = newState
    })
    saveToStorage()
  }

  // 清空购物车
  const clearCart = () => {
    cartList.value = []
    saveToStorage()
  }

  // 持久化到 localStorage
  const saveToStorage = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartList.value))
    } catch (e) {
      console.error('保存购物车到 localStorage 失败:', e)
    }
  }

  // 从 localStorage 恢复
  const initFromStorage = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        cartList.value = JSON.parse(stored)
      } else {
        // 初始化 Mock 数据用于测试
        initMockData()
      }
    } catch (e) {
      console.error('从 localStorage 恢复购物车失败:', e)
      cartList.value = []
    }
  }

  // 初始化 Mock 数据
  const initMockData = () => {
    cartList.value = [
      {
        id: '1',
        name: '玻尿酸补水面膜 25ml*10片',
        image: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=200&h=200&fit=crop',
        price: 89,
        spec: '25ml*10片',
        count: 2,
        selected: true,
        stock: 99,
      },
      {
        id: '2',
        name: '氨基酸洁面乳 100ml',
        image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&h=200&fit=crop',
        price: 59,
        spec: '100ml',
        count: 1,
        selected: true,
        stock: 50,
      },
      {
        id: '3',
        name: '防晒霜 SPF50+ PA++++',
        image: 'https://images.unsplash.com/photo-1522338242042-2d1c40e10d11?w=200&h=200&fit=crop',
        price: 128,
        spec: '50ml',
        count: 1,
        selected: false,
        stock: 30,
      },
    ]
    saveToStorage()
  }

  return {
    cartList,
    totalCount,
    selectedCount,
    totalPrice,
    isAllSelected,
    addToCart,
    removeFromCart,
    updateCount,
    toggleSelect,
    toggleSelectAll,
    clearCart,
    initFromStorage,
    initMockData,
  }
})
