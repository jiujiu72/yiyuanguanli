<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Calendar, 
  Clock, 
  Plus, 
  Edit, 
  Delete, 
  Refresh,
  DatePicker,
  List,
  Setting,
  Check,
  Close,
  WarningFilled
} from '@element-plus/icons-vue'
import { 
  schedules,
  recurringSchedules,
  scheduleStatusOptions,
  weekDays,
  getScheduleStatusText,
  getScheduleStatusType,
  getWeekDayName,
  getSchedulesByDoctor,
  getRecurringSchedulesByDoctor,
  generateDatesForNextWeeks,
  generateScheduleId,
  generateRecurringScheduleId
} from '../../../utils/scheduleData'
import { timeSlots } from '../../../utils/appointmentData'
import { getUserInfo } from '../../../utils/auth'

const router = useRouter()

const currentDoctorId = ref(null)
const loading = ref(false)
const activeView = ref('calendar')
const activeTab = ref('daily')

const searchForm = reactive({
  startDate: '',
  endDate: '',
  status: ''
})

const scheduleFormVisible = ref(false)
const recurringScheduleFormVisible = ref(false)
const editingSchedule = ref(null)
const editingRecurringSchedule = ref(null)

const scheduleForm = reactive({
  date: '',
  timeSlotId: null,
  maxQuota: 5,
  price: 50,
  status: 'active'
})

const recurringScheduleForm = reactive({
  dayOfWeek: null,
  timeSlots: [],
  maxQuota: 5,
  price: 50,
  status: 'active'
})

const currentDate = ref(new Date().toISOString().slice(0, 10))
const selectedDate = ref(new Date().toISOString().slice(0, 10))

const nextDates = computed(() => generateDatesForNextWeeks(4))

const filteredSchedules = computed(() => {
  let result = currentDoctorId.value 
    ? getSchedulesByDoctor(currentDoctorId.value)
    : []
  
  if (searchForm.startDate) {
    result = result.filter(s => s.date >= searchForm.startDate)
  }
  if (searchForm.endDate) {
    result = result.filter(s => s.date <= searchForm.endDate)
  }
  if (searchForm.status) {
    result = result.filter(s => s.status === searchForm.status)
  }
  
  return result.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date)
    return a.timeSlotId - b.timeSlotId
  })
})

const selectedDateSchedules = computed(() => {
  return filteredSchedules.value.filter(s => s.date === selectedDate.value)
})

const doctorRecurringSchedules = computed(() => {
  return currentDoctorId.value 
    ? getRecurringSchedulesByDoctor(currentDoctorId.value)
    : []
})

const groupedRecurringSchedules = computed(() => {
  const grouped = {}
  doctorRecurringSchedules.value.forEach(s => {
    if (!grouped[s.dayOfWeek]) {
      grouped[s.dayOfWeek] = []
    }
    grouped[s.dayOfWeek].push(s)
  })
  return grouped
})

const morningSlots = computed(() => {
  return timeSlots.filter(s => s.period === 'morning')
})

const afternoonSlots = computed(() => {
  return timeSlots.filter(s => s.period === 'afternoon')
})

const stats = computed(() => {
  const allSchedules = filteredSchedules.value
  const today = new Date().toISOString().slice(0, 10)
  
  return {
    total: allSchedules.length,
    active: allSchedules.filter(s => s.status === 'active').length,
    full: allSchedules.filter(s => s.status === 'full').length,
    today: allSchedules.filter(s => s.date === today).length
  }
})

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 300)
}

const handleReset = () => {
  searchForm.startDate = ''
  searchForm.endDate = ''
  searchForm.status = ''
  handleSearch()
}

const openScheduleForm = (schedule = null) => {
  editingSchedule.value = schedule
  if (schedule) {
    scheduleForm.date = schedule.date
    scheduleForm.timeSlotId = schedule.timeSlotId
    scheduleForm.maxQuota = schedule.maxQuota
    scheduleForm.price = schedule.price
    scheduleForm.status = schedule.status
  } else {
    scheduleForm.date = selectedDate.value
    scheduleForm.timeSlotId = null
    scheduleForm.maxQuota = 5
    scheduleForm.price = 50
    scheduleForm.status = 'active'
  }
  scheduleFormVisible.value = true
}

