<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { 
  Setting, 
  UserFilled, 
  Document, 
  Goods, 
  Picture, 
  CircleCheck, 
  Fold, 
  Expand,
  User,
  Calendar,
  ChatDotRound,
  DataAnalysis,
  Lock,
  List,
  Money,
  Bell,
  PieChart
} from '@element-plus/icons-vue'
import { getUserInfo, logout } from '../../utils/auth'

const router = useRouter()
const route = useRoute()

const isCollapse = ref(false)
const userDropdownVisible = ref(false)

const currentUser = computed(() => {
  return getUserInfo() || { username: '管理员' }
})

const menuItems = [
  {
    index: '/admin/dashboard',
    title: '管理首页',
    icon: Setting
  },
  {
    index: '/admin/statistics',
    title: '数据统计',
    icon: PieChart
  },
  {
    index: '/admin/doctor-management',
    title: '医生信息管理',
    icon: User
  },
  {
    index: '/admin/appointment-management',
    title: '挂号信息管理',
    icon: Calendar
  },
  {
    index: '/admin/user-management',
    title: '用户信息管理',
    icon: UserFilled
  },
  {
    index: '/admin/consultation-management',
    title: '问诊信息管理',
    icon: Document
  },
  {
    index: '/admin/ai-records',
    title: 'AI问诊记录',
    icon: ChatDotRound
  },
  {
    index: '/admin/ai-config',
    title: 'AI问诊配置',
    icon: Setting
  },
  {
    index: '/admin/product-management',
    title: '售卖产品管理',
    icon: Goods
  },
  {
    index: '/admin/banner-management',
    title: '首页轮播图管理',
    icon: Picture
  },
  {
    index: '/admin/rbac',
    title: '权限管理',
    icon: Lock
  },
  {
    index: '/admin/operation-logs',
    title: '操作日志',
    icon: List
  },
  {
    index: '/admin/financial-reconciliation',
    title: '财务对账',
    icon: Money
  },
  {
    index: '/admin/announcements',
    title: '系统公告',
    icon: Bell
  }
]

const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

const handleLogout = () => {
  logout()
  router.push('/admin/login')
}

const goToUserPage = () => {
  router.push('/dashboard')
}
</script>

<template>
  <div class="admin-layout">
    <el-aside 
      :width="isCollapse ? '64px' : '200px'" 
      class="sidebar"
      :class="{ 'is-collapse': isCollapse }"
    >
      <div class="logo-area">
        <el-icon :size="32" color="#ffffff" class="logo-icon">
          <Setting />
        </el-icon>
        <span v-show="!isCollapse" class="logo-text">管理后台</span>
      </div>
      
      <el-menu
        :default-active="route.path"
        :collapse="isCollapse"
        :collapse-transition="false"
        background-color="#1f2937"
        text-color="#9ca3af"
        active-text-color="#ffffff"
        router
        class="sidebar-menu"
      >
        <el-menu-item 
          v-for="item in menuItems" 
          :key="item.index"
          :index="item.index"
        >
          <el-icon>
            <component :is="item.icon" />
          </el-icon>
          <template #title>{{ item.title }}</template>
        </el-menu-item>
      </el-menu>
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
              <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">管理后台</el-breadcrumb-item>
              <el-breadcrumb-item>{{ route.meta.title || '首页' }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
        </div>
        
        <div class="header-right">
          <el-icon :size="20" class="notification-icon">
            <CircleCheck />
          </el-icon>
          
          <el-dropdown @command="(command) => command === 'logout' && handleLogout()">
            <div class="user-info">
              <el-avatar :size="32" class="user-avatar">
                <el-icon><UserFilled /></el-icon>
              </el-avatar>
              <span class="user-name">{{ currentUser.username }}</span>
              <el-icon :size="12" class="dropdown-icon">
                <CircleCheck />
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
.admin-layout {
  display: flex;
  height: 100vh;
  background: #f3f4f6;
  overflow: hidden;
}

.sidebar {
  background: #1f2937;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  overflow: hidden;
}

.sidebar.is-collapse {
  width: 64px !important;
}

.logo-area {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  border-bottom: 1px solid #374151;
}

.logo-icon {
  flex-shrink: 0;
}

.logo-text {
  margin-left: 12px;
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
}

.sidebar-menu {
  border-right: none;
  height: calc(100vh - 60px);
  overflow-y: auto;
}

.sidebar-menu :deep(.el-menu-item) {
  height: 50px;
  line-height: 50px;
  margin: 4px 8px;
  border-radius: 6px;
}

.sidebar-menu :deep(.el-menu-item:hover) {
  background-color: #374151;
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background-color: #e94560;
  color: #ffffff;
}

.sidebar-menu :deep(.el-menu-item.is-active .el-icon) {
  color: #ffffff;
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
  height: 60px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.toggle-btn {
  cursor: pointer;
  color: #6b7280;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.toggle-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.breadcrumb {
  font-size: 14px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.notification-icon {
  color: #6b7280;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.notification-icon:hover {
  background: #f3f4f6;
  color: #374151;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.user-info:hover {
  background: #f3f4f6;
}

.user-avatar {
  background: #e94560;
}

.user-name {
  font-size: 14px;
  color: #374151;
  font-weight: 500;
}

.dropdown-icon {
  color: #9ca3af;
}

.content-area {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background: #f3f4f6;
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 1000;
    height: 100vh;
  }
  
  .sidebar.is-collapse {
    width: 64px;
  }
  
  .main-container {
    margin-left: 64px;
  }
  
  .header {
    padding: 0 16px;
  }
  
  .content-area {
    padding: 16px;
  }
}
</style>
