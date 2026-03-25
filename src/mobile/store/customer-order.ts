import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type CustomerOrderStatus = 'pending_payment' | 'pending_service' | 'in_service' | 'completed' | 'cancelled'

export interface CustomerModifyRecord {
  id: string
  type: string
  originalValue: string
  newValue: string
  reason: string
  updatedAt?: string
}

export interface CustomerOrder {
  id: string
  serviceName: string
  beauticianName: string
  beauticianAvatar: string
  serviceImage: string
  price: number
  status: CustomerOrderStatus
  appointmentDate: string
  appointmentTime: string
  createTime: string
  isReviewed?: boolean
  remark?: string
  modifyRecords: CustomerModifyRecord[]
}

export const useCustomerOrderStore = defineStore('customerOrder', () => {
  // Tab 筛选状态（0=全部, 1=进行中, 2=已完成）
  const activeTab = ref(0)

  // Mock 订单数据
  const orders = ref<CustomerOrder[]>([
    {
      id: 'ORDER20260325001',
      serviceName: '深层清洁',
      beauticianName: '小雅',
      beauticianAvatar: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=200&h=200&fit=crop',
      serviceImage: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=300&h=400&fit=crop',
      price: 299,
      status: 'pending_service',
      appointmentDate: '3月25日',
      appointmentTime: '14:00',
      createTime: '2026-03-23',
      remark: '对光敏感，请注意',
      modifyRecords: [],
    },
    {
      id: 'ORDER20260324002',
      serviceName: '肩颈SPA',
      beauticianName: '婷婷',
      beauticianAvatar: 'https://images.unsplash.com/photo-1557862921-37829c790f19?w=200&h=200&fit=crop',
      serviceImage: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=300&h=400&fit=crop',
      price: 399,
      status: 'in_service',
      appointmentDate: '3月24日',
      appointmentTime: '10:00',
      createTime: '2026-03-22',
      modifyRecords: [],
    },
    {
      id: 'ORDER20260320003',
      serviceName: '日式美甲',
      beauticianName: '玲玲',
      beauticianAvatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=200&h=200&fit=crop',
      serviceImage: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=300&h=400&fit=crop',
      price: 199,
      status: 'completed',
      appointmentDate: '3月20日',
      appointmentTime: '16:00',
      createTime: '2026-03-18',
      isReviewed: false,
      modifyRecords: [],
    },
    {
      id: 'ORDER20260322004',
      serviceName: '玻尿酸补水',
      beauticianName: '雪儿',
      beauticianAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop',
      serviceImage: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?w=300&h=400&fit=crop',
      price: 599,
      status: 'pending_service',
      appointmentDate: '3月26日',
      appointmentTime: '11:00',
      createTime: '2026-03-22',
      modifyRecords: [],
    },
    {
      id: 'ORDER20260315005',
      serviceName: '面部护理',
      beauticianName: '芳芳',
      beauticianAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
      serviceImage: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&h=400&fit=crop',
      price: 459,
      status: 'completed',
      appointmentDate: '3月15日',
      appointmentTime: '15:00',
      createTime: '2026-03-10',
      isReviewed: true,
      modifyRecords: [],
    },
    {
      id: 'ORDER20260310006',
      serviceName: '全身按摩',
      beauticianName: 'Eve',
      beauticianAvatar: 'https://i.pravatar.cc/100?img=12',
      serviceImage: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=300&h=400&fit=crop',
      price: 699,
      status: 'cancelled',
      appointmentDate: '3月10日',
      appointmentTime: '09:00',
      createTime: '2026-03-08',
      modifyRecords: [],
    },
  ])

  // 进行中状态列表
  const ongoingStatuses: CustomerOrderStatus[] = ['pending_payment', 'pending_service', 'in_service']

  // 筛选后的订单
  const filteredOrders = computed(() => {
    if (activeTab.value === 0) {
      return orders.value
    } else if (activeTab.value === 1) {
      return orders.value.filter((order) => ongoingStatuses.includes(order.status))
    } else {
      return orders.value.filter((order) => order.status === 'completed' || order.status === 'cancelled')
    }
  })

  // 根据ID获取订单
  const getOrderById = (id: string) => {
    return orders.value.find((o) => o.id === id) || null
  }

  // 更新订单状态
  const updateOrderStatus = (id: string, status: CustomerOrderStatus) => {
    const order = orders.value.find((o) => o.id === id)
    if (order) {
      order.status = status
    }
  }

  // 顾客修改订单（直接生效，不需要审核）
  const modifyOrder = (id: string, type: string, newValue: string, remark: string) => {
    const order = orders.value.find((o) => o.id === id)
    if (order) {
      const originalValue = type === 'time' ? order.appointmentTime : order.serviceName
      // 记录修改历史
      order.modifyRecords.push({
        id: `CMOD${Date.now()}`,
        type,
        originalValue,
        newValue,
        reason: remark,
        updatedAt: new Date().toLocaleString('zh-CN'),
      })
      // 直接更新订单数据
      if (type === 'time') {
        order.appointmentTime = newValue
      } else if (type === 'service') {
        order.serviceName = newValue
      } else if (type === 'remark') {
        order.remark = remark
      }
    }
  }

  // 取消订单
  const cancelOrder = (id: string) => {
    const order = orders.value.find((o) => o.id === id)
    if (order) {
      order.status = 'cancelled'
    }
  }

  // 标记已评价
  const markReviewed = (id: string) => {
    const order = orders.value.find((o) => o.id === id)
    if (order) {
      order.isReviewed = true
    }
  }

  // 删除订单
  const deleteOrder = (id: string) => {
    const index = orders.value.findIndex((o) => o.id === id)
    if (index > -1) {
      orders.value.splice(index, 1)
    }
  }

  // 更新订单备注
  const updateOrderRemark = (id: string, remark: string) => {
    const order = orders.value.find((o) => o.id === id)
    if (order) {
      order.remark = remark
    }
  }

  return {
    orders,
    activeTab,
    filteredOrders,
    getOrderById,
    updateOrderStatus,
    modifyOrder,
    cancelOrder,
    markReviewed,
    deleteOrder,
    updateOrderRemark,
  }
})
