<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Document, User, CircleCheck, Lock } from '@element-plus/icons-vue'
import { getUserInfo, logout } from '../utils/auth'

const router = useRouter()

const currentUser = computed(() => {
  return getUserInfo() || { username: '用户' }
})

const stats = ref([
  {
    title: '今日门诊量',
    value: '128',
    icon: Document,
    color: '#409eff',
    bgColor: '#ecf5ff'
  },
  {
    title: '在院患者',
    value: '86',
    icon: User,
    color: '#67c23a',
    bgColor: '#f0f9eb'
  },
  {
    title: '待处理预约',
    value: '24',
    icon: CircleCheck,
    color: '#e6a23c',
    bgColor: '#fdf6ec'
  },
  {
    title: '系统告警',
    value: '0',
    icon: Lock,
    color: '#909399',
    bgColor: '#f4f4f5'
  }
])

const handleLogout = () => {
  logout()
  router.push('/login')
}
</script>

<template>
  <div class="dashboard-container">
    <div class="header">
      <div class="header-left">
        <el-icon :size="32" color="#409eff">
          <CircleCheck />
        </el-icon>
        <span class="system-title">智慧医院管理系统</span>
      </div>
      <div class="header-right">
        <span class="user-name">{{ currentUser.username }}</span>
        <el-button type="primary" link @click="handleLogout">退出登录</el-button>
      </div>
    </div>
    
    <div class="main-content">
      <el-card class="welcome-card">
        <template #header>
          <span>欢迎回来</span>
        </template>
        <p>这是智慧医院管理系统的首页，登录成功后跳转至此。</p>
        <p>您可以在此处查看医院运营数据、管理患者信息、处理预约挂号等业务。</p>
      </el-card>
      
      <div class="stats-grid">
        <div 
          v-for="(stat, index) in stats" 
          :key="index" 
          class="stat-card"
          :style="{ '--stat-color': stat.color, '--stat-bg': stat.bgColor }"
        >
          <div class="stat-icon" :style="{ backgroundColor: stat.bgColor }">
            <el-icon :size="28" :color="stat.color">
              <component :is="stat.icon" />
            </el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-title">{{ stat.title }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-container {
  width: 100vw;
  height: 100vh;
  background: #f5f7fa;
  display: flex;
  flex-direction: column;
}

.header {
  height: 60px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 40px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.system-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-name {
  font-size: 15px;
  color: #606266;
}

.main-content {
  flex: 1;
  padding: 30px 40px;
  overflow-y: auto;
}

.welcome-card {
  margin-bottom: 30px;
}

.welcome-card :deep(.el-card__header) {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.welcome-card p {
  color: #606266;
  line-height: 1.8;
  margin: 0;
}

.welcome-card p + p {
  margin-top: 10px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}

.stat-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-top: 6px;
}

@media (max-width: 768px) {
  .header {
    padding: 0 20px;
  }
  
  .system-title {
    font-size: 16px;
  }
  
  .main-content {
    padding: 20px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
