<template>
  <div class="schedule-page">

    <!-- ========== 页面标题区 ========== -->
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">排班管理</h2>
        <span class="week-label">{{ currentWeekLabel }}</span>
      </div>
      <div class="header-right">
        <!-- 美容师筛选 -->
        <el-select
          v-model="selectedBeauticianId"
          placeholder="全部美容师"
          clearable
          size="default"
          style="width: 130px;"
        >
          <el-option label="全部美容师" value="" />
          <el-option
            v-for="b in beauticians"
            :key="b.id"
            :label="b.name"
            :value="b.id"
          />
        </el-select>

        <!-- 批量排班按钮 -->
        <el-button @click="showBatchDialog = true">批量排班</el-button>

        <!-- 发布排班按钮 -->
        <el-button type="primary" plain size="default" @click="handlePublish">
          {{ isPublished ? '已发布' : '发布排班' }}
        </el-button>
      </div>
    </div>

    <!-- ========== 视图切换 + 周导航 ========== -->
    <div class="toolbar">
      <!-- 视图切换 -->
      <el-radio-group v-model="viewMode" size="small">
        <el-radio-button value="week">周视图</el-radio-button>
        <el-radio-button value="month">月视图</el-radio-button>
      </el-radio-group>

      <!-- 周导航 -->
      <div class="week-nav">
        <el-button size="small" :icon="ArrowLeft" circle @click="prevWeek" />
        <el-button size="small" @click="goToToday">今天</el-button>
        <el-button size="small" :icon="ArrowRight" circle @click="nextWeek" />
      </div>
    </div>

    <!-- ========== 周视图（日历网格） ========== -->
    <div v-if="viewMode === 'week'" class="calendar-wrap" v-loading="loading">
      <!-- 表头 -->
      <div class="calendar-header">
        <div class="header-cell time-col">美容师</div>
        <div
          v-for="day in weekDays"
          :key="day.dateStr"
          class="header-cell day-col"
          :class="{ today: day.isToday }"
        >
          <span class="day-week">{{ day.weekLabel }}</span>
          <span class="day-num">{{ day.dayNum }}</span>
        </div>
      </div>

      <!-- 表格主体 -->
      <div class="calendar-body">
        <template v-for="b in displayBeauticians" :key="b.id">
          <!-- 美容师行 -->
          <div class="beautician-row" :class="{ selected: selectedBeauticianId === b.id }">
            <!-- 左侧美容师名 -->
            <div class="beautician-cell">
              <el-avatar :size="28" :src="b.avatar" />
              <span class="beautician-name">{{ b.name }}</span>
            </div>

            <!-- 7天格子 -->
            <div
              v-for="day in weekDays"
              :key="day.dateStr"
              class="schedule-cell"
              :class="{ today: day.isToday }"
              @click="openCellDialog(b.id, day.dateStr)"
            >
              <!-- 已有排班 -->
              <template v-if="getSchedule(b.id, day.dateStr)">
                <div
                  class="schedule-card"
                  :class="getCardClass(b.id, day.dateStr)"
                  @click.stop="openEditDialog(b.id, day.dateStr)"
                >
                  <div class="card-time">{{ getSchedule(b.id, day.dateStr)?.startTime }} - {{ getSchedule(b.id, day.dateStr)?.endTime }}</div>
                  <div class="card-meta">
                    <span v-if="getSchedule(b.id, day.dateStr)?.available" class="card-count">
                      {{ getSchedule(b.id, day.dateStr)?.appointmentCount > 0 ? `${getSchedule(b.id, day.dateStr)?.appointmentCount}单预约` : '空闲' }}
                    </span>
                    <el-tag v-else type="warning" size="small" effect="light">不可预约</el-tag>
                  </div>
                  <div class="card-actions" @click.stop>
                    <el-button link type="primary" size="small" @click="openEditDialog(b.id, day.dateStr)">编辑</el-button>
                    <el-button link type="danger" size="small" @click="handleDelete(b.id, day.dateStr)">删除</el-button>
                  </div>
                </div>
              </template>

              <!-- 无排班：只显示 + -->
              <template v-else>
                <div class="empty-cell">
                  <el-icon class="add-icon"><Plus /></el-icon>
                </div>
              </template>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- ========== 月视图（简化展示） ========== -->
    <div v-if="viewMode === 'month'" class="month-wrap" v-loading="loading">
      <div class="month-header">
        <div class="month-cell-header">美容师</div>
        <div
          v-for="day in monthDays"
          :key="day.dateStr"
          class="month-cell-header"
          :class="{ today: day.isToday }"
        >
          <span class="m-week">{{ day.weekLabel }}</span>
          <span class="m-date">{{ day.dayNum }}</span>
        </div>
      </div>
      <div class="month-body">
        <div
          v-for="b in displayBeauticians"
          :key="b.id"
          class="month-row"
        >
          <div class="month-row-label">
            <el-avatar :size="24" :src="b.avatar" />
            <span>{{ b.name }}</span>
          </div>
          <div
            v-for="day in monthDays"
            :key="day.dateStr"
            class="month-cell"
            :class="{ today: day.isToday }"
          >
            <div
              v-if="getSchedule(b.id, day.dateStr)"
              class="month-schedule-dot"
              :class="getMonthDotClass(b.id, day.dateStr)"
              @click="openEditDialog(b.id, day.dateStr)"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- ========== 单个排班弹窗 ========== -->
    <el-dialog
      v-model="editDialogVisible"
      :title="isEditSchedule ? '编辑排班' : '新增排班'"
      width="460px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form ref="editFormRef" :model="editForm" :rules="editFormRules" label-width="90px">
        <el-form-item label="美容师" prop="beauticianId">
          <el-select v-model="editForm.beauticianId" placeholder="请选择美容师" style="width: 100%;" :disabled="isEditSchedule">
            <el-option v-for="b in beauticians" :key="b.id" :label="b.name" :value="b.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="日期" prop="date">
          <el-date-picker
            v-model="editForm.date"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择日期"
            style="width: 100%;"
            :disabled="isEditSchedule"
          />
        </el-form-item>

        <el-form-item label="工作时段" prop="timeRange">
          <el-time-picker
            v-model="editForm.startTime"
            placeholder="开始时间"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 46%;"
          />
          <span style="padding: 0 8px; color: #909399;">至</span>
          <el-time-picker
            v-model="editForm.endTime"
            placeholder="结束时间"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 46%;"
          />
        </el-form-item>

        <el-form-item label="是否可预约">
          <el-switch v-model="editForm.available" active-text="可预约" inactive-text="不可预约" />
        </el-form-item>

        <el-form-item label="备注">
          <el-input v-model="editForm.remark" type="textarea" :rows="2" placeholder="可选" maxlength="50" />
        </el-form-item>

        <!-- 冲突警告 -->
        <div v-if="conflictWarning" class="conflict-tip">
          <el-icon><Warning /></el-icon>
          {{ conflictWarning }}
        </div>
      </el-form>

      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="editLoading" @click="handleEditSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- ========== 批量排班弹窗 ========== -->
    <el-dialog
      v-model="showBatchDialog"
      title="批量排班"
      width="520px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form ref="batchFormRef" :model="batchForm" :rules="batchFormRules" label-width="90px">
        <el-form-item label="日期范围" prop="dateRange">
          <el-date-picker
            v-model="batchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 100%;"
          />
        </el-form-item>

        <el-form-item label="美容师" prop="beauticianIds">
          <el-select v-model="batchForm.beauticianIds" multiple placeholder="请选择美容师" style="width: 100%;">
            <el-option v-for="b in beauticians" :key="b.id" :label="b.name" :value="b.id" />
          </el-select>
        </el-form-item>

        <el-form-item label="工作时段" prop="timeRange">
          <el-time-picker
            v-model="batchForm.startTime"
            placeholder="开始时间"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 46%;"
          />
          <span style="padding: 0 8px; color: #909399;">至</span>
          <el-time-picker
            v-model="batchForm.endTime"
            placeholder="结束时间"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 46%;"
          />
        </el-form-item>

        <el-form-item label="是否可预约">
          <el-switch v-model="batchForm.available" active-text="可预约" inactive-text="不可预约" />
        </el-form-item>

        <el-form-item label="重复">
          <el-checkbox-group v-model="batchForm.repeatDays">
            <el-checkbox label="1">周一</el-checkbox>
            <el-checkbox label="2">周二</el-checkbox>
            <el-checkbox label="3">周三</el-checkbox>
            <el-checkbox label="4">周四</el-checkbox>
            <el-checkbox label="5">周五</el-checkbox>
            <el-checkbox label="6">周六</el-checkbox>
            <el-checkbox label="0">周日</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="showBatchDialog = false">取消</el-button>
        <el-button type="primary" :loading="batchLoading" @click="handleBatchSubmit">确定</el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { Plus, ArrowLeft, ArrowRight, Warning } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'

