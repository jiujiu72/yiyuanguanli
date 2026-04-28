<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElNotification } from 'element-plus'
import { 
  Document, 
  UserFilled, 
  Timer, 
  Calendar,
  Fold, 
  Expand,
  Bell,
  User,
  ChatDotRound,
  DataAnalysis,
  Setting,
  View,
  Check,
  Clock,
  DocumentChecked,
  EditPen,
  Upload,
  Goods,
  List,
  Picture
} from '@element-plus/icons-vue'
import { getUserInfo, logout } from '../../utils/auth'
import { 
  getRemindersByDoctor, 
  markReminderAsRead, 
  markAllRemindersAsRead,
  reminders
} from '../../utils/patientManagementData'
import { appointments, getAppointmentStatusText, getAppointmentStatusType } from '../../utils/appointmentData'

const router = useRouter()
const route = useRoute()

const isCollapse = ref(false)
const userDropdownVisible = ref(false)
const notificationVisible = ref(false)
const currentDoctorId = ref(null)
let reminderCheckInterval = null

const currentUser = computed(() => {
  return getUserInfo() || { username: '医生', title: '医师', department: '' }
})

const doctorReminders = computed(() => {
  if (!currentDoctorId.value) return []
  return getRemindersByDoctor(currentDoctorId.value)
})

const unreadReminderCount = computed(() => {
  if (!currentDoctorId.value) return 0
  return getRemindersByDoctor(currentDoctorId.value, true).length
})

const upcomingAppointments = computed(() => {
  if (!currentDoctorId.value) return []
  const today = new Date().toISOString().slice(0, 10)
  return appointments.filter(a => 
    a.doctorId === currentDoctorId.value && 
    a.appointmentDate === today &&
    (a.status === 'pending' || a.status === 'confirmed')
  ).sort((a, b) => a.timeSlot.localeCompare(b.timeSlot))
})

const checkUpcomingAppointments = () => {
  if (!currentDoctorId.value) return
  
  const now = new Date()
  const today = now.toISOString().slice(0, 10)
  const currentTime = now.toTimeString().slice(0, 5)
  
  upcomingAppointments.value.forEach(appointment => {
    const [startTime] = appointment.timeSlot.split('-')
    
    const timeDiff = (new Date(`1970-01-01T${startTime}:00`) - new Date(`1970-01-01T${currentTime}:00`)) / (1000 * 60)
    
    if (timeDiff > 0 && timeDiff <= 30) {
      const alreadyNotified = reminders.some(r => 
        r.type === 'appointment' &&
        r.patientName === appointment.patientName &&
        r.appointmentDate === appointment.appointmentDate &&
        r.timeSlot === appointment.timeSlot
      )
      
      if (!alreadyNotified) {
        ElNotification({
          title: '预约挂号提醒',
          message: `患者 ${appointment.patientName} 的预约时间即将到达（${appointment.timeSlot}），请准备接诊`,
          type: 'warning',
          duration: 10000,
          icon: Bell
        })
      }
    }
  })
}

const handleMarkAsRead = (reminderId) => {
  markReminderAsRead(reminderId)
  ElMessage.success('已标记为已读')
}

const handleMarkAllAsRead = () => {
  if (currentDoctorId.value) {
    markAllRemindersAsRead(currentDoctorId.value)
    ElMessage.success('所有提醒已标记为已读')
  }
}

const toggleNotificationDropdown = (e) => {
  e.stopPropagation()
  notificationVisible.value = !notificationVisible.value
  userDropdownVisible.value = false
}

const handleClickOutside = (e) => {
  if (notificationVisible.value && !e.target.closest('.notification-dropdown')) {
    notificationVisible.value = false
  }
  if (userDropdownVisible.value && !e.target.closest('.user-dropdown')) {
    userDropdownVisible.value = false
  }
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
  
  document.addEventListener('click', handleClickOutside)
  
  reminderCheckInterval = setInterval(() => {
    checkUpcomingAppointments()
  }, 60000)
  
  setTimeout(() => {
    checkUpcomingAppointments()
  }, 1000)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  
  if (reminderCheckInterval) {
    clearInterval(reminderCheckInterval)
  }
})

