<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  HomeFilled,
  ShoppingCart,
  Document,
  Check,
  Bell,
  Calendar,
  ChatDotRound,
  Truck,
  Wallet,
  InfoFilled
} from '@element-plus/icons-vue'
import {
  messages,
  messageTypes,
  messageTypeTexts,
  getMessageTypeText,
  getMessageTypeIcon,
  getMessageTypeColor,
  getUnreadCount,
  getMessagesByUserId,
  getMessageById,
  markAsRead,
  markAllAsRead
} from '../utils/messageData'
import { getUserInfo } from '../utils/auth'

const router = useRouter()

const loading = ref(false)
const activeCategory = ref('all')
const messageList = ref([])
const dialogVisible = ref(false)
const currentMessage = ref(null)

const categories = [
  { value: 'all', label: '全部消息', icon: Bell },
  { value: 'appointment', label: '预约通知', icon: Calendar },
  { value: 'consultation', label: '问诊消息', icon: ChatDotRound },
  { value: 'order', label: '订单通知', icon: Truck },
  { value: 'system', label: '系统通知', icon: InfoFilled }
]

const unreadCount = computed(() => {
  const userInfo = getUserInfo()
  return getUnreadCount(userInfo?.id || 1)
})

const loadMessages = () => {
  loading.value = true
  setTimeout(() => {
    const userInfo = getUserInfo()
    let typeFilter = null
    
    if (activeCategory.value === 'appointment') {
      typeFilter = 'appointment_confirmation'
    } else if (activeCategory.value === 'consultation') {
      typeFilter = 'consultation_reply'
    } else if (activeCategory.value === 'order') {
      typeFilter = 'order_shipped'
    } else if (activeCategory.value === 'system') {
      typeFilter = 'system_notice'
    }
    
    messageList.value = getMessagesByUserId(userInfo?.id || 1, typeFilter === null ? null : undefined)
    
    if (typeFilter) {
      messageList.value = messageList.value.filter(m => {
        if (activeCategory.value === 'appointment') {
          return m.type.startsWith('appointment_')
        } else if (activeCategory.value === 'consultation') {
          return m.type.startsWith('consultation_')
        } else if (activeCategory.value === 'order') {
          return m.type === 'order_shipped' || m.type === 'order_delivered' || m.type === 'payment_success'
        } else if (activeCategory.value === 'system') {
          return m.type === 'system_notice'
        }
        return true
      })
    }
    
    loading.value = false
  }, 300)
}

const handleCategoryChange = () => {
  loadMessages()
}

const handleViewMessage = (message) => {
  currentMessage.value = message
  dialogVisible.value = true
  
  if (!message.read) {
    markAsRead(message.id)
  }
}

const handleMarkAllRead = () => {
  if (messageList.value.every(m => m.read)) {
    ElMessage.warning('所有消息已读')
    return
  }
  
  ElMessageBox.confirm(
    '确定要标记所有消息为已读吗？',
    '标记已读',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    const userInfo = getUserInfo()
    const count = markAllAsRead(userInfo?.id || 1)
    ElMessage.success(`已标记 ${count} 条消息为已读`)
    loadMessages()
  }).catch(() => {})
}

const handleGoHome = () => {
  router.push('/dashboard')
}

const handleGoPharmacy = () => {
  router.push('/pharmacy')
}

const handleGoOrders = () => {
  router.push('/orders')
}

const getCategoryIcon = (category) => {
  const cat = categories.find(c => c.value === category)
  return cat ? cat.icon : Bell
}

onMounted(() => {
  loadMessages()
})
</script>

