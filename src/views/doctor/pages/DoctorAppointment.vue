<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Document,
  Edit,
  Check,
  InfoFilled,
  Refresh
} from '@element-plus/icons-vue'
import { 
  appointments, 
  departments,
  doctors,
  timeSlots,
  appointmentStatusOptions,
  getAppointmentStatusText,
  getAppointmentStatusType,
  getDepartmentName,
  getDoctorById
} from '../../../utils/appointmentData'
import { getUserInfo } from '../../../utils/auth'
import { messages } from '../../../utils/messageData'

const loading = ref(false)
const detailVisible = ref(false)
const rescheduleVisible = ref(false)
const selectedAppointment = ref(null)
const currentDoctorId = ref(null)

const searchForm = reactive({
  status: '',
  startDate: '',
  endDate: '',
  keyword: ''
})

const activeTab = ref('all')

const rescheduleForm = reactive({
  appointmentDate: '',
  timeSlotId: null
})

const statusOptions = [
  { label: '全部', value: '' },
  ...appointmentStatusOptions
]

const filteredAppointments = computed(() => {
  let result = [...appointments]
  
  if (currentDoctorId.value) {
    result = result.filter(a => a.doctorId === currentDoctorId.value)
  }
  
  if (activeTab.value !== 'all') {
    result = result.filter(a => a.status === activeTab.value)
  }
  
  if (searchForm.status) {
    result = result.filter(a => a.status === searchForm.status)
  }
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(a => 
      a.patientName.toLowerCase().includes(keyword) ||
      a.orderNo.toLowerCase().includes(keyword) ||
      a.patientPhone.includes(keyword)
    )
  }
  
  if (searchForm.startDate) {
    result = result.filter(a => a.appointmentDate >= searchForm.startDate)
  }
  if (searchForm.endDate) {
    result = result.filter(a => a.appointmentDate <= searchForm.endDate)
  }
  
  return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
})

const stats = computed(() => {
  const doctorAppointments = currentDoctorId.value 
    ? appointments.filter(a => a.doctorId === currentDoctorId.value)
    : []
  
  return {
    total: doctorAppointments.length,
    pending: doctorAppointments.filter(a => a.status === 'pending').length,
    confirmed: doctorAppointments.filter(a => a.status === 'confirmed').length,
    completed: doctorAppointments.filter(a => a.status === 'completed').length,
    cancelled: doctorAppointments.filter(a => a.status === 'cancelled').length,
    missed: doctorAppointments.filter(a => a.status === 'missed').length
  }
})

const currentDoctor = computed(() => {
  if (!currentDoctorId.value) return null
  return getDoctorById(currentDoctorId.value)
})

const availableDates = computed(() => {
  const dates = []
  const today = new Date()
  
  for (let i = 0; i < 14; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    
    const dayOfWeek = date.getDay()
    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    
    const isWorkDay = currentDoctor.value?.workingDays.includes(dayOfWeek)
    
    dates.push({
      value: date.toISOString().slice(0, 10),
      label: `${date.getMonth() + 1}月${date.getDate()}日`,
      weekday: dayNames[dayOfWeek],
      dayOfWeek: dayOfWeek,
      available: isWorkDay !== false
    })
  }
  
  return dates
})

const availableTimeSlots = computed(() => {
  const doctor = currentDoctor.value
  if (!doctor) {
    return timeSlots
  }
  
  const selectedDate = rescheduleForm.appointmentDate
  if (selectedDate) {
    const date = new Date(selectedDate)
    const dayOfWeek = date.getDay()
    if (!doctor.workingDays.includes(dayOfWeek)) {
      return []
    }
  }
  
  return timeSlots.filter(slot => doctor.availableSlots.includes(slot.id))
})

const morningSlots = computed(() => {
  return availableTimeSlots.value.filter(s => s.period === 'morning')
})

const afternoonSlots = computed(() => {
  return availableTimeSlots.value.filter(s => s.period === 'afternoon')
})

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 300)
}

const handleReset = () => {
  searchForm.status = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  searchForm.keyword = ''
  handleSearch()
}

const handleViewDetail = (row) => {
  selectedAppointment.value = row
  detailVisible.value = true
}