const openRecurringScheduleForm = (schedule = null) => {
  editingRecurringSchedule.value = schedule
  if (schedule) {
    recurringScheduleForm.dayOfWeek = schedule.dayOfWeek
    recurringScheduleForm.timeSlots = [...schedule.timeSlots]
    recurringScheduleForm.maxQuota = schedule.maxQuota
    recurringScheduleForm.price = schedule.price
    recurringScheduleForm.status = schedule.status
  } else {
    recurringScheduleForm.dayOfWeek = null
    recurringScheduleForm.timeSlots = []
    recurringScheduleForm.maxQuota = 5
    recurringScheduleForm.price = 50
    recurringScheduleForm.status = 'active'
  }
  recurringScheduleFormVisible.value = true
}

const handleSubmitSchedule = () => {
  if (!scheduleForm.date) {
    ElMessage.warning('请选择日期')
    return
  }
  if (!scheduleForm.timeSlotId) {
    ElMessage.warning('请选择时间段')
    return
  }
  
  const timeSlot = timeSlots.find(s => s.id === scheduleForm.timeSlotId)
  
  if (editingSchedule.value) {
    const index = schedules.findIndex(s => s.id === editingSchedule.value.id)
    if (index !== -1) {
      schedules[index].date = scheduleForm.date
      schedules[index].timeSlotId = scheduleForm.timeSlotId
      schedules[index].timeSlot = timeSlot?.time || ''
      schedules[index].period = timeSlot?.period || 'morning'
      schedules[index].maxQuota = scheduleForm.maxQuota
      schedules[index].price = scheduleForm.price
      schedules[index].status = scheduleForm.status
      schedules[index].updateTime = new Date().toLocaleString('zh-CN')
    }
    ElMessage.success('排班已更新')
  } else {
    const userInfo = getUserInfo()
    const newSchedule = {
      id: generateScheduleId(),
      doctorId: currentDoctorId.value,
      doctorName: userInfo?.name || '医生',
      department: userInfo?.department || '',
      date: scheduleForm.date,
      dayOfWeek: new Date(scheduleForm.date).getDay(),
      timeSlotId: scheduleForm.timeSlotId,
      timeSlot: timeSlot?.time || '',
      period: timeSlot?.period || 'morning',
      maxQuota: scheduleForm.maxQuota,
      currentQuota: 0,
      status: scheduleForm.status,
      price: scheduleForm.price,
      createTime: new Date().toLocaleString('zh-CN'),
      updateTime: new Date().toLocaleString('zh-CN')
    }
    schedules.push(newSchedule)
    ElMessage.success('排班已添加')
  }
  
  scheduleFormVisible.value = false
}

const handleSubmitRecurringSchedule = () => {
  if (recurringScheduleForm.dayOfWeek === null) {
    ElMessage.warning('请选择星期')
    return
  }
  if (recurringScheduleForm.timeSlots.length === 0) {
    ElMessage.warning('请选择时间段')
    return
  }
  
  if (editingRecurringSchedule.value) {
    const index = recurringSchedules.findIndex(s => s.id === editingRecurringSchedule.value.id)
    if (index !== -1) {
      recurringSchedules[index].dayOfWeek = recurringScheduleForm.dayOfWeek
      recurringSchedules[index].dayName = getWeekDayName(recurringScheduleForm.dayOfWeek)
      recurringSchedules[index].timeSlots = [...recurringScheduleForm.timeSlots]
      recurringSchedules[index].maxQuota = recurringScheduleForm.maxQuota
      recurringSchedules[index].price = recurringScheduleForm.price
      recurringSchedules[index].status = recurringScheduleForm.status
      recurringSchedules[index].updateTime = new Date().toLocaleString('zh-CN')
    }
    ElMessage.success('周期性排班已更新')
  } else {
    const userInfo = getUserInfo()
    const newSchedule = {
      id: generateRecurringScheduleId(),
      doctorId: currentDoctorId.value,
      doctorName: userInfo?.name || '医生',
      department: userInfo?.department || '',
      dayOfWeek: recurringScheduleForm.dayOfWeek,
      dayName: getWeekDayName(recurringScheduleForm.dayOfWeek),
      timeSlots: [...recurringScheduleForm.timeSlots],
      period: recurringScheduleForm.timeSlots[0] <= 7 ? 'morning' : 'afternoon',
      maxQuota: recurringScheduleForm.maxQuota,
      price: recurringScheduleForm.price,
      status: recurringScheduleForm.status,
      createTime: new Date().toLocaleString('zh-CN'),
      updateTime: new Date().toLocaleString('zh-CN')
    }
    recurringSchedules.push(newSchedule)
    ElMessage.success('周期性排班已添加')
  }
  
  recurringScheduleFormVisible.value = false
}

