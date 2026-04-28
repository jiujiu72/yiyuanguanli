<script setup>
import { ref, reactive, computed, onMounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ChatDotRound, 
  VideoCamera, 
  Phone, 
  Document,
  User,
  UserFilled,
  Clock,
  Search,
  Refresh,
  Check,
  Close,
  WarningFilled,
  Star,
  ArrowLeft,
  Upload,
  Picture,
  Paperclip
} from '@element-plus/icons-vue'
import { 
  consultations,
  messages,
  consultationTypeOptions,
  consultationStatusOptions,
  getConsultationTypeText,
  getConsultationStatusText,
  getConsultationStatusType,
  getConsultationsByDoctor,
  getMessagesByConsultation,
  generateMessageId
} from '../../../utils/consultationData'
import { getUserInfo } from '../../../utils/auth'

const router = useRouter()

const currentDoctorId = ref(null)
const loading = ref(false)
const activeTab = ref('all')
const showDetail = ref(false)
const selectedConsultation = ref(null)
const messageInput = ref('')
const messageListRef = ref(null)

const searchForm = reactive({
  status: '',
  type: '',
  keyword: ''
})

const filteredConsultations = computed(() => {
  let result = currentDoctorId.value 
    ? getConsultationsByDoctor(currentDoctorId.value)
    : []
  
  if (activeTab.value !== 'all') {
    result = result.filter(c => c.status === activeTab.value)
  }
  
  if (searchForm.status) {
    result = result.filter(c => c.status === searchForm.status)
  }
  
  if (searchForm.type) {
    result = result.filter(c => c.type === searchForm.type)
  }
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(c => 
      c.patientName.toLowerCase().includes(keyword) ||
      c.orderNo.toLowerCase().includes(keyword) ||
      c.symptoms.toLowerCase().includes(keyword)
    )
  }
  
  return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
})

const consultationMessages = computed(() => {
  if (!selectedConsultation.value) return []
  return getMessagesByConsultation(selectedConsultation.value.id)
})

const stats = computed(() => {
  const allConsultations = currentDoctorId.value 
    ? getConsultationsByDoctor(currentDoctorId.value)
    : []
  
  const today = new Date().toISOString().slice(0, 10)
  
  return {
    total: allConsultations.length,
    pending: allConsultations.filter(c => c.status === 'pending').length,
    inProgress: allConsultations.filter(c => c.status === 'in_progress').length,
    completed: allConsultations.filter(c => c.status === 'completed').length,
    today: allConsultations.filter(c => c.createTime.startsWith(today)).length
  }
})

const getTypeIcon = (type) => {
  const icons = {
    text: Document,
    video: VideoCamera,
    voice: Phone
  }
  return icons[type] || Document
}

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 300)
}

const handleReset = () => {
  searchForm.status = ''
  searchForm.type = ''
  searchForm.keyword = ''
  handleSearch()
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

const openConsultation = (consultation) => {
  selectedConsultation.value = consultation
  showDetail.value = true
  nextTick(() => {
    scrollToBottom()
  })
}

const closeDetail = () => {
  showDetail.value = false
  selectedConsultation.value = null
}

const handleAcceptConsultation = (consultation) => {
  if (consultation.status !== 'pending') {
    ElMessage.warning('当前状态不可接诊')
    return
  }
  
  ElMessageBox.confirm(
    `确定要接诊患者 "${consultation.patientName}" 吗？`,
    '确认接诊',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'success'
    }
  ).then(() => {
    const index = consultations.findIndex(c => c.id === consultation.id)
    if (index !== -1) {
      consultations[index].status = 'in_progress'
      consultations[index].startTime = new Date().toLocaleString('zh-CN')
      consultations[index].updateTime = new Date().toLocaleString('zh-CN')
    }
    ElMessage.success('接诊成功')
    openConsultation(consultations[index])
  }).catch(() => {})
}