const handleConfirmAppointment = (row) => {
  if (row.status !== 'pending') {
    ElMessage.warning('当前状态不可确认')
    return
  }
  
  ElMessageBox.confirm(
    `确认接受预约 "${row.orderNo}" 吗？`,
    '确认预约',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    }
  ).then(() => {
    const index = appointments.findIndex(a => a.id === row.id)
    if (index !== -1) {
      appointments[index].status = 'confirmed'
      appointments[index].updateTime = new Date().toLocaleString('zh-CN')
      
      messages.push({
        id: Date.now(),
        userId: row.userId,
        type: 'appointment_confirmation',
        title: '预约已确认',
        content: `您的预约 ${row.orderNo} 已被医生确认，请按时就诊。就诊时间：${row.appointmentDate} ${row.timeSlot}`,
        read: false,
        createTime: new Date().toLocaleString('zh-CN')
      })
    }
    ElMessage.success('预约已确认')
  }).catch(() => {})
}

const handleReschedule = (row) => {
  if (row.status === 'completed' || row.status === 'cancelled' || row.status === 'missed') {
    ElMessage.warning('当前状态不可调整时间')
    return
  }
  
  selectedAppointment.value = row
  rescheduleForm.appointmentDate = row.appointmentDate
  rescheduleForm.timeSlotId = row.timeSlotId
  rescheduleVisible.value = true
}

const handleSubmitReschedule = async () => {
  if (!rescheduleForm.appointmentDate) {
    ElMessage.warning('请选择就诊日期')
    return
  }
  if (!rescheduleForm.timeSlotId) {
    ElMessage.warning('请选择就诊时段')
    return
  }
  
  const newTimeSlot = timeSlots.find(s => s.id === rescheduleForm.timeSlotId)
  
  ElMessageBox.confirm(
    `确认调整预约时间吗？\n新时间：${rescheduleForm.appointmentDate} ${newTimeSlot?.time}`,
    '调整确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    if (selectedAppointment.value) {
      const index = appointments.findIndex(a => a.id === selectedAppointment.value.id)
      if (index !== -1) {
        const oldDate = appointments[index].appointmentDate
        const oldTimeSlot = appointments[index].timeSlot
        
        appointments[index].appointmentDate = rescheduleForm.appointmentDate
        appointments[index].timeSlotId = rescheduleForm.timeSlotId
        appointments[index].timeSlot = newTimeSlot?.time || ''
        appointments[index].updateTime = new Date().toLocaleString('zh-CN')
        
        messages.push({
          id: Date.now(),
          userId: selectedAppointment.value.userId,
          type: 'appointment_reschedule',
          title: '预约时间已调整',
          content: `您的预约 ${selectedAppointment.value.orderNo} 时间已调整。\n原时间：${oldDate} ${oldTimeSlot}\n新时间：${rescheduleForm.appointmentDate} ${newTimeSlot?.time}`,
          read: false,
          createTime: new Date().toLocaleString('zh-CN')
        })
        
        ElMessage.success('预约时间已调整，已通知患者')
        rescheduleVisible.value = false
      }
    }
  }).catch(() => {})
}

const handleCompleteAppointment = (row) => {
  if (row.status !== 'confirmed') {
    ElMessage.warning('当前状态不可标记为已完成')
    return
  }
  
  ElMessageBox.confirm(
    `确认标记预约 "${row.orderNo}" 为已完成吗？`,
    '完成确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    }
  ).then(() => {
    const index = appointments.findIndex(a => a.id === row.id)
    if (index !== -1) {
      appointments[index].status = 'completed'
      appointments[index].updateTime = new Date().toLocaleString('zh-CN')
    }
    ElMessage.success('预约已标记为完成')
  }).catch(() => {})
}

const getStatusColor = (status) => {
  const colors = {
    pending: '#e6a23c',
    confirmed: '#409eff',
    completed: '#67c23a',
    cancelled: '#909399',
    missed: '#f56c6c'
  }
  return colors[status] || '#909399'
}

const canReschedule = (status) => {
  return status === 'pending' || status === 'confirmed'
}

const canConfirm = (status) => {
  return status === 'pending'
}

