<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  Document,
  User,
  CircleCheck,
  Calendar,
  Clock,
  ChatDotRound,
  ShoppingCart,
  Bell,
  DocumentChecked,
  Picture,
  Timer,
  Box,
  UserFilled,
  ArrowRight
} from '@element-plus/icons-vue'
import { getUserInfo, setUserInfo, logout } from '../utils/auth'
import ImageUpload from '../components/ImageUpload.vue'
import { ElMessage } from 'element-plus'

const router = useRouter()

const avatarDialogVisible = ref(false)
const avatarFiles = ref([])
const currentUser = ref(getUserInfo() || { username: '用户' })

const openAvatarDialog = () => {
  avatarFiles.value = []
  avatarDialogVisible.value = true
}

const closeAvatarDialog = () => {
  avatarDialogVisible.value = false
}

const saveAvatar = () => {
  if (avatarFiles.value.length > 0) {
    const avatar = avatarFiles.value[0]
    currentUser.value = {
      ...currentUser.value,
      avatar: avatar.url
    }
    setUserInfo(currentUser.value)
    ElMessage.success('头像上传成功！')
    closeAvatarDialog()
  } else {
    ElMessage.warning('请先选择头像图片')
  }
}

const userAvatar = computed(() => {
  return currentUser.value?.avatar || null
})

const mainFeatures = ref([
  {
    id: 1,
    title: '在线挂号',
    description: '预约医生，便捷就医',
    icon: Calendar,
    color: '#3b82f6',
    bgColor: '#eff6ff',
    action: () => router.push('/appointment')
  },
  {
    id: 2,
    title: '在线药房',
    description: '浏览药品，送药到家',
    icon: ShoppingCart,
    color: '#f59e0b',
    bgColor: '#fffbeb',
    action: () => router.push('/pharmacy')
  },
  {
    id: 3,
    title: 'AI问诊',
    description: '智能助手，随时咨询',
    icon: ChatDotRound,
    color: '#10b981',
    bgColor: '#ecfdf5',
    action: () => router.push('/ai-consultation')
  }
])

const serviceFeatures = ref([
  {
    id: 4,
    title: '检查预约',
    description: 'CT/MRI等医技检查',
    icon: Picture,
    color: '#8b5cf6',
    bgColor: '#faf5ff',
    action: () => router.push('/examination-appointment')
  },
  {
    id: 5,
    title: '我的排队',
    description: '查看排队进度',
    icon: Timer,
    color: '#06b6d4',
    bgColor: '#ecfeff',
    action: () => router.push('/my-queues')
  },
  {
    id: 6,
    title: '我的药方',
    description: '查看电子处方',
    icon: DocumentChecked,
    color: '#ec4899',
    bgColor: '#fdf2f8',
    action: () => router.push('/my-prescriptions')
  }
])

const personalFeatures = ref([
  {
    id: 7,
    title: '我的挂号',
    description: '预约记录查询',
    icon: Document,
    color: '#6366f1',
    bgColor: '#eef2ff',
    action: () => router.push('/my-appointments')
  },
  {
    id: 8,
    title: '健康档案',
    description: '查看健康记录',
    icon: UserFilled,
    color: '#14b8a6',
    bgColor: '#f0fdfa',
    action: () => router.push('/health-records')
  },
  {
    id: 9,
    title: '我的订单',
    description: '订单状态查询',
    icon: Box,
    color: '#f97316',
    bgColor: '#fff7ed',
    action: () => router.push('/orders')
  },
  {
    id: 10,
    title: '消息中心',
    description: '查看系统通知',
    icon: Bell,
    color: '#ef4444',
    bgColor: '#fef2f2',
    action: () => router.push('/messages')
  }
])

const handleLogout = () => {
  logout()
  router.push('/login')
}
</script>

