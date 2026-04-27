<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { 
  ArrowLeft, 
  CircleCheck, 
  User, 
  ChatDotRound, 
  Document,
  Calendar,
  Clock,
  Warning,
  Delete
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUserInfo } from '../utils/auth'
import { 
  getAiConfig, 
  isAiEnabled,
  createConversation,
  getConversationById,
  addMessageToConversation,
  generateAiResponse,
  containsSensitiveWord,
  deleteConversation
} from '../utils/aiData'

const router = useRouter()
const route = useRoute()

const messagesContainer = ref(null)
const inputMessage = ref('')
const messages = ref([])
const isTyping = ref(false)
const currentConversationId = ref(null)
const showDisclaimer = ref(true)
const config = ref(getAiConfig())

const currentUser = computed(() => {
  return getUserInfo() || { id: 1, username: '用户' }
})

const quickQuestions = [
  '头痛头晕怎么办？',
  '咳嗽感冒吃什么药？',
  '胃痛腹痛挂什么科？',
  '孩子发烧怎么办？',
  '腰痛脖子痛看什么科？',
  '皮肤过敏用什么药？'
]

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

const initConversation = async () => {
  const conversationId = route.query.id
  
  if (conversationId) {
    const conversation = getConversationById(conversationId)
    if (conversation) {
      currentConversationId.value = conversation.id
      messages.value = [...conversation.messages]
      showDisclaimer.value = false
      scrollToBottom()
      return
    }
  }
  
  if (!isAiEnabled()) {
    ElMessage.warning('AI问诊功能暂未开放，请稍后再试')
    router.push('/dashboard')
    return
  }
  
  const newConversation = createConversation(currentUser.value.id || 1, currentUser.value.username)
  currentConversationId.value = newConversation.id
  messages.value = [...newConversation.messages]
  scrollToBottom()
}

const sendMessage = async () => {
  const text = inputMessage.value.trim()
  if (!text || isTyping.value) return
  
  if (containsSensitiveWord(text)) {
    ElMessage.warning('您的消息包含敏感内容，请重新输入')
    return
  }
  
  const userMessage = {
    id: messages.value.length + 1,
    role: 'user',
    content: text,
    timestamp: new Date().toISOString()
  }
  
  messages.value.push(userMessage)
  inputMessage.value = ''
  scrollToBottom()
  
  addMessageToConversation(currentConversationId.value, 'user', text)
  
  isTyping.value = true
  showDisclaimer.value = false
  
  setTimeout(() => {
    const response = generateAiResponse(text, currentConversationId.value)
    
    const aiMessage = {
      id: messages.value.length + 1,
      role: 'assistant',
      content: response.content,
      timestamp: new Date().toISOString(),
      showDisclaimer: response.showDisclaimer,
      type: response.type,
      department: response.department,
      departmentName: response.departmentName
    }
    
    messages.value.push(aiMessage)
    addMessageToConversation(currentConversationId.value, 'assistant', response.content)
    
    isTyping.value = false
    scrollToBottom()
  }, 800 + Math.random() * 1000)
}

const sendQuickQuestion = (question) => {
  inputMessage.value = question
  sendMessage()
}

const goBack = () => {
  router.push('/dashboard')
}

const goToHistory = () => {
  router.push('/ai-history')
}

const goToAppointment = () => {
  router.push('/appointment')
}

const handleDeleteConversation = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要删除当前会话吗？删除后无法恢复。',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    deleteConversation(currentConversationId.value)
    ElMessage.success('会话已删除')
    router.push('/ai-history')
  } catch {
    // 用户取消
  }
}

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) {
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
  }
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

const handleKeyPress = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendMessage()
  }
}

onMounted(() => {
  initConversation()
})
</script>

