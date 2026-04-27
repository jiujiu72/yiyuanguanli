<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Timer, 
  User, 
  Phone, 
  ArrowRight,
  ArrowLeft,
  Check,
  InfoFilled,
  Refresh
} from '@element-plus/icons-vue'
import { 
  appointments, 
  doctors,
  getAppointmentStatusText,
  getAppointmentStatusType,
  getDoctorById
} from '../../../utils/appointmentData'
import { getUserInfo } from '../../../utils/auth'

const loading = ref(false)
const currentDoctorId = ref(null)

const queueForm = reactive({
  date: new Date().toISOString().slice(0, 10)
})

const currentQueueNumber = ref(1)
const callingVisible = ref(false)
const callingPatient = ref(null)

const currentDoctor = computed(() => {
  if (!currentDoctorId.value) return null
  return getDoctorById(currentDoctorId.value)
})

const todayAppointments = computed(() => {
  const doctorAppointments = currentDoctorId.value 
    ? appointments.filter(a => a.doctorId === currentDoctorId.value && a.appointmentDate === queueForm.date)
    : []
  
  return doctorAppointments
    .filter(a => a.status === 'confirmed' || a.status === 'completed')
    .sort((a, b) => {
      const timeA = a.timeSlot.split('-')[0]
      const timeB = b.timeSlot.split('-')[0]
      return timeA.localeCompare(timeB)
    })
})

const waitingList = computed(() => {
  return todayAppointments.value.filter(a => a.status === 'confirmed')
})

const completedList = computed(() => {
  return todayAppointments.value.filter(a => a.status === 'completed')
})

const currentCalling = computed(() => {
  if (waitingList.value.length === 0) return null
  return waitingList.value[0]
})

const nextInQueue = computed(() => {
  if (waitingList.value.length <= 1) return null
  return waitingList.value[1]
})

const stats = computed(() => {
  return {
    total: todayAppointments.value.length,
    waiting: waitingList.value.length,
    completed: completedList.value.length,
    current: currentCalling.value ? currentQueueNumber.value : 0
  }
})

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

const handleCallNext = () => {
  if (!currentCalling.value) {
    ElMessage.warning('当前没有等待中的患者')
    return
  }
  
  callingPatient.value = currentCalling.value
  callingVisible.value = true
  
  ElMessage.success(`正在叫号：${currentQueueNumber.value}号 - ${currentCalling.value.patientName}`)
}

const handleConfirmComplete = () => {
  if (!currentCalling.value) {
    ElMessage.warning('当前没有正在叫号的患者')
    return
  }
  
  ElMessageBox.confirm(
    `确认 ${currentCalling.value.patientName} 患者已完成就诊？`,
    '完成确认',
    {
      confirmButtonText: '确认完成',
      cancelButtonText: '取消',
      type: 'success'
    }
  ).then(() => {
    const index = appointments.findIndex(a => a.id === currentCalling.value.id)
    if (index !== -1) {
      appointments[index].status = 'completed'
      appointments[index].updateTime = new Date().toLocaleString('zh-CN')
    }
    
    currentQueueNumber.value++
    callingVisible.value = false
    callingPatient.value = null
    
    ElMessage.success('患者就诊已完成')
  }).catch(() => {})
}

const handleSkip = () => {
  if (!currentCalling.value) {
    ElMessage.warning('当前没有正在叫号的患者')
    return
  }
  
  ElMessageBox.confirm(
    `跳过当前患者 ${currentCalling.value.patientName}，叫下一位？`,
    '跳过确认',
    {
      confirmButtonText: '确认跳过',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    if (waitingList.value.length > 1) {
      const firstPatient = waitingList.value[0]
      const firstIndex = appointments.findIndex(a => a.id === firstPatient.id)
      
      for (let i = 0; i < waitingList.value.length - 1; i++) {
        const current = appointments.findIndex(a => a.id === waitingList.value[i].id)
        const next = appointments.findIndex(a => a.id === waitingList.value[i + 1].id)
        
        if (current !== -1 && next !== -1) {
          const tempTimeSlot = appointments[current].timeSlot
          const tempTimeSlotId = appointments[current].timeSlotId
          
          appointments[current].timeSlot = appointments[next].timeSlot
          appointments[current].timeSlotId = appointments[next].timeSlotId
          
          appointments[next].timeSlot = tempTimeSlot
          appointments[next].timeSlotId = tempTimeSlotId
        }
      }
    }
    
    ElMessage.success('已跳过当前患者')
  }).catch(() => {})
}