// ============ 类型 ============
interface Beautician {
  id: number
  name: string
  avatar: string
}

interface ScheduleItem {
  id: string
  beauticianId: number
  date: string
  startTime: string
  endTime: string
  available: boolean
  appointmentCount: number
  remark?: string
  status: 'draft' | 'published'
}

// ============ 常量 ============
const WEEK_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

const beauticians: Beautician[] = [
  { id: 1, name: '李雅琪', avatar: 'https://i.pravatar.cc/150?img=1' },
  { id: 2, name: '王思琪', avatar: 'https://i.pravatar.cc/150?img=2' },
  { id: 3, name: '张美玲', avatar: 'https://i.pravatar.cc/150?img=3' },
  { id: 4, name: '陈丽娜', avatar: 'https://i.pravatar.cc/150?img=4' },
  { id: 5, name: '周小雪', avatar: 'https://i.pravatar.cc/150?img=5' },
]

// ============ Mock 排班数据 ============
const schedules = ref<ScheduleItem[]>([
  { id: 'SCH001', beauticianId: 1, date: '2026-03-23', startTime: '09:00', endTime: '18:00', available: true, appointmentCount: 3, status: 'published' },
  { id: 'SCH002', beauticianId: 2, date: '2026-03-23', startTime: '10:00', endTime: '19:00', available: true, appointmentCount: 2, status: 'published' },
  { id: 'SCH003', beauticianId: 1, date: '2026-03-24', startTime: '09:00', endTime: '18:00', available: false, appointmentCount: 5, remark: '已约满', status: 'published' },
  { id: 'SCH004', beauticianId: 3, date: '2026-03-24', startTime: '09:00', endTime: '17:00', available: true, appointmentCount: 1, status: 'published' },
  { id: 'SCH005', beauticianId: 4, date: '2026-03-24', startTime: '10:00', endTime: '19:00', available: true, appointmentCount: 2, status: 'published' },
  { id: 'SCH006', beauticianId: 1, date: '2026-03-25', startTime: '09:00', endTime: '18:00', available: true, appointmentCount: 0, status: 'draft' },
  { id: 'SCH007', beauticianId: 2, date: '2026-03-25', startTime: '10:00', endTime: '19:00', available: true, appointmentCount: 1, status: 'draft' },
  { id: 'SCH008', beauticianId: 5, date: '2026-03-25', startTime: '09:00', endTime: '18:00', available: true, appointmentCount: 0, status: 'draft' },
  { id: 'SCH009', beauticianId: 1, date: '2026-03-26', startTime: '09:00', endTime: '18:00', available: true, appointmentCount: 1, status: 'draft' },
  { id: 'SCH010', beauticianId: 3, date: '2026-03-26', startTime: '09:00', endTime: '17:00', available: true, appointmentCount: 0, status: 'draft' },
  { id: 'SCH011', beauticianId: 1, date: '2026-03-27', startTime: '09:00', endTime: '18:00', available: true, appointmentCount: 2, status: 'draft' },
  { id: 'SCH012', beauticianId: 2, date: '2026-03-27', startTime: '10:00', endTime: '19:00', available: true, appointmentCount: 1, status: 'draft' },
  { id: 'SCH013', beauticianId: 4, date: '2026-03-27', startTime: '09:00', endTime: '18:00', available: false, appointmentCount: 4, remark: '临时外出', status: 'draft' },
])

