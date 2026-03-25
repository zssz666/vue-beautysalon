import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type AppointmentStatus = 'pending' | 'in_service' | 'completed' | 'modifying'

export interface ModifyRecord {
  id: string
  type: string
  originalValue: string
  newValue: string
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  updatedAt?: string
}

export interface Appointment {
  id: string
  orderNo: string
  time: string
  duration: number
  customerName: string
  customerAvatar: string
  customerPhone: string
  serviceName: string
  servicePrice: number
  serviceImage: string
  status: AppointmentStatus
  remark: string
  historyCount: number
  lastService: string
  modifyRecords: ModifyRecord[]
}

export const useAppointmentStore = defineStore('appointment', () => {
  // 筛选状态（0=全部, 1=待服务, 2=进行中, 3=已完成）
  const filterStatus = ref(0)

  // Mock 今日预约数据
  const appointments = ref<Appointment[]>([
    {
      id: 'APT001',
      orderNo: 'ORDER20260325001',
      time: '09:00',
      duration: 60,
      customerName: '张小姐',
      customerAvatar: 'https://i.pravatar.cc/100?img=47',
      customerPhone: '135****1234',
      serviceName: '深层清洁',
      servicePrice: 168,
      serviceImage: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=300&h=200&fit=crop',
      status: 'completed',
      remark: '',
      historyCount: 5,
      lastService: '2月15日 肩颈SPA',
      modifyRecords: [],
    },
    {
      id: 'APT002',
      orderNo: 'ORDER20260325002',
      time: '14:00',
      duration: 90,
      customerName: '李女士',
      customerAvatar: 'https://i.pravatar.cc/100?img=44',
      customerPhone: '138****5678',
      serviceName: '肩颈SPA',
      servicePrice: 268,
      serviceImage: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=300&h=200&fit=crop',
      status: 'pending',
      remark: '',
      historyCount: 2,
      lastService: '3月5日 深层清洁',
      modifyRecords: [],
    },
    {
      id: 'APT003',
      orderNo: 'ORDER20260325003',
      time: '15:30',
      duration: 60,
      customerName: '王女士',
      customerAvatar: 'https://i.pravatar.cc/100?img=49',
      customerPhone: '136****8765',
      serviceName: '玻尿酸补水',
      servicePrice: 298,
      serviceImage: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&h=200&fit=crop',
      status: 'modifying',
      remark: '对精油过敏',
      historyCount: 3,
      lastService: '3月10日 深层清洁',
      modifyRecords: [
        {
          id: 'MOD001',
          type: 'time',
          originalValue: '16:30',
          newValue: '15:30',
          reason: '顾客临时有事，需提前到店',
          status: 'pending',
          createdAt: '3月24日 14:30',
        },
      ],
    },
    {
      id: 'APT004',
      orderNo: 'ORDER20260325004',
      time: '16:30',
      duration: 90,
      customerName: '赵女士',
      customerAvatar: 'https://i.pravatar.cc/100?img=45',
      customerPhone: '137****4321',
      serviceName: '面部护理',
      servicePrice: 388,
      serviceImage: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=300&h=200&fit=crop',
      status: 'pending',
      remark: '',
      historyCount: 1,
      lastService: '',
      modifyRecords: [],
    },
  ])

  // 统计数据
  const stats = computed(() => ({
    total: appointments.value.length,
    pending: appointments.value.filter((a) => a.status === 'pending' || a.status === 'modifying').length,
    inService: appointments.value.filter((a) => a.status === 'in_service').length,
    completed: appointments.value.filter((a) => a.status === 'completed').length,
    modifying: appointments.value.filter((a) => a.status === 'modifying').length,
  }))

  // 按时间排序
  const sortedAppointments = computed(() =>
    [...appointments.value].sort((a, b) => a.time.localeCompare(b.time))
  )

  // 筛选后的预约列表
  const filteredAppointments = computed(() => {
    if (filterStatus.value === 0) return sortedAppointments.value
    const statusMap: Record<number, string> = {
      1: 'pending',
      2: 'in_service',
      3: 'completed',
    }
    const targetStatus = statusMap[filterStatus.value]
    if (targetStatus === 'pending') {
      return sortedAppointments.value.filter((a) => a.status === 'pending' || a.status === 'modifying')
    }
    return sortedAppointments.value.filter((a) => a.status === targetStatus)
  })

  // 根据ID获取预约
  const getAppointmentById = (id: string) => {
    return appointments.value.find((a) => a.id === id) || null
  }

  // 更新预约状态
  const updateStatus = (id: string, status: AppointmentStatus) => {
    const apt = appointments.value.find((a) => a.id === id)
    if (apt) {
      apt.status = status
    }
  }

  // 提交修改申请
  const submitModifyRequest = (id: string, record: Omit<ModifyRecord, 'id'>) => {
    const apt = appointments.value.find((a) => a.id === id)
    if (apt) {
      apt.status = 'modifying'
      apt.modifyRecords.push({
        ...record,
        id: `MOD${Date.now()}`,
      })
    }
  }

  return {
    appointments,
    stats,
    sortedAppointments,
    filteredAppointments,
    filterStatus,
    getAppointmentById,
    updateStatus,
    submitModifyRequest,
  }
})