const handleViewPatient = (patient) => {
  ElMessage.info(`查看患者详情：${patient.patientName}`)
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="doctor-queue-container">
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">排号管理</h1>
        <p class="page-desc">管理今日就诊患者的叫号顺序</p>
      </div>
      <div class="header-right">
        <el-date-picker
          v-model="queueForm.date"
          type="date"
          placeholder="选择日期"
          value-format="YYYY-MM-DD"
          style="width: 150px"
        />
        <el-button type="primary" :loading="loading" @click="handleRefresh">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);">
          <el-icon :size="24" color="#ffffff"><Timer /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.current || '-' }}</div>
          <div class="stat-label">当前叫号</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%);">
          <el-icon :size="24" color="#ffffff"><User /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.waiting }}</div>
          <div class="stat-label">等待中</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);">
          <el-icon :size="24" color="#ffffff"><Check /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.completed }}</div>
          <div class="stat-label">已完成</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
          <el-icon :size="24" color="#ffffff"><Document /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">今日总数</div>
        </div>
      </div>
    </div>
    
    <div class="content-grid">
      <div class="main-section">
        <el-card class="current-calling-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">当前叫号</span>
              <el-tag v-if="callingVisible" type="danger" effect="dark" class="calling-tag">
                <span class="pulse-dot"></span>
                正在叫号
              </el-tag>
              <el-tag v-else type="info" effect="light">
                等待叫号
              </el-tag>
            </div>
          </template>
          
          <div v-if="currentCalling" class="calling-content">
            <div class="queue-number-display">
              <div class="number-label">当前号数</div>
              <div class="number-value">{{ currentQueueNumber }}</div>
            </div>
            
            <div class="patient-info-display">
              <el-avatar :size="80" class="patient-avatar">
                <el-icon :size="40"><User /></el-icon>
              </el-avatar>
              <div class="patient-details">
                <div class="patient-name">{{ currentCalling.patientName }}</div>
                <div class="patient-meta">
                  <span>{{ currentCalling.patientGender }} / {{ currentCalling.patientAge }}岁</span>
                </div>
                <div class="patient-contact">
                  <el-icon :size="14" color="#64748b"><Phone /></el-icon>
                  <span>{{ currentCalling.patientPhone }}</span>
                </div>
                <div class="appointment-time">
                  <el-icon :size="14" color="#64748b"><Timer /></el-icon>
                  <span>预约时段：{{ currentCalling.timeSlot }}</span>
                </div>
              </div>
            </div>
            
            <div v-if="currentCalling.symptoms" class="symptoms-section">
              <div class="symptoms-label">
                <el-icon :size="14" color="#64748b"><InfoFilled /></el-icon>
                <span>症状描述</span>
              </div>
              <div class="symptoms-text">{{ currentCalling.symptoms }}</div>
            </div>
            
            <div class="action-buttons">
              <el-button 
                type="primary" 
                size="large" 
                class="call-btn"
                @click="handleCallNext"
                :disabled="callingVisible"
              >
                <el-icon><ArrowRight /></el-icon>
                叫号
              </el-button>
              <el-button 
                type="success" 
                size="large" 
                class="complete-btn"
                @click="handleConfirmComplete"
                :disabled="!callingVisible"
              >
                <el-icon><Check /></el-icon>
                完成就诊
              </el-button>
              <el-button 
                type="warning" 
                size="large" 
                class="skip-btn"
                @click="handleSkip"
                :disabled="!callingVisible || waitingList.length <= 1"
              >
                <el-icon><ArrowRight /></el-icon>
                跳过
              </el-button>
            </div>
          </div>
          
          <div v-else class="empty-calling">
            <el-empty description="今日暂无等待就诊的患者" />
          </div>
        </el-card>
        
        <el-card class="next-patient-card" v-if="nextInQueue">
          <template #header>
            <div class="card-header">
              <span class="card-title">下一位患者</span>
              <el-tag type="warning" effect="light">候诊中</el-tag>
            </div>
          </template>
          
          <div class="next-patient-content">
            <el-avatar :size="56" class="next-avatar">
              <el-icon :size="28"><User /></el-icon>
            </el-avatar>
            <div class="next-details">
              <div class="next-name">{{ nextInQueue.patientName }}</div>
              <div class="next-meta">
                <span>{{ nextInQueue.patientGender }} / {{ nextInQueue.patientAge }}岁</span>
                <span class="divider">|</span>
                <span>{{ nextInQueue.timeSlot }}</span>
              </div>
            </div>
            <el-button type="primary" link @click="handleViewPatient(nextInQueue)">
              查看详情
            </el-button>
          </div>
        </el-card>
      </div>
      
      <div class="side-section">
        <el-card class="waiting-list-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">等待列表</span>
              <el-badge :value="stats.waiting" class="waiting-badge" />
            </div>
          </template>
          
          <div v-if="waitingList.length > 0" class="waiting-list">
            <div 
              v-for="(patient, index) in waitingList" 
              :key="patient.id"
              class="waiting-item"
              :class="{ 'is-current': index === 0 && callingVisible }"
            >
              <div class="queue-number">
                <span :class="{ 'current-number': index === 0 }">{{ currentQueueNumber + index }}</span>
              </div>
              <div class="patient-info">
                <div class="patient-name">{{ patient.patientName }}</div>
                <div class="patient-time">{{ patient.timeSlot }}</div>
              </div>
              <el-tag 
                v-if="index === 0 && callingVisible" 
                type="danger" 
                size="small" 
                effect="dark"
              >
                就诊中
              </el-tag>
              <el-tag 
                v-else-if="index === 0" 
                type="warning" 
                size="small" 
                effect="light"
              >
                下一位
              </el-tag>
              <el-tag 
                v-else 
                type="info" 
                size="small" 
                effect="light"
              >
                等待
              </el-tag>
            </div>
          </div>
          
          <div v-else class="empty-waiting">
            <el-empty description="暂无等待的患者" :image-size="80" />
          </div>
        </el-card>
        
        <el-card class="completed-list-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">已完成</span>
              <span class="completed-count">{{ completedList.length }} 人</span>
            </div>
          </template>
          
          <div v-if="completedList.length > 0" class="completed-list">
            <div 
              v-for="patient in completedList" 
              :key="patient.id"
              class="completed-item"
            >
              <div class="completed-number">
                <el-icon :size="16" color="#10b981"><Check /></el-icon>
              </div>
              <div class="completed-info">
                <div class="patient-name">{{ patient.patientName }}</div>
                <div class="patient-time">{{ patient.timeSlot }}</div>
              </div>
              <el-tag type="success" size="small" effect="light">已完成</el-tag>
            </div>
          </div>
          
          <div v-else class="empty-completed">
            <el-empty description="暂无已完成的患者" :image-size="60" />
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.doctor-queue-container {
  min-height: 100%;
}