const menuItems = [
  {
    index: '/doctor/schedule',
    title: '排班管理',
    icon: Calendar
  },
  {
    index: '/doctor/appointments',
    title: '挂号管理',
    icon: Document
  },
  {
    index: '/doctor/queue',
    title: '排号管理',
    icon: Timer
  },
  {
    index: '/doctor/consultation',
    title: '在线问诊',
    icon: ChatDotRound
  },
  {
    index: '/doctor/reports',
    title: '报告管理',
    icon: DataAnalysis
  },
  {
    index: '/doctor/prescriptions',
    title: '处方管理',
    icon: DocumentChecked
  },
  {
    index: '/doctor/prescription-templates',
    title: '处方模板',
    icon: List
  },
  {
    index: '/doctor/medical-records',
    title: '病历管理',
    icon: Document
  },
  {
    index: '/doctor/medical-record-templates',
    title: '病历模板',
    icon: EditPen
  },
  {
    index: '/doctor/patients',
    title: '患者管理',
    icon: UserFilled
  },
  {
    index: '/doctor/statistics',
    title: '数据统计',
    icon: DataAnalysis
  }
]

const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

const handleLogout = () => {
  logout()
  router.push('/doctor/login')
}

const goToUserPage = () => {
  router.push('/dashboard')
}
</script>

<template>
  <div class="doctor-layout">
    <el-aside 
      :width="isCollapse ? '70px' : '220px'" 
      class="sidebar"
      :class="{ 'is-collapse': isCollapse }"
    >
      <div class="logo-area">
        <div class="logo-icon-wrapper">
          <el-icon :size="36" color="#ffffff" class="logo-icon">
            <UserFilled />
          </el-icon>
        </div>
        <div v-show="!isCollapse" class="logo-content">
          <span class="logo-text">医生工作台</span>
          <span class="logo-subtitle">智慧医院系统</span>
        </div>
      </div>
      
      <div class="doctor-info-section" v-show="!isCollapse">
        <el-avatar :size="48" class="doctor-avatar">
          <el-icon :size="28"><User /></el-icon>
        </el-avatar>
        <div class="doctor-info">
          <div class="doctor-name">{{ currentUser.username }}</div>
          <div class="doctor-title">{{ currentUser.title }}</div>
          <el-tag size="small" type="success" effect="light">在线</el-tag>
        </div>
      </div>
      
      <div class="menu-label" v-show="!isCollapse">
        <span>功能导航</span>
      </div>
      
      <el-menu
        :default-active="route.path"
        :collapse="isCollapse"
        :collapse-transition="false"
        background-color="transparent"
        text-color="#94a3b8"
        active-text-color="#ffffff"
        router
        class="sidebar-menu"
      >
        <el-menu-item 
          v-for="item in menuItems" 
          :key="item.index"
          :index="item.index"
          class="menu-item"
        >
          <el-icon class="menu-icon">
            <component :is="item.icon" />
          </el-icon>
          <template #title>{{ item.title }}</template>
        </el-menu-item>
      </el-menu>
      
      <div class="sidebar-footer" v-show="!isCollapse">
        <div class="footer-item" @click="handleLogout">
          <el-icon><Fold /></el-icon>
          <span>退出登录</span>
        </div>
      </div>
    </el-aside>
    
    <el-main class="main-container">
      <header class="header">
        <div class="header-left">
          <el-icon 
            :size="20" 
            class="toggle-btn" 
            @click="toggleCollapse"
          >
            <component :is="isCollapse ? Expand : Fold" />
          </el-icon>
          <div class="breadcrumb">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/doctor/appointments' }">医生工作台</el-breadcrumb-item>
              <el-breadcrumb-item>{{ route.meta.title || '首页' }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
        </div>
        
        <div class="header-right">
          <div class="current-time">
            <el-icon :size="16" color="#64748b"><Calendar /></el-icon>
            <span>{{ new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }) }}</span>
          </div>
          
          <div class="notification-dropdown" @click="toggleNotificationDropdown">
            <el-badge :value="unreadReminderCount" :hidden="unreadReminderCount === 0" class="notification-badge">
              <el-icon :size="20" class="notification-icon">
                <Bell />
              </el-icon>
            </el-badge>
            
            <div v-if="notificationVisible" class="notification-panel">
              <div class="notification-header">
                <span class="notification-title">消息通知</span>
                <el-button 
                  type="text" 
                  size="small" 
                  @click.stop="handleMarkAllAsRead"
                  :disabled="unreadReminderCount === 0"
                >
                  全部已读
                </el-button>
              </div>
              
              <div class="notification-tabs">
                <div class="upcoming-section">
                  <div class="section-header">
                    <el-icon :size="14" color="#3b82f6"><Clock /></el-icon>
                    <span class="section-name">今日待就诊</span>
                    <el-tag type="primary" size="small" effect="light">
                      {{ upcomingAppointments.length }} 个预约
                    </el-tag>
                  </div>
                  
                  <div v-if="upcomingAppointments.length > 0" class="upcoming-list">
                    <div 
                      v-for="apt in upcomingAppointments.slice(0, 5)" 
                      :key="apt.id"
                      class="upcoming-item"
                    >
                      <div class="upcoming-time">
                        <el-icon :size="16" color="#3b82f6"><Calendar /></el-icon>
                        <span>{{ apt.timeSlot }}</span>
                      </div>
                      <div class="upcoming-patient">
                        <span class="patient-name">{{ apt.patientName }}</span>
                        <el-tag :type="getAppointmentStatusType(apt.status)" size="small" effect="light">
                          {{ getAppointmentStatusText(apt.status) }}
                        </el-tag>
                      </div>
                      <div v-if="apt.symptoms" class="upcoming-symptoms">
                        {{ apt.symptoms }}
                      </div>
                    </div>
                  </div>
                  
                  <div v-else class="empty-upcoming">
                    <span>今日暂无预约</span>
                  </div>
                </div>
                
                <el-divider />
                
                <div class="reminders-section">
                  <div class="section-header">
                    <el-icon :size="14" color="#f59e0b"><Bell /></el-icon>
                    <span class="section-name">系统提醒</span>
                  </div>
                  
                  <div v-if="doctorReminders.length > 0" class="reminders-list">
                    <div 
                      v-for="reminder in doctorReminders.slice(0, 10)" 
                      :key="reminder.id"
                      class="reminder-item"
                      :class="{ 'is-unread': !reminder.isRead }"
                    >
                      <div class="reminder-icon" :class="reminder.type">
                        <el-icon :size="18">
                          <Bell />
                        </el-icon>
                      </div>
                      <div class="reminder-content">
                        <div class="reminder-title">
                          {{ reminder.title }}
                          <span v-if="!reminder.isRead" class="unread-dot"></span>
                        </div>
                        <div class="reminder-message">{{ reminder.content }}</div>
                        <div class="reminder-time">{{ reminder.createTime }}</div>
                      </div>
                      <div v-if="!reminder.isRead" class="reminder-action">
                        <el-button 
                          type="text" 
                          size="small" 
                          @click.stop="handleMarkAsRead(reminder.id)"
                        >
                          <el-icon><Check /></el-icon>
                          已读
                        </el-button>
                      </div>
                    </div>
                  </div>
                  
                  <div v-else class="empty-reminders">
                    <span>暂无提醒</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <el-dropdown @command="(command) => command === 'logout' && handleLogout()">
            <div class="user-info">
              <el-avatar :size="36" class="user-avatar">
                <el-icon :size="20"><UserFilled /></el-icon>
              </el-avatar>
              <div class="user-details">
                <span class="user-name">{{ currentUser.username }}</span>
                <span class="user-title">{{ currentUser.department ? currentUser.department + ' · ' + currentUser.title : currentUser.title }}</span>
              </div>
              <el-icon :size="12" class="dropdown-icon">
                <Expand />
              </el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="goToUser" @click="goToUserPage">
                  <el-icon><UserFilled /></el-icon>
                  进入用户端
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><Fold /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>
      
      <div class="content-area">
        <router-view />
      </div>
    </el-main>
  </div>