const handleEndConsultation = (consultation) => {
  if (consultation.status !== 'in_progress') {
    ElMessage.warning('当前状态不可结束')
    return
  }
  
  ElMessageBox.confirm(
    `确定要结束本次问诊吗？`,
    '结束确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = consultations.findIndex(c => c.id === consultation.id)
    if (index !== -1) {
      consultations[index].status = 'completed'
      consultations[index].endTime = new Date().toLocaleString('zh-CN')
      consultations[index].updateTime = new Date().toLocaleString('zh-CN')
      
      if (consultations[index].startTime) {
        const start = new Date(consultations[index].startTime)
        const end = new Date(consultations[index].endTime)
        consultations[index].duration = Math.round((end - start) / (1000 * 60))
      }
    }
    ElMessage.success('问诊已结束')
    closeDetail()
  }).catch(() => {})
}

const handleSendMessage = () => {
  if (!messageInput.value.trim()) {
    ElMessage.warning('请输入消息内容')
    return
  }
  
  if (!selectedConsultation.value) return
  
  const userInfo = getUserInfo()
  const newMessage = {
    id: generateMessageId(),
    consultationId: selectedConsultation.value.id,
    senderType: 'doctor',
    senderId: currentDoctorId.value,
    senderName: userInfo?.name || '医生',
    content: messageInput.value.trim(),
    type: 'text',
    createTime: new Date().toLocaleString('zh-CN')
  }
  
  messages.push(newMessage)
  messageInput.value = ''
  
  nextTick(() => {
    scrollToBottom()
  })
}

const scrollToBottom = () => {
  if (messageListRef.value) {
    messageListRef.value.scrollTop = messageListRef.value.scrollHeight
  }
}

const handleKeyPress = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSendMessage()
  }
}

