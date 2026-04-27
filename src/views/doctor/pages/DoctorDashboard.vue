<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  Calendar, 
  User, 
  Document, 
  Bell,
  ArrowRight,
  Check,
  Clock
} from '@element-plus/icons-vue'
import { 
  appointments, 
  doctors,
  appointmentStatusOptions,
  getAppointmentStatusText,
  getAppointmentStatusType,
  getDepartmentName,
  getDoctorById
} from '../../../utils/appointmentData'
import { messages, getUnreadCount } from '../../../utils/messageData'
import { getUserInfo } from '../../../utils/auth'

const router = useRouter()

const currentDoctorId = ref(null)
const loading = ref(false)

const currentDoctor = computed(() => {
  if (!currentDoctorId.value) return null
  return getDoctorById(currentDoctorId.value)
})

const stats = computed(() => {
  const doctorAppointments = currentDoctorId.value 
    ? appointments.filter(a => a.doctorId === currentDoctorId.value)
    : []
  
  const today = new Date().toISOString().slice(0, 10)
  const todayAppointments = doctorAppointments.filter(a => a.appointmentDate === today)
  
  return {
    total: doctorAppointments.length,
    today: todayAppointments.length,
    pending: doctorAppointments.filter(a => a.status === 'pending').length,
    confirmed: doctorAppointments.filter(a => a.status === 'confirmed').length,
    completed: doctorAppointments.filter(a => a.status === 'completed').length
  }
})

const recentAppointments = computed(() => {
  let result = currentDoctorId.value 
    ? appointments.filter(a => a.doctorId === currentDoctorId.value)
    : []
  
  return result
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
    .slice(0, 5)
})

const todayAppointments = computed(() => {
  const today = new Date().toISOString().slice(0, 10)
  let result = currentDoctorId.value 
    ? appointments.filter(a => a.doctorId === currentDoctorId.value && a.appointmentDate === today)
    : []
  
  return result.sort((a, b) => {
    const timeA = a.timeSlot.split('-')[0]
    const timeB = b.timeSlot.split('-')[0]
    return timeA.localeCompare(timeB)
  })
})

const quickActions = [
  {
    title: '预约管理',
    description: '查看和管理所有预约',
    icon: Calendar,
    color: '#0077b6',
    path: '/doctor/appointments'
  },
  {
    title: '待确认预约',
    description: '确认待处理的预约',
    icon: Check,
    color: '#e6a23c',
    path: '/doctor/appointments'
  },
  {
    title: '今日预约',
    description: '查看今天的预约',
    icon: Clock,
    color: '#67c23a',
    path: '/doctor/appointments'
  }
]