const handleDeleteSchedule = (schedule) => {
  ElMessageBox.confirm(
    `确定要删除 ${schedule.date} ${schedule.timeSlot} 的排班吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = schedules.findIndex(s => s.id === schedule.id)
    if (index !== -1) {
      schedules.splice(index, 1)
    }
    ElMessage.success('排班已删除')
  }).catch(() => {})
}

const handleDeleteRecurringSchedule = (schedule) => {
  ElMessageBox.confirm(
    `确定要删除每周${schedule.dayName}的周期性排班吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = recurringSchedules.findIndex(s => s.id === schedule.id)
    if (index !== -1) {
      recurringSchedules.splice(index, 1)
    }
    ElMessage.success('周期性排班已删除')
  }).catch(() => {})
}

const handleToggleScheduleStatus = (schedule) => {
  const newStatus = schedule.status === 'active' ? 'inactive' : 'active'
  const index = schedules.findIndex(s => s.id === schedule.id)
  if (index !== -1) {
    schedules[index].status = newStatus
    schedules[index].updateTime = new Date().toLocaleString('zh-CN')
  }
  ElMessage.success(`排班已${newStatus === 'active' ? '启用' : '停用'}`)
}

const handleToggleRecurringScheduleStatus = (schedule) => {
  const newStatus = schedule.status === 'active' ? 'inactive' : 'active'
  const index = recurringSchedules.findIndex(s => s.id === schedule.id)
  if (index !== -1) {
    recurringSchedules[index].status = newStatus
    recurringSchedules[index].updateTime = new Date().toLocaleString('zh-CN')
  }
  ElMessage.success(`周期性排班已${newStatus === 'active' ? '启用' : '停用'}`)
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

const handleSelectDate = (date) => {
  selectedDate.value = date
}

const getTimeSlotById = (id) => {
  return timeSlots.find(s => s.id === id)
}

const getQuotaPercentage = (schedule) => {
  if (schedule.maxQuota === 0) return 0
  return Math.round((schedule.currentQuota / schedule.maxQuota) * 100)
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="doctor-schedule-container">
    <div class="header">
      <div class="header-left">
        <h1 class="page-title">排班管理</h1>
        <p class="page-desc">管理您的出诊时间安排</p>
      </div>
      <div class="header-right">
        <el-radio-group v-model="activeView" size="small">
          <el-radio-button value="calendar">
            <el-icon><Calendar /></el-icon>
            日历视图
          </el-radio-button>
          <el-radio-button value="list">
            <el-icon><List /></el-icon>
            列表视图
          </el-radio-button>
        </el-radio-group>
        <el-button type="primary" @click="handleRefresh" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);">
          <el-icon :size="24" color="#ffffff"><Calendar /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">总排班数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);">
          <el-icon :size="24" color="#ffffff"><Check /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value" style="color: #67c23a">{{ stats.active }}</div>
          <div class="stat-label">可用排班</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #e6a23c 0%, #f0b429 100%);">
          <el-icon :size="24" color="#ffffff"><WarningFilled /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value" style="color: #e6a23c">{{ stats.full }}</div>
          <div class="stat-label">已约满</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);">
          <el-icon :size="24" color="#ffffff"><Clock /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value" style="color: #f56c6c">{{ stats.today }}</div>
          <div class="stat-label">今日排班</div>
        </div>
      </div>
    </div>
    
    <el-tabs v-model="activeTab" class="main-tabs">
      <el-tab-pane label="日常排班" name="daily">
        <div v-if="activeView === 'calendar'" class="calendar-view">
          <div class="date-selector">
            <div class="dates-container">
              <div 
                v-for="dateItem in nextDates.slice(0, 14)" 
                :key="dateItem.date"
                class="date-item"
                :class="{ 
                  'is-selected': selectedDate === dateItem.date,
                  'is-today': dateItem.isToday,
                  'is-weekend': dateItem.isWeekend
                }"
                @click="handleSelectDate(dateItem.date)"
              >
                <div class="date-weekday">{{ dateItem.dayName }}</div>
                <div class="date-day">{{ new Date(dateItem.date).getDate() }}</div>
                <div class="date-count">
                  {{ filteredSchedules.filter(s => s.date === dateItem.date).length }}个
                </div>
              </div>
            </div>
          </div>
          
          <el-card class="schedule-detail-card">
            <template #header>
              <div class="card-header">
                <div class="card-title">
                  <el-icon><Calendar /></el-icon>
                  {{ selectedDate }} 排班详情
                </div>
                <el-button type="primary" @click="openScheduleForm()">
                  <el-icon><Plus /></el-icon>
                  添加排班
                </el-button>
              </div>
            </template>
            
            <div v-if="selectedDateSchedules.length === 0" class="empty-state">
              <el-empty description="该日期暂无排班" />
            </div>
            
            <div v-else class="schedule-list">
              <div 
                v-for="schedule in selectedDateSchedules" 
                :key="schedule.id"
                class="schedule-item"
              >
                <div class="schedule-time">
                  <div class="time-badge">
                    <el-icon><Clock /></el-icon>
                    {{ schedule.timeSlot }}
                  </div>
                  <el-tag :type="getScheduleStatusType(schedule.status)" size="small">
                    {{ getScheduleStatusText(schedule.status) }}
                  </el-tag>
                </div>
                <div class="schedule-info">
                  <div class="info-row">
                    <span class="label">号源数量：</span>
                    <span class="value">{{ schedule.currentQuota }}/{{ schedule.maxQuota }}</span>
                    <el-progress 
                      :percentage="getQuotaPercentage(schedule)" 
                      :status="schedule.currentQuota >= schedule.maxQuota ? 'exception' : 'success'"
                      :stroke-width="10"
                      style="width: 120px; margin-left: 16px;"
                    />
                  </div>
                  <div class="info-row">
                    <span class="label">挂号费：</span>
                    <span class="value price">¥{{ schedule.price }}</span>
                  </div>
                </div>
                <div class="schedule-actions">
                  <el-button type="primary" link size="small" @click="openScheduleForm(schedule)">
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-button 
                    :type="schedule.status === 'active' ? 'warning' : 'success'" 
                    link 
                    size="small"
                    @click="handleToggleScheduleStatus(schedule)"
                  >
                    <el-icon :is="schedule.status === 'active' ? Close : Check" />
                    {{ schedule.status === 'active' ? '停用' : '启用' }}
                  </el-button>
                  <el-button type="danger" link size="small" @click="handleDeleteSchedule(schedule)">
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-button>
                </div>
              </div>
            </div>
          </el-card>
        </div>
        
        <div v-else class="list-view">
          <el-card class="filter-card">
            <el-form :model="searchForm" inline class="filter-form">
              <el-form-item label="日期范围">
                <el-date-picker
                  v-model="searchForm.startDate"
                  type="date"
                  placeholder="开始日期"
                  value-format="YYYY-MM-DD"
                  style="width: 150px"
                />
                <span class="date-separator">至</span>
                <el-date-picker
                  v-model="searchForm.endDate"
                  type="date"
                  placeholder="结束日期"
                  value-format="YYYY-MM-DD"
                  style="width: 150px"
                />
              </el-form-item>
              <el-form-item label="状态">
                <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
                  <el-option 
                    v-for="item in scheduleStatusOptions" 
                    :key="item.value" 
                    :label="item.label" 
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSearch">
                  <el-icon><Search /></el-icon>
                  搜索
                </el-button>
                <el-button @click="handleReset">重置</el-button>
                <el-button type="success" @click="openScheduleForm()">
                  <el-icon><Plus /></el-icon>
                  添加排班
                </el-button>
              </el-form-item>
            </el-form>
          </el-card>
          
          <el-card class="schedule-table-card">
            <el-table :data="filteredSchedules" v-loading="loading" stripe>
              <el-table-column prop="date" label="日期" width="120" />
              <el-table-column label="星期" width="80">
                <template #default="{ row }">
                  {{ getWeekDayName(row.dayOfWeek) }}
                </template>
              </el-table-column>
              <el-table-column prop="timeSlot" label="时间段" width="120" />
              <el-table-column label="号源" width="120">
                <template #default="{ row }">
                  <span :class="{ 'full': row.currentQuota >= row.maxQuota }">
                    {{ row.currentQuota }}/{{ row.maxQuota }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="挂号费" width="100">
                <template #default="{ row }">
                  ¥{{ row.price }}
                </template>
              </el-table-column>
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getScheduleStatusType(row.status)" size="small">
                    {{ getScheduleStatusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" fixed="right">
                <template #default="{ row }">
                  <el-button type="primary" link size="small" @click="openScheduleForm(row)">
                    编辑
                  </el-button>
                  <el-button 
                    :type="row.status === 'active' ? 'warning' : 'success'" 
                    link 
                    size="small"
                    @click="handleToggleScheduleStatus(row)"
                  >
                    {{ row.status === 'active' ? '停用' : '启用' }}
                  </el-button>
                  <el-button type="danger" link size="small" @click="handleDeleteSchedule(row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </div>
      </el-tab-pane>
      
      <el-tab-pane label="周期性排班" name="recurring">
        <div class="recurring-section">
          <div class="section-header">
            <div class="section-title">
              <el-icon><Setting /></el-icon>
              周期性排班设置
            </div>
            <el-button type="primary" @click="openRecurringScheduleForm()">
              <el-icon><Plus /></el-icon>
              添加周期性排班
            </el-button>
          </div>
          
          <div v-if="doctorRecurringSchedules.length === 0" class="empty-state">
            <el-empty description="暂无周期性排班设置" />
          </div>
          
          <div v-else class="recurring-list">
            <div 
              v-for="(schedules, dayOfWeek) in groupedRecurringSchedules" 
              :key="dayOfWeek"
              class="day-group"
            >
              <div class="day-header">
                <div class="day-title">
                  <el-icon><Calendar /></el-icon>
                  每周{{ getWeekDayName(parseInt(dayOfWeek)) }}
                </div>
              </div>
              <div class="day-schedules">
                <div 
                  v-for="schedule in schedules" 
                  :key="schedule.id"
                  class="recurring-item"
                >
                  <div class="schedule-main">
                    <div class="time-slots">
                      <div class="period-label" :class="schedule.period">
                        {{ schedule.period === 'morning' ? '上午' : '下午' }}
                      </div>
                      <div class="slots">
                        <el-tag 
                          v-for="slotId in schedule.timeSlots" 
                          :key="slotId"
                          size="small"
                          type="info"
                        >
                          {{ getTimeSlotById(slotId)?.time }}
                        </el-tag>
                      </div>
                    </div>
                    <div class="schedule-meta">
                      <span class="meta-item">
                        号源：{{ schedule.maxQuota }}人/时段
                      </span>
                      <span class="meta-item">
                        挂号费：¥{{ schedule.price }}
                      </span>
                    </div>
                  </div>
                  <div class="schedule-status-actions">
                    <el-tag :type="getScheduleStatusType(schedule.status)" size="small">
                      {{ getScheduleStatusText(schedule.status) }}
                    </el-tag>
                    <div class="actions">
                      <el-button 
                        type="primary" 
                        link 
                        size="small" 
                        @click="openRecurringScheduleForm(schedule)"
                      >
                        编辑
                      </el-button>
                      <el-button 
                        :type="schedule.status === 'active' ? 'warning' : 'success'" 
                        link 
                        size="small"
                        @click="handleToggleRecurringScheduleStatus(schedule)"
                      >
                        {{ schedule.status === 'active' ? '停用' : '启用' }}
                      </el-button>
                      <el-button 
                        type="danger" 
                        link 
                        size="small" 
                        @click="handleDeleteRecurringSchedule(schedule)"
                      >
                        删除
                      </el-button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
    
    <el-dialog
      v-model="scheduleFormVisible"
      :title="editingSchedule ? '编辑排班' : '添加排班'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form :model="scheduleForm" label-width="100px">
        <el-form-item label="日期" required>
          <el-date-picker
            v-model="scheduleForm.date"
            type="date"
            placeholder="请选择日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="时间段" required>
          <div class="time-slots-selector">
            <div v-if="morningSlots.length > 0" class="time-section">
              <div class="section-label">上午</div>
              <div class="slots-grid">
                <div 
                  v-for="slot in morningSlots" 
                  :key="slot.id"
                  class="slot-item"
                  :class="{ 'is-selected': scheduleForm.timeSlotId === slot.id }"
                  @click="scheduleForm.timeSlotId = slot.id"
                >
                  {{ slot.time }}
                </div>
              </div>
            </div>
            <div v-if="afternoonSlots.length > 0" class="time-section">
              <div class="section-label">下午</div>
              <div class="slots-grid">
                <div 
                  v-for="slot in afternoonSlots" 
                  :key="slot.id"
                  class="slot-item"
                  :class="{ 'is-selected': scheduleForm.timeSlotId === slot.id }"
                  @click="scheduleForm.timeSlotId = slot.id"
                >
                  {{ slot.time }}
                </div>
              </div>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="号源数量">
          <el-input-number v-model="scheduleForm.maxQuota" :min="1" :max="50" />
        </el-form-item>
        <el-form-item label="挂号费(元)">
          <el-input-number v-model="scheduleForm.price" :min="0" :max="1000" :precision="2" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="scheduleForm.status" style="width: 150px">
            <el-option 
              v-for="item in scheduleStatusOptions.filter(s => s.value !== 'full' && s.value !== 'cancelled')" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="scheduleFormVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitSchedule">
            {{ editingSchedule ? '保存' : '添加' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="recurringScheduleFormVisible"
      :title="editingRecurringSchedule ? '编辑周期性排班' : '添加周期性排班'"
      width="550px"
      :close-on-click-modal="false"
    >
      <el-form :model="recurringScheduleForm" label-width="100px">
        <el-form-item label="星期" required>
          <el-select v-model="recurringScheduleForm.dayOfWeek" placeholder="请选择星期" style="width: 150px">
            <el-option 
              v-for="day in weekDays" 
              :key="day.value" 
              :label="day.name" 
              :value="day.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="时间段" required>
          <div class="time-slots-selector">
            <div v-if="morningSlots.length > 0" class="time-section">
              <div class="section-label">上午</div>
              <div class="slots-grid">
                <div 
                  v-for="slot in morningSlots" 
                  :key="slot.id"
                  class="slot-item"
                  :class="{ 'is-selected': recurringScheduleForm.timeSlots.includes(slot.id) }"
                  @click="toggleTimeSlot(slot.id)"
                >
                  {{ slot.time }}
                </div>
              </div>
            </div>
            <div v-if="afternoonSlots.length > 0" class="time-section">
              <div class="section-label">下午</div>
              <div class="slots-grid">
                <div 
                  v-for="slot in afternoonSlots" 
                  :key="slot.id"
                  class="slot-item"
                  :class="{ 'is-selected': recurringScheduleForm.timeSlots.includes(slot.id) }"
                  @click="toggleTimeSlot(slot.id)"
                >
                  {{ slot.time }}
                </div>
              </div>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="号源数量">
          <el-input-number v-model="recurringScheduleForm.maxQuota" :min="1" :max="50" />
        </el-form-item>
        <el-form-item label="挂号费(元)">
          <el-input-number v-model="recurringScheduleForm.price" :min="0" :max="1000" :precision="2" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="recurringScheduleForm.status" style="width: 150px">
            <el-option 
              v-for="item in scheduleStatusOptions.filter(s => s.value !== 'full' && s.value !== 'cancelled')" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="recurringScheduleFormVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitRecurringSchedule">
            {{ editingRecurringSchedule ? '保存' : '添加' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  methods: {
    toggleTimeSlot(slotId) {
      const index = this.recurringScheduleForm.timeSlots.indexOf(slotId)
      if (index > -1) {
        this.recurringScheduleForm.timeSlots.splice(index, 1)
      } else {
        this.recurringScheduleForm.timeSlots.push(slotId)
      }
    }
  }
}
</script>

<style scoped>
.doctor-schedule-container {
  min-height: 100vh;
  background: #f5f7fa;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-left {
  display: flex;
  flex-direction: column;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-desc {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.header-right {
  display: flex;
  gap: 12px;
  align-items: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.main-tabs {
  background: #ffffff;
  border-radius: 12px;
  padding: 0 20px;
}

.main-tabs :deep(.el-tabs__header) {
  margin: 0;
}

.main-tabs :deep(.el-tabs__nav-wrap::after) {
  display: none;
}

.calendar-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.date-selector {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.dates-container {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 8px 0;
}

.date-item {
  flex-shrink: 0;
  width: 80px;
  padding: 16px 12px;
  background: #f5f7fa;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.date-item:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.date-item.is-selected {
  border-color: #409eff;
  background: #409eff;
  color: #ffffff;
}

.date-item.is-today {
  border-color: #67c23a;
}

.date-item.is-today.is-selected {
  border-color: #67c23a;
  background: #67c23a;
}

.date-item.is-weekend {
  background: #fff0f0;
}

.date-item.is-weekend.is-selected {
  background: #f56c6c;
  border-color: #f56c6c;
}

.date-weekday {
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 4px;
}

.date-day {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 4px;
}

.date-count {
  font-size: 11px;
  opacity: 0.8;
}

.schedule-detail-card,
.filter-card,
.schedule-table-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.empty-state {
  padding: 40px;
}

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.schedule-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 12px;
  transition: all 0.3s ease;
}

.schedule-item:hover {
  background: #ecf5ff;
}

.schedule-time {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-start;
}

.time-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #ffffff;
  border-radius: 8px;
  font-weight: 600;
}

.schedule-info {
  flex: 1;
  margin: 0 24px;
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-row .label {
  font-size: 14px;
  color: #909399;
  margin-right: 8px;
}

.info-row .value {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.info-row .price {
  color: #f56c6c;
}

.schedule-actions {
  display: flex;
  gap: 8px;
}

.list-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.date-separator {
  padding: 0 8px;
  color: #909399;
}

.full {
  color: #f56c6c;
  font-weight: 600;
}

.recurring-section {
  padding: 20px 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.recurring-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.day-group {
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.day-header {
  padding: 16px 20px;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.day-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
}

.day-schedules {
  padding: 16px 20px;
}

.recurring-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 12px;
}

.recurring-item:last-child {
  margin-bottom: 0;
}

.schedule-main {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.time-slots {
  display: flex;
  align-items: center;
  gap: 16px;
}

.period-label {
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
}

.period-label.morning {
  background: #ecf5ff;
  color: #409eff;
}

.period-label.afternoon {
  background: #fdf6ec;
  color: #e6a23c;
}

.slots {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.schedule-meta {
  display: flex;
  gap: 24px;
  font-size: 14px;
  color: #606266;
}

.meta-item {
  display: flex;
  align-items: center;
}

.schedule-status-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-end;
}

.actions {
  display: flex;
  gap: 8px;
}

.time-slots-selector {
  width: 100%;
}

.time-section {
  margin-bottom: 16px;
}

.time-section:last-child {
  margin-bottom: 0;
}

.section-label {
  font-size: 14px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 8px;
}

.slots-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 8px;
}

.slot-item {
  padding: 10px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  font-size: 14px;
}

.slot-item:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.slot-item.is-selected {
  border-color: #409eff;
  background: #409eff;
  color: #ffffff;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-right {
    width: 100%;
    flex-direction: column;
  }
  
  .header-right .el-radio-group {
    width: 100%;
  }
  
  .header-right .el-button {
    width: 100%;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stat-card {
    padding: 16px;
  }
  
  .stat-icon {
    width: 48px;
    height: 48px;
  }
  
  .stat-value {
    font-size: 24px;
  }
  
  .filter-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-form :deep(.el-form-item) {
    margin-right: 0;
  }
  
  .schedule-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .schedule-info {
    margin: 0;
    width: 100%;
  }
  
  .schedule-actions {
    width: 100%;
    justify-content: flex-end;
  }
  
  .recurring-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .schedule-status-actions {
    width: 100%;
    align-items: flex-start;
  }
  
  .actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