// ============ 状态 ============
const loading = ref(false)
const viewMode = ref<'week' | 'month'>('week')
const currentWeekStart = ref(getMonday(new Date()))
const selectedBeauticianId = ref<number | null | ''>(null)
const isPublished = ref(true)
const editDialogVisible = ref(false)
const showBatchDialog = ref(false)
const isEditSchedule = ref(false)
const editLoading = ref(false)
const batchLoading = ref(false)
const editFormRef = ref<FormInstance>()
const batchFormRef = ref<FormInstance>()
const conflictWarning = ref('')

// ============ 计算属性 ============
const displayBeauticians = computed(() => {
  if (selectedBeauticianId.value !== null && selectedBeauticianId.value !== '') {
    return beauticians.filter(b => b.id === selectedBeauticianId.value)
  }
  return beauticians
})

const todayStr = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

const weekDays = computed(() => {
  const days = []
  const start = new Date(currentWeekStart.value)
  for (let i = 0; i < 7; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const dateStr = formatDate(d)
    const month = d.getMonth() + 1
    const day = d.getDate()
    days.push({
      dateStr,
      weekLabel: WEEK_LABELS[d.getDay()],
      dayNum: `${month}/${day}`,
      isToday: dateStr === todayStr.value,
    })
  }
  return days
})