<template>
  <div class="dashboard-container">
    <header class="dashboard-header">
      <div class="header-left">
        <div class="logo-wrapper">
          <div class="logo-icon">
            <el-icon :size="24" color="#ffffff">
              <CircleCheck />
            </el-icon>
          </div>
          <div class="logo-text">
            <span class="logo-title">智慧医院</span>
            <span class="logo-subtitle">便捷就医服务平台</span>
          </div>
        </div>
      </div>
      <div class="header-right">
        <div class="user-info" @click="openAvatarDialog" style="cursor: pointer;">
          <div class="user-avatar">
            <img 
              v-if="userAvatar" 
              :src="userAvatar" 
              alt="头像" 
              class="avatar-img"
            />
            <el-icon v-else :size="20" color="#3b82f6">
              <User />
            </el-icon>
          </div>
          <span class="user-name">{{ currentUser.username }}</span>
          <el-icon :size="12" color="#909399" class="avatar-edit-icon">
            <Picture />
          </el-icon>
        </div>
        <button class="logout-btn" @click="handleLogout">
          退出
        </button>
      </div>
    </header>

    <main class="dashboard-main">
      <div class="welcome-section">
        <h1 class="welcome-title">
          您好，<span class="user-highlight">{{ currentUser.username }}</span>
        </h1>
        <p class="welcome-desc">
          今天是 <span class="date-highlight">{{ new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }) }}</span>
        </p>
      </div>

      <section class="feature-section">
        <h2 class="section-title">
          <span class="title-dot" style="background: #3b82f6;"></span>
          快捷服务
        </h2>
        <div class="feature-grid main-grid">
          <div
            v-for="feature in mainFeatures"
            :key="feature.id"
            class="feature-card main-card"
            @click="feature.action"
          >
            <div class="card-icon-wrapper" :style="{ backgroundColor: feature.bgColor }">
              <el-icon :size="32" :color="feature.color">
                <component :is="feature.icon" />
              </el-icon>
            </div>
            <div class="card-content">
              <h3 class="card-title">{{ feature.title }}</h3>
              <p class="card-desc">{{ feature.description }}</p>
            </div>
            <div class="card-arrow">
              <el-icon :size="20" color="#94a3b8">
                <el-icon><ArrowRight /></el-icon>
              </el-icon>
            </div>
          </div>
        </div>
      </section>

      <section class="feature-section">
        <h2 class="section-title">
          <span class="title-dot" style="background: #8b5cf6;"></span>
          医技服务
        </h2>
        <div class="feature-grid service-grid">
          <div
            v-for="feature in serviceFeatures"
            :key="feature.id"
            class="feature-card service-card"
            @click="feature.action"
          >
            <div class="card-icon-wrapper" :style="{ backgroundColor: feature.bgColor }">
              <el-icon :size="28" :color="feature.color">
                <component :is="feature.icon" />
              </el-icon>
            </div>
            <div class="card-content">
              <h3 class="card-title">{{ feature.title }}</h3>
              <p class="card-desc">{{ feature.description }}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="feature-section">
        <h2 class="section-title">
          <span class="title-dot" style="background: #10b981;"></span>
          个人中心
        </h2>
        <div class="feature-grid personal-grid">
          <div
            v-for="feature in personalFeatures"
            :key="feature.id"
            class="feature-card personal-card"
            @click="feature.action"
          >
            <div class="card-icon-wrapper small-icon" :style="{ backgroundColor: feature.bgColor }">
              <el-icon :size="22" :color="feature.color">
                <component :is="feature.icon" />
              </el-icon>
            </div>
            <div class="card-content">
              <h3 class="card-title">{{ feature.title }}</h3>
              <p class="card-desc">{{ feature.description }}</p>
            </div>
          </div>
        </div>
      </section>
    </main>

    <el-dialog 
      v-model="avatarDialogVisible" 
      title="上传头像" 
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="avatar-upload-content">
        <ImageUpload 
          v-model="avatarFiles"
          :max-count="1"
          :max-size="5"
          accept="image/*"
          list-type="picture-card"
          placeholder="点击上传头像"
          tip="支持 JPG、PNG 格式，文件大小不超过 5MB"
        />
        <div class="avatar-preview-tip" v-if="avatarFiles.length > 0">
          <el-alert 
            title="头像已选择，点击保存完成上传" 
            type="success" 
            :closable="false"
            show-icon
          />
        </div>
      </div>

      <template #footer>
        <el-button @click="closeAvatarDialog">取消</el-button>
        <el-button type="primary" @click="saveAvatar" :disabled="avatarFiles.length === 0">
          保存头像
        </el-button>
      </template>
    </el-dialog>

    <footer class="dashboard-footer">
      <p class="footer-text">© 2026 智慧医院管理系统 - 为您的健康保驾护航</p>
    </footer>
  </div>
</template>

<style scoped>
/* ===== 基础变量与重置 ===== */
.dashboard-container {
  width: 100vw;
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
}

/* ===== Header 样式 ===== */
.dashboard-header {
  height: 72px;
  background: #ffffff;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
}