const canComplete = (status) => {
  return status === 'confirmed'
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="doctor-appointment-container">
    <div class="header">
      <div class="header-left">
        <h1 class="page-title">预约管理</h1>
        <p class="page-desc">查看和管理您名下的所有预约挂号</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="handleSearch">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">{{ stats.total }}</div>
        <div class="stat-label">全部预约</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color: #e6a23c">{{ stats.pending }}</div>
        <div class="stat-label">待确认</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color: #409eff">{{ stats.confirmed }}</div>
        <div class="stat-label">已确认</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color: #67c23a">{{ stats.completed }}</div>
        <div class="stat-label">已完成</div>
      </div>
    </div>
    
    <el-card class="filter-card">
      <el-form :model="searchForm" inline class="filter-form">
        <el-form-item label="状态">
          <el-select 
            v-model="searchForm.status" 
            placeholder="请选择状态" 
            clearable
            style="width: 140px"
          >
            <el-option 
              v-for="item in statusOptions" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="预约日期">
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
        <el-form-item label="搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索患者姓名、订单号、手机号"
            :prefix-icon="Search"
            clearable
            style="width: 220px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-card class="tabs-card">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="全部" name="all" />
        <el-tab-pane :label="`待确认 (${stats.pending})`" name="pending" />
        <el-tab-pane :label="`已确认 (${stats.confirmed})`" name="confirmed" />
        <el-tab-pane :label="`已完成 (${stats.completed})`" name="completed" />
        <el-tab-pane :label="`已取消 (${stats.cancelled})`" name="cancelled" />
        <el-tab-pane :label="`爽约 (${stats.missed})`" name="missed" />
      </el-tabs>
    </el-card>
    
    <div class="appointments-list">
      <div 
        v-for="appointment in filteredAppointments" 
        :key="appointment.id"
        class="appointment-card"
      >
        <div class="card-header">
          <div class="order-info">
            <span class="order-no">{{ appointment.orderNo }}</span>
            <el-tag :type="getAppointmentStatusType(appointment.status)" size="small">
              {{ getAppointmentStatusText(appointment.status) }}
            </el-tag>
          </div>
          <div class="create-time">{{ appointment.createTime }}</div>
        </div>
        
        <div class="card-body">
          <div class="info-section">
            <div class="info-item">
              <el-icon color="#409eff"><User /></el-icon>
              <div class="info-content">
                <div class="label">患者</div>
                <div class="value">
                  {{ appointment.patientName }}
                  <span class="sub-info">{{ appointment.patientGender }} / {{ appointment.patientAge }}岁</span>
                </div>
              </div>
            </div>
            <div class="info-item">
              <el-icon color="#67c23a"><Calendar /></el-icon>
              <div class="info-content">
                <div class="label">就诊时间</div>
                <div class="value">
                  {{ appointment.appointmentDate }}
                  <span class="sub-info">{{ appointment.timeSlot }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="info-section">
            <div class="info-item">
              <el-icon color="#e6a23c"><Document /></el-icon>
              <div class="info-content">
                <div class="label">就诊科室</div>
                <div class="value">{{ getDepartmentName(appointment.department) }}</div>
              </div>
            </div>
            <div class="info-item">
              <el-icon color="#f56c6c"><Phone /></el-icon>
              <div class="info-content">
                <div class="label">联系电话</div>
                <div class="value">{{ appointment.patientPhone }}</div>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="appointment.symptoms" class="symptoms-section">
          <div class="symptoms-label">症状描述：</div>
          <div class="symptoms-text">{{ appointment.symptoms }}</div>
        </div>
        
        <div class="card-footer">
          <div class="footer-left">
            <template v-if="appointment.status === 'pending'">
              <el-icon color="#e6a23c"><InfoFilled /></el-icon>
              <span class="tip">等待您确认</span>
            </template>
            <template v-else-if="appointment.status === 'confirmed'">
              <el-icon color="#67c23a"><InfoFilled /></el-icon>
              <span class="tip">请按时接诊</span>
            </template>
            <template v-else-if="appointment.status === 'completed'">
              <el-icon color="#67c23a"><InfoFilled /></el-icon>
              <span class="tip">已完成接诊</span>
            </template>
            <template v-else-if="appointment.status === 'cancelled'">
              <el-icon color="#909399"><InfoFilled /></el-icon>
              <span class="tip">预约已取消</span>
            </template>
            <template v-else-if="appointment.status === 'missed'">
              <el-icon color="#f56c6c"><InfoFilled /></el-icon>
              <span class="tip">患者爽约</span>
            </template>
          </div>
          <div class="footer-right">
            <el-button type="primary" link size="small" @click="handleViewDetail(appointment)">
              查看详情
            </el-button>
            <el-button 
              v-if="canConfirm(appointment.status)"
              type="success" 
              link 
              size="small"
              @click="handleConfirmAppointment(appointment)"
            >
              <el-icon><Check /></el-icon>
              确认预约
            </el-button>
            <el-button 
              v-if="canReschedule(appointment.status)"
              type="warning" 
              link 
              size="small"
              @click="handleReschedule(appointment)"
            >
              <el-icon><Edit /></el-icon>
              调整时间
            </el-button>
            <el-button 
              v-if="canComplete(appointment.status)"
              type="primary" 
              link 
              size="small"
              @click="handleCompleteAppointment(appointment)"
            >
              标记完成
            </el-button>
          </div>
        </div>
      </div>
      
      <div v-if="filteredAppointments.length === 0" class="empty-list">
        <el-empty description="暂无预约记录" />
      </div>
    </div>
    
    <el-dialog
      v-model="detailVisible"
      title="预约详情"
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedAppointment" class="detail-content">
        <div class="detail-section">
          <div class="section-title">预约信息</div>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单号">
              {{ selectedAppointment.orderNo }}
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getAppointmentStatusType(selectedAppointment.status)">
                {{ getAppointmentStatusText(selectedAppointment.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ selectedAppointment.createTime }}
            </el-descriptions-item>
            <el-descriptions-item label="更新时间">
              {{ selectedAppointment.updateTime }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="detail-section">
          <div class="section-title">就诊信息</div>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="就诊医生">
              {{ selectedAppointment.doctorName }}
            </el-descriptions-item>
            <el-descriptions-item label="所属科室">
              {{ getDepartmentName(selectedAppointment.department) }}
            </el-descriptions-item>
            <el-descriptions-item label="就诊日期">
              {{ selectedAppointment.appointmentDate }}
            </el-descriptions-item>
            <el-descriptions-item label="就诊时段">
              {{ selectedAppointment.timeSlot }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="detail-section">
          <div class="section-title">患者信息</div>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="患者姓名">
              {{ selectedAppointment.patientName }}
            </el-descriptions-item>
            <el-descriptions-item label="联系电话">
              {{ selectedAppointment.patientPhone }}
            </el-descriptions-item>
            <el-descriptions-item label="身份证号">
              {{ selectedAppointment.patientIdCard }}
            </el-descriptions-item>
            <el-descriptions-item label="性别/年龄">
              {{ selectedAppointment.patientGender }} / {{ selectedAppointment.patientAge }}岁
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div v-if="selectedAppointment.symptoms" class="detail-section">
          <div class="section-title">症状描述</div>
          <el-card class="symptoms-card">
            {{ selectedAppointment.symptoms }}
          </el-card>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button 
            v-if="selectedAppointment && canConfirm(selectedAppointment.status)"
            type="success"
            @click="handleConfirmAppointment(selectedAppointment); detailVisible = false"
          >
            确认预约
          </el-button>
          <el-button 
            v-if="selectedAppointment && canReschedule(selectedAppointment.status)"
            type="warning"
            @click="handleReschedule(selectedAppointment); detailVisible = false"
          >
            调整时间
          </el-button>
          <el-button @click="detailVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="rescheduleVisible"
      title="调整预约时间"
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedAppointment" class="reschedule-content">
        <div class="current-info">
          <div class="info-label">当前预约时间：</div>
          <div class="info-value">
            <el-tag type="info" size="large">
              {{ selectedAppointment.appointmentDate }} {{ selectedAppointment.timeSlot }}
            </el-tag>
          </div>
        </div>
        
        <el-divider />
        
        <el-form :model="rescheduleForm" label-width="100px">
          <el-form-item label="选择日期" required>
            <div class="date-list">
              <div 
                v-for="date in availableDates" 
                :key="date.value"
                class="date-item"
                :class="{ 
                  'is-selected': rescheduleForm.appointmentDate === date.value,
                  'is-disabled': !date.available
                }"
                @click="date.available && (rescheduleForm.appointmentDate = date.value)"
              >
                <div class="date-label">{{ date.label }}</div>
                <div class="date-weekday">{{ date.weekday }}</div>
                <div v-if="!date.available" class="date-status">休</div>
              </div>
            </div>
          </el-form-item>
          
          <el-form-item label="选择时段" required>
            <div v-if="availableTimeSlots.length === 0" class="empty-slots">
              <el-empty description="该日期暂无可预约时段" />
            </div>
            
            <div v-else>
              <div v-if="morningSlots.length > 0" class="time-section">
                <div class="section-title">上午</div>
                <div class="time-grid">
                  <div 
                    v-for="slot in morningSlots" 
                    :key="slot.id"
                    class="time-item"
                    :class="{ 'is-selected': rescheduleForm.timeSlotId === slot.id }"
                    @click="rescheduleForm.timeSlotId = slot.id"
                  >
                    <span class="time">{{ slot.time }}</span>
                  </div>
                </div>
              </div>
              
              <div v-if="afternoonSlots.length > 0" class="time-section">
                <div class="section-title">下午</div>
                <div class="time-grid">
                  <div 
                    v-for="slot in afternoonSlots" 
                    :key="slot.id"
                    class="time-item"
                    :class="{ 'is-selected': rescheduleForm.timeSlotId === slot.id }"
                    @click="rescheduleForm.timeSlotId = slot.id"
                  >
                    <span class="time">{{ slot.time }}</span>
                  </div>
                </div>
              </div>
            </div>
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="rescheduleVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitReschedule">
            确认调整
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.doctor-appointment-container {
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
  text-align: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  border-left: 4px solid #0077b6;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 8px;
}

.filter-card,
.tabs-card {
  border-radius: 12px;
  margin-bottom: 16px;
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

.appointments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.appointment-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.order-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.order-no {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.create-time {
  font-size: 13px;
  color: #909399;
}

.card-body {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 16px 0;
}

.info-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.info-item .el-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

.info-content {
  flex: 1;
  min-width: 0;
}

.info-content .label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 4px;
}

.info-content .value {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}

.info-content .sub-info {
  font-size: 13px;
  color: #606266;
  margin-left: 8px;
}

.symptoms-section {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 16px;
}

.symptoms-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.symptoms-text {
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tip {
  font-size: 13px;
  color: #606266;
}

.footer-right {
  display: flex;
  gap: 8px;
}

.empty-list {
  padding: 60px 20px;
  text-align: center;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section .section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.symptoms-card {
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.reschedule-content {
  padding: 10px 0;
}

.current-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.info-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.date-list {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 8px 0;
}

.date-item {
  flex-shrink: 0;
  width: 100px;
  padding: 16px 12px;
  background: #f5f7fa;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  position: relative;
}

.date-item:hover:not(.is-disabled) {
  border-color: #0077b6;
  background: #ecf5ff;
}

.date-item.is-selected {
  border-color: #0077b6;
  background: #0077b6;
  color: #ffffff;
}

.date-item.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.date-label {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.date-weekday {
  font-size: 13px;
}

.date-status {
  position: absolute;
  top: 4px;
  right: 4px;
  font-size: 12px;
  color: #909399;
  background: #f4f4f5;
  padding: 2px 6px;
  border-radius: 4px;
}

.time-section {
  margin-bottom: 24px;
}

.time-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.time-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
}

.time-item {
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.time-item:hover {
  border-color: #0077b6;
  background: #ecf5ff;
}

.time-item.is-selected {
  border-color: #0077b6;
  background: #0077b6;
  color: #ffffff;
}

.time {
  font-size: 14px;
  font-weight: 500;
}

.empty-slots {
  padding: 40px;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-right {
    width: 100%;
  }
  
  .header-right .el-button {
    width: 100%;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .filter-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-form :deep(.el-form-item) {
    margin-right: 0;
  }
  
  .card-body {
    grid-template-columns: 1fr;
  }
  
  .card-footer {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .footer-right {
    width: 100%;
    justify-content: flex-end;
    flex-wrap: wrap;
  }
}
</style>