const currentWeekLabel = computed(() => {
  const start = new Date(currentWeekStart.value)
  const year = start.getFullYear()
  const month = start.getMonth() + 1
  const weekNum = getWeekNumber(start)
  return `${year}年${month}月第${weekNum}周`
})

const monthDays = computed(() => {
  const year = currentWeekStart.value.getFullYear()
  const month = currentWeekStart.value.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const days = []
  for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
    const dateStr = formatDate(new Date(d))
    days.push({
      dateStr,
      weekLabel: WEEK_LABELS[d.getDay()],
      dayNum: d.getDate(),
      isToday: dateStr === todayStr.value,
    })
  }
  return days
})

// ============ 表单 ============
const defaultEditForm = () => ({
  beauticianId: null as number | null,
  date: '',
  startTime: '',
  endTime: '',
  available: true,
  remark: '',
})

const editForm = reactive<ReturnType<typeof defaultEditForm>>(defaultEditForm())

const defaultBatchForm = () => ({
  dateRange: [] as string[],
  beauticianIds: [] as number[],
  startTime: '',
  endTime: '',
  available: true,
  repeatDays: [] as string[],
})

const batchForm = reactive<ReturnType<typeof defaultBatchForm>>(defaultBatchForm())

const validateTimeRange = (_rule: any, _value: any, callback: any) => {
  if (!editForm.startTime || !editForm.endTime) {
    callback(new Error('请选择完整的时间段'))
    return
  }
  if (editForm.startTime >= editForm.endTime) {
    callback(new Error('结束时间必须晚于开始时间'))
    return
  }
  callback()
}

const validateBatchTimeRange = (_rule: any, _value: any, callback: any) => {
  if (!batchForm.startTime || !batchForm.endTime) {
    callback(new Error('请选择完整的时间段'))
    return
  }
  if (batchForm.startTime >= batchForm.endTime) {
    callback(new Error('结束时间必须晚于开始时间'))
    return
  }
  callback()
}

const editFormRules: FormRules = {
  beauticianId: [{ required: true, message: '请选择美容师', trigger: 'change' }],
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  timeRange: [{ validator: validateTimeRange, trigger: 'change' }],
}

const batchFormRules: FormRules = {
  dateRange: [{ required: true, message: '请选择日期范围', trigger: 'change' }],
  beauticianIds: [{ required: true, message: '请选择美容师', trigger: 'change' }],
  timeRange: [{ validator: validateBatchTimeRange, trigger: 'change' }],
}

// ============ 辅助方法 ============
function getMonday(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  d.setHours(0, 0, 0, 0)
  return d
}

function formatDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getWeekNumber(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 1)
  const diff = date.getTime() - start.getTime()
  const oneWeek = 604800000
  return Math.ceil((diff + start.getDay() * 86400000) / oneWeek)
}

function getSchedule(beauticianId: number, dateStr: string): ScheduleItem | undefined {
  return schedules.value.find(s => s.beauticianId === beauticianId && s.date === dateStr)
}

function getCardClass(beauticianId: number, dateStr: string): string[] {
  const cls: string[] = []
  const s = getSchedule(beauticianId, dateStr)
  if (!s) return cls

  if (!s.available) {
    cls.push('card-unavailable')
  } else if (s.appointmentCount > 0) {
    cls.push('card-booked')
  }
  return cls
}

function getMonthDotClass(beauticianId: number, dateStr: string): string {
  const s = getSchedule(beauticianId, dateStr)
  if (!s) return ''
  if (!s.available) return 'dot-unavailable'
  if (s.appointmentCount > 0) return 'dot-booked'
  return 'dot-free'
}

function checkConflict(beauticianId: number, date: string, startTime: string, endTime: string, excludeId?: string): string | null {
  const existing = schedules.value.find(s =>
    s.beauticianId === beauticianId &&
    s.date === date &&
    s.id !== excludeId
  )
  if (!existing) return null
  if (startTime < existing.endTime && endTime > existing.startTime) {
    return `该美容师当日已有排班 ${existing.startTime}-${existing.endTime}`
  }
  return null
}

// ============ 事件 ============
const prevWeek = () => {
  const d = new Date(currentWeekStart.value)
  d.setDate(d.getDate() - 7)
  currentWeekStart.value = d
}

const nextWeek = () => {
  const d = new Date(currentWeekStart.value)
  d.setDate(d.getDate() + 7)
  currentWeekStart.value = d
}

const goToToday = () => {
  currentWeekStart.value = getMonday(new Date())
}

const openCellDialog = (beauticianId: number | null, date: string | null) => {
  isEditSchedule.value = false
  Object.assign(editForm, defaultEditForm())
  editForm.beauticianId = beauticianId
  editForm.date = date
  conflictWarning.value = ''
  editDialogVisible.value = true
}

const openEditDialog = (beauticianId: number, dateStr: string) => {
  isEditSchedule.value = true
  const s = getSchedule(beauticianId, dateStr)
  if (!s) return

  Object.assign(editForm, {
    beauticianId: s.beauticianId,
    date: s.date,
    startTime: s.startTime,
    endTime: s.endTime,
    available: s.available,
    remark: s.remark || '',
  })

  conflictWarning.value = s.appointmentCount > 0 ? `该时段已有 ${s.appointmentCount} 个预约` : ''
  editDialogVisible.value = true
}

const handleDelete = async (beauticianId: number, dateStr: string) => {
  const s = getSchedule(beauticianId, dateStr)
  if (!s) return

  try {
    await ElMessageBox.confirm(
      `确定删除排班吗？`,
      '删除确认',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
    )
    const idx = schedules.value.findIndex(sc => sc.id === s.id)
    if (idx !== -1) schedules.value.splice(idx, 1)
    ElMessage.success('已删除')
  } catch {
    // 用户取消
  }
}

const handleEditSubmit = async () => {
  if (!editFormRef.value) return
  try {
    await editFormRef.value.validate()

    const conflict = checkConflict(
      editForm.beauticianId!,
      editForm.date,
      editForm.startTime,
      editForm.endTime,
      isEditSchedule.value ? getSchedule(editForm.beauticianId!, editForm.date)?.id : undefined
    )
    if (conflict) {
      ElMessage.warning(conflict)
      return
    }

    editLoading.value = true
    await new Promise(r => setTimeout(r, 400))

    if (isEditSchedule.value) {
      const idx = schedules.value.findIndex(s => s.beauticianId === editForm.beauticianId && s.date === editForm.date)
      if (idx !== -1) {
        schedules.value[idx] = { ...schedules.value[idx], ...editForm }
      }
      ElMessage.success('已更新')
    } else {
      schedules.value.push({
        id: `SCH${Date.now()}`,
        beauticianId: editForm.beauticianId!,
        date: editForm.date,
        startTime: editForm.startTime,
        endTime: editForm.endTime,
        available: editForm.available,
        appointmentCount: 0,
        remark: editForm.remark,
        status: 'draft',
      })
      ElMessage.success('已添加')
    }

    editDialogVisible.value = false
  } catch {
    // 校验失败
  } finally {
    editLoading.value = false
  }
}

