<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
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
  Notepad,
  DataAnalysis,
  Setting
} from '@element-plus/icons-vue'
import { getUserInfo, logout } from '../../utils/auth'

const router = useRouter()
const route = useRoute()

const isCollapse = ref(false)
const userDropdownVisible = ref(false)

const currentUser = computed(() => {
  return getUserInfo() || { username: '医生', title: '医师', department: '' }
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
    index: '/doctor/medical-records',
    title: '病历管理',
    icon: Notepad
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
          
          <el-badge :value="3" class="notification-badge">
            <el-icon :size="20" class="notification-icon">
              <Bell />
            </el-icon>
          </el-badge>
          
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