</template>

<style scoped>
.doctor-layout {
  display: flex;
  height: 100vh;
  background: #f1f5f9;
  overflow: hidden;
}

.sidebar {
  background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%);
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  overflow: hidden;
  position: relative;
}

.sidebar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="0.5" fill="rgba(255,255,255,0.03)"/></svg>');
  opacity: 0.5;
  pointer-events: none;
}

.sidebar.is-collapse {
  width: 70px !important;
}

.logo-area {
  height: 70px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.logo-icon-wrapper {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.logo-icon {
  flex-shrink: 0;
}

.logo-content {
  margin-left: 14px;
  display: flex;
  flex-direction: column;
}

.logo-text {
  font-size: 18px;
  font-weight: 700;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  letter-spacing: 1px;
}

.logo-subtitle {
  font-size: 12px;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  margin-top: 2px;
}

.doctor-info-section {
  display: flex;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.doctor-avatar {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  flex-shrink: 0;
}

.doctor-info {
  margin-left: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.doctor-name {
  font-size: 15px;
  font-weight: 600;
  color: #ffffff;
}

.doctor-title {
  font-size: 12px;
  color: #94a3b8;
}

.menu-label {
  padding: 16px 20px 8px;
}

.menu-label span {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.sidebar-menu {
  border-right: none;
  flex: 1;
  overflow-y: auto;
  background: transparent !important;
  padding: 8px 12px;
}

.sidebar-menu :deep(.el-menu-item) {
  height: 48px;
  line-height: 48px;
  margin: 4px 0;
  border-radius: 8px;
  background: transparent;
  color: #94a3b8;
  padding: 0 16px;
  transition: all 0.3s ease;
}

.sidebar-menu :deep(.el-menu-item:hover) {
  background-color: rgba(59, 130, 246, 0.1);
  color: #cbd5e1;
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  color: #ffffff;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
}

.sidebar-menu :deep(.el-menu-item.is-active .el-icon) {
  color: #ffffff;
}

.menu-icon {
  font-size: 18px !important;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.footer-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  cursor: pointer;
  color: #94a3b8;
  transition: all 0.3s ease;
}

.footer-item:hover {
  background: rgba(244, 63, 94, 0.1);
  color: #f43f5e;
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0;
  margin: 0;
  min-width: 0;
}

.header {
  height: 64px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.toggle-btn {
  cursor: pointer;
  color: #64748b;
  padding: 10px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.toggle-btn:hover {
  background: #f1f5f9;
  color: #3b82f6;
}

.breadcrumb {
  font-size: 14px;
  color: #64748b;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.current-time {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #f8fafc;
  border-radius: 8px;
  font-size: 13px;
  color: #64748b;
}

.notification-dropdown {
  position: relative;
  cursor: pointer;
}

.notification-badge {
  cursor: pointer;
  padding: 10px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.notification-badge:hover {
  background: #f1f5f9;
}

.notification-icon {
  color: #64748b;
}

.notification-panel {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 12px;
  width: 380px;
  max-height: 480px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  z-index: 1000;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #f1f5f9;
  background: #f8fafc;
}

.notification-title {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.notification-tabs {
  flex: 1;
  overflow-y: auto;
  max-height: 400px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #f8fafc;
  border-bottom: 1px solid #f1f5f9;
}

.section-name {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  flex: 1;
}

.upcoming-section {
  display: flex;
  flex-direction: column;
}

.upcoming-list {
  display: flex;
  flex-direction: column;
  max-height: 200px;
  overflow-y: auto;
}

.upcoming-item {
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.2s ease;
}

.upcoming-item:hover {
  background: #f8fafc;
}

.upcoming-time {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #3b82f6;
}

.upcoming-patient {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.upcoming-patient .patient-name {
  font-size: 14px;
  font-weight: 500;
  color: #1e293b;
}

.upcoming-symptoms {
  font-size: 12px;
  color: #64748b;
  line-height: 1.4;
}

.empty-upcoming,
.empty-reminders {
  padding: 24px;
  text-align: center;
  font-size: 13px;
  color: #94a3b8;
}

.reminders-section {
  display: flex;
  flex-direction: column;
}

.reminders-list {
  display: flex;
  flex-direction: column;
  max-height: 250px;
  overflow-y: auto;
}

.reminder-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.2s ease;
}

.reminder-item:hover {
  background: #f8fafc;
}

.reminder-item.is-unread {
  background: #f0f7ff;
}

.reminder-item.is-unread:hover {
  background: #e8f4ff;
}

.reminder-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.reminder-icon.appointment {
  background: #dbeafe;
  color: #3b82f6;
}

.reminder-icon.follow_up {
  background: #fef3c7;
  color: #d97706;
}

.reminder-icon.system {
  background: #e0e7ff;
  color: #6366f1;
}

.reminder-content {
  flex: 1;
  min-width: 0;
}

.reminder-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
}

.unread-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #3b82f6;
  flex-shrink: 0;
}

.reminder-message {
  font-size: 12px;
  color: #64748b;
  line-height: 1.4;
  margin-bottom: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.reminder-time {
  font-size: 11px;
  color: #94a3b8;
}

.reminder-action {
  flex-shrink: 0;
}

@media (max-width: 1024px) {
  .notification-panel {
    width: 320px;
    right: -50px;
  }
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 8px 16px;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.user-info:hover {
  background: #f8fafc;
}

.user-avatar {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name {
  font-size: 14px;
  color: #1e293b;
  font-weight: 600;
  line-height: 1.2;
}

.user-title {
  font-size: 12px;
  color: #64748b;
  line-height: 1.2;
}

.dropdown-icon {
  color: #94a3b8;
}

.content-area {
  flex: 1;
  padding: 24px 28px;
  overflow-y: auto;
  background: #f1f5f9;
}

@media (max-width: 1024px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 1000;
    height: 100vh;
  }
  
  .sidebar.is-collapse {
    width: 70px;
  }
  
  .main-container {
    margin-left: 70px;
  }
  
  .header {
    padding: 0 16px;
  }
  
  .content-area {
    padding: 16px;
  }
  
  .user-details {
    display: none;
  }
  
  .current-time {
    display: none;
  }
}
</style>