const handleBatchSubmit = async () => {
  if (!batchFormRef.value) return
  try {
    await batchFormRef.value.validate()

    batchLoading.value = true
    await new Promise(r => setTimeout(r, 500))

    const [startDate, endDate] = batchForm.dateRange
    let addedCount = 0

    const cursor = new Date(startDate)
    while (cursor <= new Date(endDate)) {
      const dateStr = formatDate(cursor)
      const weekday = String(cursor.getDay())

      if (batchForm.repeatDays.length === 0 || batchForm.repeatDays.includes(weekday)) {
        for (const bId of batchForm.beauticianIds) {
          if (!getSchedule(bId, dateStr)) {
            schedules.value.push({
              id: `SCH${Date.now()}_${bId}_${dateStr}`,
              beauticianId: bId,
              date: dateStr,
              startTime: batchForm.startTime,
              endTime: batchForm.endTime,
              available: batchForm.available,
              appointmentCount: 0,
              status: 'draft',
            })
            addedCount++
          }
        }
      }
      cursor.setDate(cursor.getDate() + 1)
    }

    ElMessage.success(`已添加 ${addedCount} 条排班`)
    showBatchDialog.value = false
    Object.assign(batchForm, defaultBatchForm())
  } catch {
    // 校验失败
  } finally {
    batchLoading.value = false
  }
}

const handlePublish = async () => {
  try {
    await ElMessageBox.confirm(
      '确认发布本周排班？发布后美容师端可见。',
      '发布确认',
      { confirmButtonText: '确认', cancelButtonText: '取消', type: 'info' }
    )
    schedules.value.forEach(s => { s.status = 'published' })
    isPublished.value = true
    ElMessage.success('已发布')
  } catch {
    // 用户取消
  }
}

// 监听表单变化检测冲突
watch([() => editForm.beauticianId, () => editForm.date, () => editForm.startTime, () => editForm.endTime], () => {
  if (editForm.beauticianId && editForm.date && editForm.startTime && editForm.endTime) {
    const conflict = checkConflict(
      editForm.beauticianId,
      editForm.date,
      editForm.startTime,
      editForm.endTime,
      isEditSchedule.value ? getSchedule(editForm.beauticianId, editForm.date)?.id : undefined
    )
    conflictWarning.value = conflict || ''
  }
})
</script>

<style scoped>
/* ============ 页面整体 ============ */
.schedule-page {
  padding: 24px 32px 40px;
  max-width: 1600px;
  margin: 0 auto;
  background: #f5f7fa;
  min-height: 100vh;
}