const formatTime = (timeStr) => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="doctor-consultation-container">
    <div v-if="!showDetail" class="list-view">
      <div class="header">
        <div class="header-left">
          <h1 class="page-title">在线问诊</h1>
          <p class="page-desc">管理您的在线问诊订单</p>
        </div>
        <div class="header-right">
          <el-button type="primary" @click="handleRefresh" :loading="loading">
            <el-icon><Refresh /></el-icon>
            刷新
          </el-button>
        </div>
      </div>
      
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);">
            <el-icon :size="24" color="#ffffff"><ChatDotRound /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">总问诊数</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #e6a23c 0%, #f0b429 100%);">
            <el-icon :size="24" color="#ffffff"><WarningFilled /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value" style="color: #e6a23c">{{ stats.pending }}</div>
            <div class="stat-label">待接诊</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);">
            <el-icon :size="24" color="#ffffff"><Clock /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value" style="color: #67c23a">{{ stats.inProgress }}</div>
            <div class="stat-label">问诊中</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);">
            <el-icon :size="24" color="#ffffff"><Check /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.completed }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </div>
      </div>
      
      <el-card class="filter-card">
        <el-form :model="searchForm" inline class="filter-form">
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
              <el-option 
                v-for="item in consultationStatusOptions" 
                :key="item.value" 
                :label="item.label" 
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="类型">
            <el-select v-model="searchForm.type" placeholder="全部类型" clearable style="width: 120px">
              <el-option 
                v-for="item in consultationTypeOptions" 
                :key="item.value" 
                :label="item.label" 
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="搜索">
            <el-input
              v-model="searchForm.keyword"
              placeholder="搜索患者姓名、订单号"
              :prefix-icon="Search"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>
      
      <el-card class="tabs-card">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="全部" name="all" />
          <el-tab-pane :label="`待接诊 (${stats.pending})`" name="pending" />
          <el-tab-pane :label="`问诊中 (${stats.inProgress})`" name="in_progress" />
          <el-tab-pane :label="`已完成 (${stats.completed})`" name="completed" />
        </el-tabs>
      </el-card>
      
      <div class="consultation-list">
        <div 
          v-for="consultation in filteredConsultations" 
          :key="consultation.id"
          class="consultation-card"
          @click="openConsultation(consultation)"
        >
          <div class="card-header">
            <div class="patient-info">
              <el-avatar :size="48" class="patient-avatar">
                <el-icon :size="28"><User /></el-icon>
              </el-avatar>
              <div class="patient-details">
                <div class="patient-name">{{ consultation.patientName }}</div>
                <div class="patient-meta">
                  {{ consultation.patientGender }} / {{ consultation.patientAge }}岁
                </div>
              </div>
            </div>
            <div class="card-status">
              <el-tag :type="getConsultationStatusType(consultation.status)" size="small">
                {{ getConsultationStatusText(consultation.status) }}
              </el-tag>
              <div class="type-badge">
                <el-icon :size="16">
                  <component :is="getTypeIcon(consultation.type)" />
                </el-icon>
                <span>{{ getConsultationTypeText(consultation.type) }}</span>
              </div>
            </div>
          </div>
          
          <div class="card-body">
            <div class="symptoms-section">
              <div class="symptoms-label">主诉：</div>
              <div class="symptoms-text">{{ consultation.symptoms }}</div>
            </div>
            
            <div class="meta-row">
              <div class="meta-item">
                <span class="label">订单号：</span>
                <span class="value">{{ consultation.orderNo }}</span>
              </div>
              <div class="meta-item">
                <span class="label">问诊费：</span>
                <span class="value price">¥{{ consultation.price }}</span>
              </div>
              <div class="meta-item">
                <span class="label">创建时间：</span>
                <span class="value">{{ consultation.createTime }}</span>
              </div>
            </div>
            
            <div v-if="consultation.rating" class="rating-section">
              <div class="rating-stars">
                <el-icon v-for="i in 5" :key="i" :color="i <= consultation.rating ? '#f7ba2a' : '#c0c4cc'">
                  <Star />
                </el-icon>
              </div>
              <div class="rating-comment" v-if="consultation.comment">
                {{ consultation.comment }}
              </div>
            </div>
          </div>
          
          <div class="card-footer">
            <div class="footer-left">
              <template v-if="consultation.status === 'pending'">
                <el-icon color="#e6a23c"><WarningFilled /></el-icon>
                <span class="tip">等待您接诊</span>
              </template>
              <template v-else-if="consultation.status === 'in_progress'">
                <el-icon color="#67c23a"><Clock /></el-icon>
                <span class="tip">问诊进行中</span>
              </template>
              <template v-else-if="consultation.status === 'completed'">
                <el-icon color="#67c23a"><Check /></el-icon>
                <span class="tip">问诊已完成</span>
                <span v-if="consultation.duration" class="duration">
                  用时 {{ consultation.duration }} 分钟
                </span>
              </template>
            </div>
            <div class="footer-right">
              <el-button 
                v-if="consultation.status === 'pending'"
                type="primary" 
                size="small"
                @click.stop="handleAcceptConsultation(consultation)"
              >
                立即接诊
              </el-button>
              <el-button 
                v-else-if="consultation.status === 'in_progress'"
                type="success" 
                size="small"
              >
                继续问诊
              </el-button>
              <el-button 
                v-else
                type="primary" 
                size="small"
                link
              >
                查看详情
              </el-button>
            </div>
          </div>
        </div>
        
        <div v-if="filteredConsultations.length === 0" class="empty-list">
          <el-empty description="暂无问诊订单" />
        </div>
      </div>
    </div>
    
    <div v-else class="detail-view">
      <div class="detail-header">
        <div class="back-btn" @click="closeDetail">
          <el-icon><ArrowLeft /></el-icon>
          <span>返回</span>
        </div>
        <div class="detail-title">
          <el-avatar :size="40" class="patient-avatar">
            <el-icon :size="24"><User /></el-icon>
          </el-avatar>
          <div class="patient-info">
            <div class="patient-name">{{ selectedConsultation?.patientName }}</div>
            <div class="patient-meta">
              {{ selectedConsultation?.patientGender }} / {{ selectedConsultation?.patientAge }}岁
              <span class="divider">|</span>
              <el-tag :type="getConsultationStatusType(selectedConsultation?.status)" size="small">
                {{ getConsultationStatusText(selectedConsultation?.status) }}
              </el-tag>
            </div>
          </div>
        </div>
        <div class="detail-actions">
          <el-button 
            v-if="selectedConsultation?.status === 'in_progress'"
            type="danger" 
            @click="handleEndConsultation(selectedConsultation)"
          >
            结束问诊
          </el-button>
          <el-button 
            v-if="selectedConsultation?.type === 'video'"
            type="primary"
          >
            <el-icon><VideoCamera /></el-icon>
            视频通话
          </el-button>
          <el-button 
            v-if="selectedConsultation?.type === 'voice'"
            type="success"
          >
            <el-icon><Phone /></el-icon>
            语音通话
          </el-button>
        </div>
      </div>
      
      <div class="detail-content">
        <div class="patient-info-panel">
          <el-card class="info-card">
            <template #header>
              <div class="card-title">患者信息</div>
            </template>
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="姓名">
                {{ selectedConsultation?.patientName }}
              </el-descriptions-item>
              <el-descriptions-item label="性别/年龄">
                {{ selectedConsultation?.patientGender }} / {{ selectedConsultation?.patientAge }}岁
              </el-descriptions-item>
              <el-descriptions-item label="联系电话">
                {{ selectedConsultation?.patientPhone }}
              </el-descriptions-item>
              <el-descriptions-item label="主诉">
                {{ selectedConsultation?.symptoms }}
              </el-descriptions-item>
              <el-descriptions-item label="既往病史">
                {{ selectedConsultation?.medicalHistory || '无' }}
              </el-descriptions-item>
              <el-descriptions-item label="过敏史">
                {{ selectedConsultation?.allergyHistory || '无' }}
              </el-descriptions-item>
              <el-descriptions-item label="当前用药">
                {{ selectedConsultation?.currentMedications || '无' }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </div>
        
        <div class="chat-panel">
          <div class="chat-messages" ref="messageListRef">
            <div 
              v-for="message in consultationMessages" 
              :key="message.id"
              class="message-item"
              :class="{ 'is-self': message.senderType === 'doctor' }"
            >
              <div class="message-avatar">
                <el-avatar :size="36">
                  <el-icon :size="20">
                    <component :is="message.senderType === 'doctor' ? User : UserFilled" />
                  </el-icon>
                </el-avatar>
              </div>
              <div class="message-content">
                <div class="message-header">
                  <span class="sender-name">{{ message.senderName }}</span>
                  <span class="message-time">{{ formatTime(message.createTime) }}</span>
                </div>
                <div class="message-bubble">
                  {{ message.content }}
                </div>
              </div>
            </div>
            
            <div v-if="consultationMessages.length === 0" class="empty-chat">
              <el-empty description="暂无消息" />
            </div>
          </div>
          
          <div 
            v-if="selectedConsultation?.status === 'in_progress' || selectedConsultation?.status === 'pending'"
            class="chat-input-area"
          >
            <div class="input-toolbar">
              <el-button type="text" size="small">
                <el-icon><Picture /></el-icon>
                图片
              </el-button>
              <el-button type="text" size="small">
                <el-icon><Paperclip /></el-icon>
                附件
              </el-button>
            </div>
            <div class="input-box">
              <el-input
                v-model="messageInput"
                type="textarea"
                :rows="3"
                placeholder="请输入回复内容..."
                @keydown="handleKeyPress"
              />
              <div class="send-btn">
                <el-button type="primary" @click="handleSendMessage">
                  <el-icon><Upload /></el-icon>
                  发送
                </el-button>
              </div>
            </div>
          </div>
          
          <div 
            v-else
            class="consultation-ended"
          >
            <el-alert title="问诊已结束" type="info" :closable="false">
              <template #default>
                <div v-if="selectedConsultation?.endTime">
                  结束时间：{{ selectedConsultation.endTime }}
                </div>
                <div v-if="selectedConsultation?.duration">
                  问诊时长：{{ selectedConsultation.duration }} 分钟
                </div>
              </template>
            </el-alert>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.doctor-consultation-container {
  min-height: 100vh;
  background: #f5f7fa;
}

.list-view {
  display: flex;
  flex-direction: column;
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
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.stat-icon {
  width: 56px;
  height: 56px;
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
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.filter-card,
.tabs-card {
  border-radius: 12px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.consultation-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.consultation-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.3s ease;
}

.consultation-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.patient-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.patient-avatar {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.patient-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.patient-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.patient-meta {
  font-size: 13px;
  color: #909399;
}

.card-status {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.type-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #606266;
}

.card-body {
  padding: 16px 0;
  border-top: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 16px;
}

.symptoms-section {
  margin-bottom: 12px;
}

.symptoms-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.symptoms-text {
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.meta-item {
  display: flex;
  align-items: center;
  font-size: 13px;
}

.meta-item .label {
  color: #909399;
  margin-right: 4px;
}

.meta-item .value {
  color: #303133;
  font-weight: 500;
}

.meta-item .price {
  color: #f56c6c;
}

.rating-section {
  margin-top: 12px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.rating-stars {
  margin-bottom: 8px;
}

.rating-comment {
  font-size: 13px;
  color: #606266;
  font-style: italic;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tip {
  font-size: 13px;
  color: #606266;
}

.duration {
  margin-left: 8px;
  padding-left: 8px;
  border-left: 1px solid #ebeef5;
  font-size: 13px;
  color: #909399;
}

.empty-list {
  padding: 60px 20px;
  text-align: center;
}

.detail-view {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 48px);
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #ffffff;
  border-radius: 12px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-btn:hover {
  background: #ecf5ff;
  color: #409eff;
}

.detail-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-actions {
  display: flex;
  gap: 12px;
}

.detail-content {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 16px;
  flex: 1;
  overflow: hidden;
}

.patient-info-panel {
  display: flex;
  flex-direction: column;
}

.info-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.chat-panel {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.message-item {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.message-item.is-self {
  flex-direction: row-reverse;
}

.message-avatar {
  flex-shrink: 0;
}

.message-content {
  max-width: 70%;
}

.message-header {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 4px;
}

.message-item.is-self .message-header {
  justify-content: flex-end;
}

.sender-name {
  font-size: 13px;
  font-weight: 600;
  color: #606266;
}

.message-time {
  font-size: 12px;
  color: #c0c4cc;
}

.message-bubble {
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 12px;
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
  word-break: break-word;
}

.message-item.is-self .message-bubble {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #ffffff;
}

.empty-chat {
  padding: 40px;
}

.chat-input-area {
  border-top: 1px solid #ebeef5;
  padding: 16px;
}

.input-toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.input-box {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.input-box :deep(.el-textarea) {
  flex: 1;
}

.send-btn {
  flex-shrink: 0;
}

.consultation-ended {
  padding: 20px;
  border-top: 1px solid #ebeef5;
}

.divider {
  margin: 0 8px;
  color: #c0c4cc;
}

@media (max-width: 1200px) {
  .detail-content {
    grid-template-columns: 1fr;
  }
  
  .patient-info-panel {
    display: none;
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
  
  .filter-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-form :deep(.el-form-item) {
    margin-right: 0;
  }
  
  .card-header {
    flex-direction: column;
    gap: 12px;
  }
  
  .card-status {
    align-items: flex-start;
    flex-direction: row;
    gap: 12px;
  }
  
  .meta-row {
    flex-direction: column;
    gap: 8px;
  }
  
  .card-footer {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .footer-right {
    width: 100%;
  }
  
  .footer-right .el-button {
    width: 100%;
  }
  
  .detail-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .detail-actions {
    width: 100%;
  }
  
  .detail-actions .el-button {
    flex: 1;
  }
  
  .message-content {
    max-width: 85%;
  }
}
</style>