<template>
  <div class="ai-consultation-container">
    <div class="chat-header">
      <div class="header-left">
        <el-button type="primary" link @click="goBack" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <div class="header-info">
          <div class="avatar">
            <el-icon :size="24"><ChatDotRound /></el-icon>
          </div>
          <div class="title-info">
            <span class="title">智能问诊助手</span>
            <span class="status">在线</span>
          </div>
        </div>
      </div>
      <div class="header-right">
        <el-button type="primary" link @click="goToHistory" title="历史记录">
          <el-icon><Clock /></el-icon>
        </el-button>
        <el-button type="primary" link @click="handleDeleteConversation" title="删除会话">
          <el-icon><Delete /></el-icon>
        </el-button>
      </div>
    </div>
    
    <div class="chat-messages" ref="messagesContainer">
      <div v-if="showDisclaimer" class="disclaimer-banner">
        <el-icon class="warning-icon"><Warning /></el-icon>
        <span class="disclaimer-text">{{ config.disclaimer }}</span>
      </div>
      
      <div 
        v-for="(message, index) in messages" 
        :key="message.id || index"
        class="message-wrapper"
        :class="{ 'user-message': message.role === 'user', 'ai-message': message.role === 'assistant' }"
      >
        <div class="message-avatar">
          <el-icon v-if="message.role === 'assistant'" :size="20"><ChatDotRound /></el-icon>
          <el-icon v-else :size="20"><User /></el-icon>
        </div>
        <div class="message-content-wrapper">
          <div class="message-bubble" :class="message.role">
            <p class="message-text">{{ message.content }}</p>
            
            <div 
              v-if="message.role === 'assistant' && message.type === 'department' && message.department" 
              class="action-buttons"
            >
              <el-button type="primary" size="small" @click="goToAppointment">
                <el-icon><Calendar /></el-icon>
                立即挂号
              </el-button>
              <el-button size="small" @click="sendQuickQuestion('还有其他问题')">
                继续咨询
              </el-button>
            </div>
          </div>
          
          <div v-if="message.showDisclaimer" class="message-disclaimer">
            <el-icon><Warning /></el-icon>
            <span>以上内容仅供参考，不作为诊断依据。如有不适，请及时就医。</span>
          </div>
          
          <span class="message-time">{{ formatTime(message.timestamp) }}</span>
        </div>
      </div>
      
      <div v-if="isTyping" class="message-wrapper ai-message">
        <div class="message-avatar">
          <el-icon :size="20"><ChatDotRound /></el-icon>
        </div>
        <div class="message-content-wrapper">
          <div class="message-bubble assistant typing-bubble">
            <span class="typing-dots">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="quick-questions" v-if="messages.length <= 2">
      <span class="quick-title">常见问题：</span>
      <div class="quick-buttons">
        <el-button 
          v-for="(question, index) in quickQuestions" 
          :key="index"
          size="small"
          @click="sendQuickQuestion(question)"
        >
          {{ question }}
        </el-button>
      </div>
    </div>
    
    <div class="chat-input-area">
      <div class="input-wrapper">
        <el-input
          v-model="inputMessage"
          type="textarea"
          :rows="1"
          placeholder="请描述您的症状或问题..."
          @keydown="handleKeyPress"
          resize="none"
          class="chat-input"
          :disabled="isTyping"
        />
        <el-button 
          type="primary" 
          class="send-btn"
          :disabled="!inputMessage.trim() || isTyping"
          @click="sendMessage"
        >
          <el-icon><CircleCheck /></el-icon>
        </el-button>
      </div>
      
      <div class="input-tips">
        <el-icon><Document /></el-icon>
        <span>提示：请详细描述您的症状、持续时间等，以便获得更准确的建议</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ai-consultation-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.chat-header {
  height: 60px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.back-btn {
  color: #ffffff !important;
  padding: 8px;
}

.header-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}

.title-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.title {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
}

.status {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

.header-right {
  display: flex;
  gap: 8px;
}

.header-right .el-button {
  color: #ffffff !important;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.disclaimer-banner {
  background: #fff7e6;
  border: 1px solid #ffd591;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.warning-icon {
  color: #fa8c16;
  font-size: 18px;
  flex-shrink: 0;
  margin-top: 2px;
}

.disclaimer-text {
  font-size: 13px;
  color: #fa8c16;
  line-height: 1.5;
}

.message-wrapper {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.user-message {
  flex-direction: row-reverse;
}

.ai-message {
  flex-direction: row;
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-message .message-avatar {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #ffffff;
}

.ai-message .message-avatar {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
  color: #ffffff;
}

.message-content-wrapper {
  max-width: 70%;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-message .message-content-wrapper {
  align-items: flex-end;
}

.ai-message .message-content-wrapper {
  align-items: flex-start;
}

.message-bubble {
  padding: 12px 16px;
  border-radius: 16px;
  word-break: break-word;
  line-height: 1.6;
}

.message-bubble.user {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #ffffff;
  border-bottom-right-radius: 4px;
}

.message-bubble.assistant {
  background: #ffffff;
  color: #303133;
  border-bottom-left-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.message-text {
  margin: 0;
  white-space: pre-wrap;
}

.action-buttons {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
  display: flex;
  gap: 8px;
}

.message-disclaimer {
  font-size: 12px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
}

.message-time {
  font-size: 11px;
  color: #c0c4cc;
  padding: 0 8px;
}

.typing-bubble {
  padding: 16px;
}

.typing-dots {
  display: flex;
  gap: 4px;
}

.typing-dots .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #909399;
  animation: typing 1.4s infinite;
}

.typing-dots .dot:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-dots .dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
  }
  30% {
    transform: translateY(-6px);
  }
}

.quick-questions {
  padding: 12px 16px;
  background: #ffffff;
  border-top: 1px solid #ebeef5;
  flex-shrink: 0;
}

.quick-title {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
  display: block;
}

.quick-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quick-buttons .el-button {
  border-radius: 16px;
}

.chat-input-area {
  background: #ffffff;
  padding: 12px 16px;
  border-top: 1px solid #ebeef5;
  flex-shrink: 0;
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.chat-input {
  flex: 1;
}

.chat-input :deep(.el-textarea__inner) {
  border-radius: 20px;
  padding: 10px 16px;
  resize: none;
  max-height: 120px;
  overflow-y: auto;
}

.send-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.input-tips {
  margin-top: 8px;
  font-size: 12px;
  color: #c0c4cc;
  display: flex;
  align-items: center;
  gap: 4px;
}

@media (max-width: 768px) {
  .chat-header {
    padding: 0 12px;
    height: 56px;
  }
  
  .chat-messages {
    padding: 12px;
  }
  
  .message-content-wrapper {
    max-width: 80%;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-buttons .el-button {
    width: 100%;
  }
  
  .quick-buttons {
    gap: 6px;
  }
  
  .quick-buttons .el-button {
    font-size: 12px;
    padding: 6px 10px;
  }
  
  .chat-input-area {
    padding: 8px 12px;
  }
}
</style>