/* ============ 页面标题区 ============ */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.header-left {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.week-label {
  font-size: 13px;
  color: #909399;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* ============ 工具栏 ============ */
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.week-nav {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* ============ 周视图日历 ============ */
.calendar-wrap {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}

.calendar-header {
  display: grid;
  grid-template-columns: 168px repeat(7, minmax(0, 1fr));
  border-bottom: 1px solid #ebeef5;
  background: #fafafa;
}

.header-cell {
  padding: 10px 8px;
  text-align: center;
  border-right: 1px solid #ebeef5;
}

.header-cell:last-child {
  border-right: none;
}

.time-col {
  font-size: 13px;
  color: #606266;
  font-weight: 500;
}

.day-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

/* 当天：整列浅蓝底，不再用圆点强调日期 */
.day-col.today {
  background: #71b1f8;
}

.day-col .day-week {
  font-size: 12px;
  color: #909399;
}

.day-col .day-num {
  font-size: 15px;
  color: #303133;
}

/* ============ 美容师行 ============ */
.beautician-row {
  display: grid;
  grid-template-columns: 168px repeat(7, minmax(0, 1fr));
  border-bottom: 1px solid #ebeef5;
}

.beautician-row:last-child {
  border-bottom: none;
}

.beautician-row.selected .beautician-cell {
  background: #ecf5ff;
}

.beautician-cell {
  padding: 0 10px;
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 8px;
  border-right: 1px solid #ebeef5;
  background: #fff;
}

.beautician-name {
  font-size: 12px;
  color: #606266;
  line-height: 1.35;
  flex: 1;
  min-width: 0;
  white-space: normal;
  word-break: keep-all;
}

/* ============ 排班单元格 ============ */
.schedule-cell {
  min-height: 56px;
  padding: 8px;
  border-right: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.15s;
}

.schedule-cell:last-child {
  border-right: none;
}

.schedule-cell:hover {
  background: #f5f7fa;
}

.schedule-cell.today {
  background: #ecf5ff;
}

.schedule-cell.today:hover {
  background: #e3f1fc;
}

/* ============ 空白格子（只显示+） ============ */
.empty-cell {
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-icon {
  font-size: 18px;
  color: #c0c4cc;
  transition: color 0.15s;
}

.schedule-cell:hover .add-icon {
  color: #409eff;
}

/* ============ 排班卡片 ============ */
.schedule-card {
  width: 100%;
  padding: 8px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.schedule-card:hover {
  border-color: #409eff;
  box-shadow: 0 2px 6px rgba(64, 158, 255, 0.1);
}

.schedule-card.card-booked {
  border-color: #67c23a;
}

.schedule-card.card-unavailable {
  border-color: #e6a23c;
  background: #fdf6ec;
}

.card-time {
  font-size: 13px;
  color: #303133;
  margin-bottom: 4px;
}

.card-meta {
  margin-bottom: 4px;
}

.card-count {
  font-size: 12px;
  color: #909399;
}

.card-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s;
}

.schedule-card:hover .card-actions {
  opacity: 1;
}

/* ============ 月视图 ============ */
.month-wrap {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}

.month-header {
  display: grid;
  grid-template-columns: 168px repeat(31, 1fr);
  border-bottom: 1px solid #ebeef5;
  background: #fafafa;
  overflow-x: auto;
}

.month-cell-header {
  padding: 8px 4px;
  text-align: center;
  font-size: 12px;
  border-right: 1px solid #ebeef5;
  min-width: 36px;
}

.month-cell-header.today {
  background: #ecf5ff;
}

.m-week {
  display: block;
  color: #909399;
  font-size: 10px;
  margin-bottom: 2px;
}

.m-date {
  display: block;
  color: #303133;
}

.month-body {
  overflow-x: auto;
}

.month-row {
  display: grid;
  grid-template-columns: 168px repeat(31, 1fr);
  border-bottom: 1px solid #ebeef5;
  min-height: 40px;
}

.month-row:last-child {
  border-bottom: none;
}

.month-row-label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  font-size: 12px;
  color: #606266;
  border-right: 1px solid #ebeef5;
  background: #fff;
}

.month-row-label span:last-child {
  line-height: 1.35;
  word-break: keep-all;
  white-space: normal;
}

.month-cell {
  padding: 8px 4px;
  border-right: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
}

.month-cell.today {
  background: #ecf1ff;
}

.month-schedule-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  cursor: pointer;
}

.dot-booked { background: #67c23a; }
.dot-free { background: #909399; }
.dot-unavailable { background: #e6a23c; }

/* ============ 表单 ============ */
.conflict-tip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #fdf6ec;
  border: 1px solid #faecd8;
  border-radius: 4px;
  color: #e6a23c;
  font-size: 13px;
  margin-top: 8px;
}

/* ============ 响应式 ============ */
@media (max-width: 1200px) {
  .schedule-page {
    padding: 16px;
  }

  .calendar-header,
  .beautician-row {
    overflow-x: auto;
  }
}
</style>