<template>
  <div class="messages-container">
    <div class="header">
      <div class="header-left" @click="handleGoHome" style="cursor: pointer">
        <el-icon :size="32" color="#409eff">
          <HomeFilled />
        </el-icon>
        <span class="system-title">智慧医院管理系统</span>
      </div>
      <div class="header-right">
        <el-button type="primary" link @click="handleGoHome">
          <el-icon><HomeFilled /></el-icon>
          首页
        </el-button>
        <el-button type="primary" link @click="handleGoPharmacy">
          <el-icon><ShoppingCart /></el-icon>
          药房
        </el-button>
        <el-button type="primary" link @click="handleGoOrders">
          <el-icon><Document /></el-icon>
          订单
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <div class="page-header">
        <h1 class="page-title">消息中心</h1>
        <div class="header-actions">
          <el-badge :value="unreadCount" :hidden="unreadCount === 0" class="unread-badge">
            <span class="unread-text">未读 {{ unreadCount }} 条</span>
          </el-badge>
          <el-button type="primary" link @click="handleMarkAllRead">
            <el-icon><Check /></el-icon>
            全部已读
          </el-button>
        </div>
      </div>

      <el-card class="tabs-card">
        <el-tabs v-model="activeCategory" @tab-change="handleCategoryChange">
          <el-tab-pane
            v-for="cat in categories"
            :key="cat.value"
            :name="cat.value"
          >
            <template #label>
              <el-icon><component :is="cat.icon" /></el-icon>
              {{ cat.label }}
            </template>
          </el-tab-pane>
        </el-tabs>
      </el-card>

      <div v-if="loading" class="loading-wrapper">
        <el-empty description="加载中..." />
      </div>

      <div v-else-if="messageList.length === 0" class="empty-wrapper">
        <el-empty description="暂无消息" />
      </div>

      <div v-else class="messages-list">
        <div
          v-for="message in messageList"
          :key="message.id"
          class="message-item"
          :class="{ 'is-unread': !message.read }"
          @click="handleViewMessage(message)"
        >
          <div
            class="message-icon"
            :style="{ backgroundColor: getMessageTypeColor(message.type) + '20', color: getMessageTypeColor(message.type) }"
          >
            <el-icon :size="24">
              <Bell />
            </el-icon>
          </div>
          <div v-if="!message.read" class="unread-dot"></div>
          <div class="message-content">
            <div class="message-header">
              <h4 class="message-title">{{ message.title }}</h4>
              <span class="message-time">{{ message.createTime }}</span>
            </div>
            <p class="message-desc">{{ message.content }}</p>
          </div>
          <div class="message-status">
            <el-tag v-if="!message.read" type="danger" size="small">未读</el-tag>
            <el-tag v-else type="info" size="small">已读</el-tag>
          </div>
        </div>
      </div>
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="currentMessage?.title || '消息详情'"
      width="500px"
      :close-on-click-modal="false"
    >
      <div v-if="currentMessage" class="message-detail">
        <div class="detail-header">
          <div
            class="message-icon"
            :style="{ backgroundColor: getMessageTypeColor(currentMessage.type) + '20', color: getMessageTypeColor(currentMessage.type) }"
          >
            <el-icon :size="28">
              <Bell />
            </el-icon>
          </div>
          <div class="detail-info">
            <h3 class="detail-title">{{ currentMessage.title }}</h3>
            <div class="detail-meta">
              <el-tag size="small">{{ getMessageTypeText(currentMessage.type) }}</el-tag>
              <span class="detail-time">{{ currentMessage.createTime }}</span>
            </div>
          </div>
        </div>
        <div class="detail-content">
          <p class="detail-text">{{ currentMessage.content }}</p>
        </div>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.messages-container {
  min-height: 100vh;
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
  position: sticky;
  top: 0;
  z-index: 100;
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
  gap: 8px;
}

.main-content {
  flex: 1;
  padding: 20px 40px 40px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.unread-badge {
  position: relative;
}

.unread-text {
  font-size: 14px;
  color: #e94560;
  font-weight: 500;
}

.tabs-card {
  margin-bottom: 20px;
  border-radius: 12px;
}

.loading-wrapper,
.empty-wrapper {
  background: #ffffff;
  border-radius: 12px;
  padding: 60px 0;
  text-align: center;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-item {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 16px;
  align-items: flex-start;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.message-item:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.message-item.is-unread {
  background: linear-gradient(90deg, #ecf5ff 0%, #ffffff 100%);
}

.unread-dot {
  position: absolute;
  top: 24px;
  left: 24px;
  width: 8px;
  height: 8px;
  background: #e94560;
  border-radius: 50%;
}

.message-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.message-content {
  flex: 1;
  min-width: 0;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.message-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.message-time {
  font-size: 13px;
  color: #909399;
  flex-shrink: 0;
  margin-left: 16px;
}

.message-desc {
  font-size: 14px;
  color: #606266;
  margin: 0;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.message-status {
  flex-shrink: 0;
}

.message-detail {
  padding: 12px 0;
}

.detail-header {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 20px;
}

.detail-info {
  flex: 1;
}

.detail-title {
  font-size: 18px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 8px 0;
}

.detail-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-time {
  font-size: 13px;
  color: #909399;
}

.detail-content {
  padding: 8px 0;
}

.detail-text {
  font-size: 15px;
  color: #303133;
  line-height: 1.8;
  margin: 0;
  white-space: pre-wrap;
}

@media (max-width: 768px) {
  .header {
    padding: 0 16px;
    height: auto;
    flex-direction: column;
    gap: 12px;
    padding: 12px 16px;
  }

  .header-left {
    width: 100%;
    justify-content: space-between;
  }

  .header-right {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
    gap: 8px;
  }

  .system-title {
    font-size: 16px;
  }

  .main-content {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .header-actions {
    width: 100%;
    justify-content: space-between;
  }

  .message-item {
    padding: 16px;
    flex-direction: column;
  }

  .message-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .message-time {
    margin-left: 0;
  }

  .message-status {
    width: 100%;
    display: flex;
    justify-content: flex-end;
    margin-top: 8px;
  }

  .unread-dot {
    top: 20px;
    left: 20px;
  }
}
</style>
