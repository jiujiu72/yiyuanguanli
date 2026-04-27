<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  ArrowLeft, 
  ChatDotRound, 
  Calendar, 
  Clock,
  Delete,
  Plus,
  Document
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUserInfo } from '../utils/auth'
import { 
  getUserConversations, 
  deleteConversation,
  getConversationById
} from '../utils/aiData'

const router = useRouter()

const conversations = ref([])
const loading = ref(false)

const currentUser = computed(() => {
  return getUserInfo() || { id: 1, username: '用户' }
})

const loadConversations = () => {
  loading.value = true
  setTimeout(() => {
    conversations.value = getUserConversations(currentUser.value.id || 1)
    loading.value = false
  }, 300)
}

const goBack = () => {
  router.push('/dashboard')
}

const startNewConsultation = () => {
  router.push('/ai-consultation')
}

const openConversation = (conversation) => {
  router.push({
    path: '/ai-consultation',
    query: { id: conversation.id }
  })
}

const handleDeleteConversation = async (conversation, event) => {
  event.stopPropagation()
  
  try {
    await ElMessageBox.confirm(
      '确定要删除这条问诊记录吗？删除后无法恢复。',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    deleteConversation(conversation.id)
    loadConversations()
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const formatDate = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return '今天'
  if (diff < 172800000) return '昨天'
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`
  
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`
}

const getFirstUserMessage = (conversation) => {
  const userMsg = conversation.messages.find(m => m.role === 'user')
  return userMsg ? userMsg.content : conversation.title
}

onMounted(() => {
  loadConversations()
})
</script>

<template>
  <div class="ai-history-container">
    <div class="page-header">
      <div class="header-left">
        <el-button type="primary" link @click="goBack" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <span class="page-title">历史问诊记录</span>
      </div>
      <el-button type="primary" @click="startNewConsultation">
        <el-icon><Plus /></el-icon>
        新问诊
      </el-button>
    </div>
    
    <div class="content-area">
      <div v-if="loading" class="loading-container">
        <el-icon class="loading-icon" :size="32"><ChatDotRound /></el-icon>
        <p>加载中...</p>
      </div>
      
      <div v-else-if="conversations.length === 0" class="empty-container">
        <el-icon class="empty-icon" :size="64"><ChatDotRound /></el-icon>
        <h3>暂无问诊记录</h3>
        <p>开始您的第一次AI问诊咨询吧</p>
        <el-button type="primary" size="large" @click="startNewConsultation">
          <el-icon><Plus /></el-icon>
          开始问诊
        </el-button>
      </div>
      
      <div v-else class="history-list">
        <div class="list-header">
          <span class="list-title">共 {{ conversations.length }} 条问诊记录</span>
        </div>
        
        <div 
          v-for="conversation in conversations" 
          :key="conversation.id"
          class="conversation-item"
          @click="openConversation(conversation)"
        >
          <div class="item-left">
            <div class="conversation-avatar">
              <el-icon :size="24"><ChatDotRound /></el-icon>
            </div>
            <div class="conversation-info">
              <div class="conversation-title">
                {{ conversation.title }}
              </div>
              <div class="conversation-preview">
                {{ getFirstUserMessage(conversation) }}
              </div>
              <div class="conversation-meta">
                <span class="meta-item">
                  <el-icon><Clock /></el-icon>
                  {{ formatDate(conversation.createTime) }}
                </span>
                <span v-if="conversation.departmentName" class="meta-item dept-tag">
                  <el-icon><Document /></el-icon>
                  {{ conversation.departmentName }}
                </span>
                <span class="meta-item">
                  {{ conversation.messages.length - 1 }} 条消息
                </span>
              </div>
            </div>
          </div>
          <div class="item-right">
            <el-button 
              type="danger" 
              link 
              class="delete-btn"
              @click="handleDeleteConversation(conversation, $event)"
              title="删除"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-history-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.page-header {
  height: 60px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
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

.back-btn {
  padding: 8px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.content-area {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #909399;
}

.loading-icon {
  animation: spin 1s linear infinite;
  color: #409eff;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  color: #c0c4cc;
  margin-bottom: 20px;
}

.empty-container h3 {
  font-size: 18px;
  color: #606266;
  margin: 0 0 8px 0;
}

.empty-container p {
  color: #909399;
  margin: 0 0 24px 0;
}

.history-list {
  max-width: 800px;
  margin: 0 auto;
}

.list-header {
  margin-bottom: 16px;
}

.list-title {
  font-size: 14px;
  color: #909399;
}

.conversation-item {
  background: #ffffff;
  border-radius: 12px;
  padding: 16px 20px;
  margin-bottom: 12px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.conversation-item:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.item-left {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  flex: 1;
  min-width: 0;
}

.conversation-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  flex-shrink: 0;
}

.conversation-info {
  flex: 1;
  min-width: 0;
}

.conversation-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.conversation-preview {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.conversation-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: #909399;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.dept-tag {
  background: #ecf5ff;
  color: #409eff;
  padding: 2px 8px;
  border-radius: 4px;
}

.item-right {
  margin-left: 12px;
}

.delete-btn {
  padding: 8px;
}

@media (max-width: 768px) {
  .page-header {
    padding: 0 16px;
    height: 56px;
  }
  
  .page-title {
    font-size: 16px;
  }
  
  .content-area {
    padding: 16px;
  }
  
  .conversation-item {
    padding: 12px 16px;
  }
  
  .conversation-avatar {
    width: 40px;
    height: 40px;
  }
  
  .conversation-avatar .el-icon {
    font-size: 20px;
  }
  
  .conversation-title {
    font-size: 14px;
  }
  
  .conversation-preview {
    font-size: 13px;
  }
  
  .conversation-meta {
    gap: 12px;
  }
}
</style>