.logo-wrapper {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.logo-title {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: 0.5px;
}

.logo-subtitle {
  font-size: 12px;
  color: #94a3b8;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  background: #f8fafc;
  border-radius: 10px;
  transition: all 0.2s ease;
}

.user-info:hover {
  background: #f1f5f9;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #eff6ff;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.logout-btn {
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
  background: transparent;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  color: #ef4444;
  border-color: #fecaca;
  background: #fef2f2;
}

.avatar-edit-icon {
  margin-left: 4px;
  opacity: 0.7;
}

.user-info:hover .avatar-edit-icon {
  opacity: 1;
}

.avatar-upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.avatar-preview-tip {
  width: 100%;
}

/* ===== 主内容区域 ===== */
.dashboard-main {
  flex: 1;
  padding: 32px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

/* 欢迎区域 */
.welcome-section {
  margin-bottom: 40px;
  padding: 24px 0;
}

.welcome-title {
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 8px 0;
}

.user-highlight {
  color: #3b82f6;
}

.welcome-desc {
  font-size: 15px;
  color: #64748b;
  margin: 0;
}

.date-highlight {
  font-weight: 500;
  color: #475569;
}

/* 功能区块 */
.feature-section {
  margin-bottom: 40px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.title-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

/* 功能网格 */
.feature-grid {
  display: grid;
  gap: 16px;
}

.main-grid {
  grid-template-columns: repeat(3, 1fr);
}

.service-grid {
  grid-template-columns: repeat(3, 1fr);
}

.personal-grid {
  grid-template-columns: repeat(4, 1fr);
}

/* 功能卡片 - 基础样式 */
.feature-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid transparent;
  display: flex;
  align-items: center;
  gap: 16px;
}

.feature-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.06);
  border-color: #e2e8f0;
}

/* 主功能卡片 - 较大 */
.main-card {
  padding: 28px;
  gap: 20px;
}

.main-card .card-icon-wrapper {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.main-card .card-content {
  flex: 1;
}

.main-card .card-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 6px 0;
}

.main-card .card-desc {
  font-size: 13px;
  color: #64748b;
  margin: 0;
  line-height: 1.5;
}

.main-card .card-arrow {
  flex-shrink: 0;
  transition: transform 0.3s ease;
}

.main-card:hover .card-arrow {
  transform: translateX(4px);
}

/* 服务功能卡片 - 中等 */
.service-card {
  padding: 20px;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.service-card .card-icon-wrapper {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.service-card .card-content {
  width: 100%;
}

.service-card .card-title {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 4px 0;
}

.service-card .card-desc {
  font-size: 12px;
  color: #94a3b8;
  margin: 0;
}

/* 个人中心卡片 - 较小 */
.personal-card {
  padding: 16px;
  gap: 12px;
  background: #ffffff;
  border-radius: 12px;
}

.personal-card .card-icon-wrapper.small-icon {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.personal-card .card-content {
  flex: 1;
  min-width: 0;
}

.personal-card .card-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 2px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.personal-card .card-desc {
  font-size: 12px;
  color: #94a3b8;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ===== Footer ===== */
.dashboard-footer {
  padding: 24px;
  text-align: center;
  border-top: 1px solid #f1f5f9;
  background: #ffffff;
}

.footer-text {
  font-size: 12px;
  color: #94a3b8;
  margin: 0;
}

/* ===== 响应式设计 ===== */
@media (max-width: 992px) {
  .dashboard-main {
    padding: 24px 20px;
  }

  .main-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .service-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .personal-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .dashboard-header {
    height: auto;
    padding: 16px 20px;
    flex-direction: column;
    gap: 16px;
  }

  .header-left {
    width: 100%;
    justify-content: center;
  }

  .header-right {
    width: 100%;
    justify-content: space-between;
  }

  .logo-title {
    font-size: 18px;
  }

  .dashboard-main {
    padding: 20px 16px;
  }

  .welcome-section {
    margin-bottom: 28px;
    padding: 16px 0;
    text-align: center;
  }

  .welcome-title {
    font-size: 22px;
  }

  .welcome-desc {
    font-size: 13px;
  }

  .feature-section {
    margin-bottom: 28px;
  }

  .section-title {
    font-size: 14px;
    margin-bottom: 16px;
  }

  .main-grid {
    grid-template-columns: 1fr;
  }

  .service-grid {
    grid-template-columns: 1fr;
  }

  .personal-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .feature-card {
    padding: 16px;
  }

  .main-card {
    padding: 20px;
  }

  .main-card .card-icon-wrapper {
    width: 48px;
    height: 48px;
  }

  .main-card .card-title {
    font-size: 16px;
  }

  .service-card {
    flex-direction: row;
    align-items: center;
    padding: 16px;
  }

  .service-card .card-icon-wrapper {
    width: 44px;
    height: 44px;
  }

  .personal-card {
    padding: 14px 12px;
    gap: 10px;
  }

  .personal-card .card-icon-wrapper.small-icon {
    width: 38px;
    height: 38px;
  }

  .personal-card .card-title {
    font-size: 13px;
  }

  .dashboard-footer {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .personal-grid {
    grid-template-columns: 1fr;
  }

  .header-right {
    flex-direction: column;
    gap: 12px;
  }

  .user-info {
    width: 100%;
    justify-content: center;
  }

  .logout-btn {
    width: 100%;
  }
}
</style>