const handleNavigate = (path) => {
  router.push(path)
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 1000)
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

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="doctor-dashboard-container">
    <div class="header">
      <div class="header-left">
        <h1 class="page-title">医生工作台</h1>
        <p class="page-desc">欢迎回来，{{ currentDoctor?.name || '医生' }}</p>
      </div>
      <div class="header-right">
        <el-button type="primary" :loading="loading" @click="handleRefresh">
          刷新数据
        </el-button>
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);">
          <el-icon :size="28" color="#ffffff"><Document /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">总预约数</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);">
          <el-icon :size="28" color="#ffffff"><Calendar /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.today }}</div>
          <div class="stat-label">今日预约</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #e6a23c 0%, #f0b429 100%);">
          <el-icon :size="28" color="#ffffff"><Check /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.pending }}</div>
          <div class="stat-label">待确认</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);">
          <el-icon :size="28" color="#ffffff"><User /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.confirmed }}</div>
          <div class="stat-label">已确认</div>
        </div>
      </div>
    </div>
    
    <div class="content-grid">
      <div class="main-content">
        <el-card class="section-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">今日预约</span>
              <el-button type="primary" link @click="handleNavigate('/doctor/appointments')">
                查看全部
                <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          
          <div v-if="todayAppointments.length === 0" class="empty-state">
            <el-empty description="今日暂无预约" />
          </div>
          
          <div v-else class="appointment-list">
            <div 
              v-for="appointment in todayAppointments" 
              :key="appointment.id"
              class="appointment-item"
              @click="handleNavigate('/doctor/appointments')"
            >
              <div class="time-badge">
                <div class="time">{{ appointment.timeSlot.split('-')[0] }}</div>
              </div>
              <div class="appointment-info">
                <div class="patient-name">{{ appointment.patientName }}</div>
                <div class="patient-meta">
                  <span>{{ appointment.patientGender }} / {{ appointment.patientAge }}岁</span>
                  <span class="divider">|</span>
                  <span>{{ appointment.timeSlot }}</span>
                </div>
              </div>
              <div class="appointment-status">
                <el-tag :type="getAppointmentStatusType(appointment.status)" size="small">
                  {{ getAppointmentStatusText(appointment.status) }}
                </el-tag>
              </div>
            </div>
          </div>
        </el-card>
        
        <el-card class="section-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">最近预约</span>
              <el-button type="primary" link @click="handleNavigate('/doctor/appointments')">
                查看全部
                <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </template>
          
          <div v-if="recentAppointments.length === 0" class="empty-state">
            <el-empty description="暂无预约记录" />
          </div>
          
          <div v-else class="recent-list">
            <div 
              v-for="appointment in recentAppointments" 
              :key="appointment.id"
              class="recent-item"
              @click="handleNavigate('/doctor/appointments')"
            >
              <div class="recent-left">
                <div class="order-no">{{ appointment.orderNo }}</div>
                <div class="patient-info">
                  {{ appointment.patientName }} - {{ appointment.appointmentDate }}
                </div>
              </div>
              <div class="recent-right">
                <el-tag :type="getAppointmentStatusType(appointment.status)" size="small">
                  {{ getAppointmentStatusText(appointment.status) }}
                </el-tag>
              </div>
            </div>
          </div>
        </el-card>
      </div>
      
      <div class="side-content">
        <el-card class="section-card doctor-info-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">医生信息</span>
            </div>
          </template>
          
          <div class="doctor-profile">
            <div class="avatar-section">
              <el-avatar :size="80" class="doctor-avatar">
                <el-icon :size="40"><User /></el-icon>
              </el-avatar>
              <div class="doctor-basic">
                <div class="doctor-name">{{ currentDoctor?.name || '-' }}</div>
                <div class="doctor-title">{{ currentDoctor?.title || '-' }}</div>
                <el-tag type="primary" size="small" v-if="currentDoctor?.position">
                  {{ currentDoctor.position }}
                </el-tag>
              </div>
            </div>
            
            <el-divider />
            
            <div class="doctor-details">
              <div class="detail-item">
                <span class="detail-label">所属科室：</span>
                <span class="detail-value">
                  {{ currentDoctor ? getDepartmentName(currentDoctor.department) : '-' }}
                </span>
              </div>
              <div class="detail-item">
                <span class="detail-label">排班时间：</span>
                <span class="detail-value">
                  {{ currentDoctor?.workingDays?.length ? '每周 ' + currentDoctor.workingDays.map(d => {
                    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
                    return days[d]
                  }).join('、') : '-' }}
                </span>
              </div>
              <div class="detail-item">
                <span class="detail-label">擅长领域：</span>
                <span class="detail-value">
                  {{ currentDoctor?.specialties?.join('、') || '-' }}
                </span>
              </div>
            </div>
          </div>
        </el-card>
        
        <el-card class="section-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">快捷操作</span>
            </div>
          </template>
          
          <div class="quick-actions">
            <div 
              v-for="(action, index) in quickActions" 
              :key="index"
              class="quick-action-item"
              @click="handleNavigate(action.path)"
            >
              <div class="action-icon" :style="{ background: action.color }">
                <el-icon :size="24" color="#ffffff">
                  <component :is="action.icon" />
                </el-icon>
              </div>
              <div class="action-content">
                <div class="action-title">{{ action.title }}</div>
                <div class="action-desc">{{ action.description }}</div>
              </div>
              <el-icon class="action-arrow" color="#909399"><ArrowRight /></el-icon>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.doctor-dashboard-container {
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
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.stat-icon {
  width: 64px;
  height: 64px;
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
  font-size: 32px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.side-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.section-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.empty-state {
  padding: 40px;
}

.appointment-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.appointment-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.appointment-item:hover {
  background: #ecf5ff;
}

.time-badge {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.time-badge .time {
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
}

.appointment-info {
  flex: 1;
}

.patient-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.patient-meta {
  font-size: 13px;
  color: #909399;
}

.patient-meta .divider {
  color: #c0c4cc;
  margin: 0 8px;
}

.appointment-status {
  flex-shrink: 0;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.recent-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.recent-item:hover {
  background: #ecf5ff;
}

.recent-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-no {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.patient-info {
  font-size: 13px;
  color: #909399;
}

.doctor-info-card {
  min-height: 0;
}

.doctor-profile {
  padding: 8px 0;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.doctor-avatar {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
}

.doctor-basic {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.doctor-name {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
}

.doctor-title {
  font-size: 14px;
  color: #e6a23c;
  font-weight: 500;
}

.doctor-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-item {
  display: flex;
  align-items: flex-start;
}

.detail-label {
  font-size: 14px;
  color: #909399;
  flex-shrink: 0;
}

.detail-value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-action-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-action-item:hover {
  background: #ecf5ff;
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.action-content {
  flex: 1;
}

.action-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.action-desc {
  font-size: 13px;
  color: #909399;
}

.action-arrow {
  flex-shrink: 0;
}

@media (max-width: 1200px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .side-content {
    flex-direction: row;
  }
  
  .doctor-info-card,
  .section-card {
    flex: 1;
  }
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
  
  .side-content {
    flex-direction: column;
  }
  
  .appointment-item {
    flex-wrap: wrap;
  }
  
  .appointment-status {
    width: 100%;
    margin-left: 76px;
  }
}
</style>