.page-header {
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
  color: #1e293b;
  margin: 0 0 6px 0;
}

.page-desc {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid #f1f5f9;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #64748b;
  margin-top: 4px;
}

.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

.main-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.current-calling-card {
  border-radius: 16px;
  border: 1px solid #f1f5f9;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.calling-tag {
  display: flex;
  align-items: center;
  gap: 6px;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  background: #ffffff;
  border-radius: 50%;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.5;
    transform: scale(1.2);
  }
}

.calling-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.queue-number-display {
  text-align: center;
  padding: 20px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  border-radius: 12px;
}

.number-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 8px;
}

.number-value {
  font-size: 56px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1;
}

.patient-info-display {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 0 20px;
}

.patient-avatar {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  flex-shrink: 0;
}

.patient-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.patient-name {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
}

.patient-meta {
  font-size: 14px;
  color: #64748b;
}

.patient-contact,
.appointment-time {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #64748b;
}

.symptoms-section {
  padding: 16px 20px;
  background: #f8fafc;
  border-radius: 12px;
  margin: 0 20px;
}

.symptoms-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 8px;
}

.symptoms-text {
  font-size: 14px;
  color: #1e293b;
  line-height: 1.6;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 0 20px;
}

.call-btn,
.complete-btn,
.skip-btn {
  min-width: 140px;
  height: 48px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 15px;
}

.call-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  border: none;
}

.complete-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
}

.skip-btn {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  border: none;
}

.empty-calling {
  padding: 60px 20px;
}

.next-patient-card {
  border-radius: 16px;
  border: 1px solid #f1f5f9;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.next-patient-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.next-avatar {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  flex-shrink: 0;
}

.next-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.next-name {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.next-meta {
  font-size: 13px;
  color: #64748b;
}

.next-meta .divider {
  color: #cbd5e1;
  margin: 0 8px;
}

.side-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.waiting-list-card,
.completed-list-card {
  border-radius: 16px;
  border: 1px solid #f1f5f9;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.waiting-badge {
  margin-left: 8px;
}

.waiting-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
}

.waiting-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #f8fafc;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.waiting-item:hover {
  background: #f1f5f9;
}

.waiting-item.is-current {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%);
  border: 1px solid rgba(59, 130, 246, 0.2);
}

.queue-number {
  width: 40px;
  height: 40px;
  background: #e2e8f0;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.queue-number span {
  font-size: 16px;
  font-weight: 700;
  color: #475569;
}

.queue-number .current-number {
  color: #3b82f6;
  font-size: 18px;
}

.patient-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.patient-info .patient-name {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
}

.patient-info .patient-time {
  font-size: 12px;
  color: #64748b;
}

.empty-waiting,
.empty-completed {
  padding: 40px 20px;
}

.completed-count {
  font-size: 13px;
  color: #64748b;
}

.completed-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 300px;
  overflow-y: auto;
}

.completed-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: #f0fdf4;
  border-radius: 10px;
}

.completed-number {
  width: 32px;
  height: 32px;
  background: #dcfce7;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.completed-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.completed-info .patient-name {
  font-size: 14px;
  font-weight: 500;
  color: #1e293b;
}

.completed-info .patient-time {
  font-size: 12px;
  color: #64748b;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .side-section {
    flex-direction: row;
  }
  
  .waiting-list-card,
  .completed-list-card {
    flex: 1;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  
  .stat-card {
    padding: 16px;
  }
  
  .patient-info-display {
    flex-direction: column;
    text-align: center;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .call-btn,
  .complete-btn,
  .skip-btn {
    width: 100%;
  }
  
  .side-section {
    flex-direction: column;
  }
  
  .next-patient-content {
    flex-wrap: wrap;
  }
}
</style>
