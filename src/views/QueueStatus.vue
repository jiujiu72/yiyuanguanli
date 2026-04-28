<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElNotification } from 'element-plus'
import { 
  Clock, 
  User, 
  Location, 
  Bell,
  ArrowLeft,
  Refresh,
  DocumentChecked,
  WarningFilled,
  Check,
  ArrowRight,
  Timer
} from '@element-plus/icons-vue'
import { getUserInfo } from '../utils/auth'
import {
  queueRecords,
  getQueueRecordById,
  getQueueStatusText,
  getQueueStatusType,
  getActiveQueueRecords,
  generateMessageId,
  queueMessages
} from '../utils/queueData'

const router = useRouter()
const route = useRoute()

const currentUser = computed(() => {
  return getUserInfo() || { username: '用户', id: 1 }
})

const loading = ref(false)
const refreshing = ref(false)
const queueRecord = ref(null)
let refreshInterval = null

const activeQueues = computed(() => {
  return getActiveQueueRecords(currentUser.value.id || 1)
})

const currentPosition = computed(() => {
  return queueRecord.value?.currentPosition || 0
})

const waitingCount = computed(() => {
  return queueRecord.value?.waitingCount || 0
})

const estimatedWaitTime = computed(() => {
  return queueRecord.value?.estimatedWaitTime || 0
})

const progressPercentage = computed(() => {
  if (!queueRecord.value) return 0
  if (queueRecord.value.status === 'completed') return 100
  if (queueRecord.value.status === 'in_progress') return 75
  const total = waitingCount.value + 1
  const current = total - currentPosition.value + 1
  return Math.round((current / total) * 70)
})

const waitTimeDisplay = computed(() => {
  const minutes = estimatedWaitTime.value
  if (minutes < 60) {
    return `约 ${minutes} 分钟`
  }
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `约 ${hours} 小时 ${mins} 分钟` : `约 ${hours} 小时`
})

const statusConfig = computed(() => {
  if (!queueRecord.value) return { color: '#94a3b8', bgColor: '#f1f5f9', text: '未知' }
  const status = queueRecord.value.status
  const configs = {
    waiting: { color: '#f59e0b', bgColor: '#fffbeb', text: '等候中' },
    in_progress: { color: '#3b82f6', bgColor: '#eff6ff', text: '检查中' },
    completed: { color: '#10b981', bgColor: '#ecfdf5', text: '已完成' },
    missed: { color: '#ef4444', bgColor: '#fef2f2', text: '已过号' }
  }
  return configs[status] || { color: '#94a3b8', bgColor: '#f1f5f9', text: '未知' }
})

const getDepartmentLabel = (dept) => {
  const labels = {
    radiology: '放射科',
    ultrasound: '超声科',
    cardiology: '心内科',
    laboratory: '检验科'
  }
  return labels[dept] || dept
}

const handleBack = () => {
  router.push('/my-queues')
}

const refreshData = async () => {
  refreshing.value = true
  
  if (queueRecord.value && queueRecord.value.status === 'waiting') {
    const newWaitingCount = Math.max(0, queueRecord.value.waitingCount - 1)
    queueRecord.value.waitingCount = newWaitingCount
    queueRecord.value.currentPosition = newWaitingCount + 1
    queueRecord.value.estimatedWaitTime = Math.max(0, queueRecord.value.estimatedWaitTime - 5)
    
    if (newWaitingCount === 0) {
      queueRecord.value.status = 'in_progress'
      ElNotification({
        title: '叫号提醒',
        message: `您的${queueRecord.value.examinationName}即将开始，请前往${queueRecord.value.roomNo}等候！`,
        type: 'success',
        duration: 0,
        icon: Bell
      })
      
      const newMessage = {
        id: generateMessageId(),
        patientId: currentUser.value.id || 1,
        queueRecordId: queueRecord.value.id,
        type: 'urgent',
        title: '叫号提醒',
        content: `您的${queueRecord.value.examinationName}即将开始，请前往${queueRecord.value.roomNo}等候！`,
        isRead: false,
        createTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
      }
      queueMessages.unshift(newMessage)
    } else if (newWaitingCount <= 2) {
      ElNotification({
        title: '临近叫号提醒',
        message: `您的${queueRecord.value.examinationName}前方还有${newWaitingCount}人等候，请做好准备！`,
        type: 'warning',
        duration: 10000,
        icon: WarningFilled
      })
    }
  }
  
  setTimeout(() => {
    refreshing.value = false
    ElMessage.success('已刷新')
  }, 500)
}

const toggleRefresh = (enabled) => {
  if (enabled) {
    refreshInterval = setInterval(() => {
      refreshData()
    }, 30000)
    ElMessage.success('已开启自动刷新，每30秒刷新一次')
  } else {
    if (refreshInterval) {
      clearInterval(refreshInterval)
      refreshInterval = null
    }
    ElMessage.info('已关闭自动刷新')
  }
}

const takeNumber = async () => {
  if (activeQueues.value.length > 0) {
    ElMessage.warning('您已有正在等待的检查')
    return
  }
  
  router.push('/examination-appointment')
}

const goToMyQueues = () => {
  router.push('/my-queues')
}

onMounted(() => {
  const queueId = route.query.id
  if (queueId) {
    const record = getQueueRecordById(parseInt(queueId))
    if (record) {
      queueRecord.value = { ...record }
    }
  } else {
    if (activeQueues.value.length > 0) {
      queueRecord.value = { ...activeQueues.value[0] }
    }
  }
  
  if (queueRecord.value && queueRecord.value.status === 'waiting') {
    toggleRefresh(true)
  }
})

onUnmounted(() => {
  if (refreshInterval) {
    clearInterval(refreshInterval)
  }
})

watch(() => route.query.id, (newId) => {
  if (newId) {
    const record = getQueueRecordById(parseInt(newId))
    if (record) {
      queueRecord.value = { ...record }
    }
  }
})
</script>

<template>
  <div class="queue-container">
    <header class="queue-header">
      <div class="header-left">
        <button class="back-btn" @click="handleBack">
          <el-icon :size="20">
            <ArrowLeft />
          </el-icon>
        </button>
        <div class="header-title">
          <h1 class="page-title">排队进度</h1>
          <p class="page-subtitle" v-if="queueRecord">{{ queueRecord.examinationName }}</p>
        </div>
      </div>
      <button class="refresh-btn" @click="refreshData" :disabled="refreshing">
        <el-icon :size="18" :class="{ 'is-rotating': refreshing }">
          <Refresh />
        </el-icon>
      </button>
    </header>

    <main class="queue-main">
      <div v-if="!queueRecord" class="empty-state">
        <div class="empty-icon">
          <el-icon :size="48" color="#cbd5e1">
            <Timer />
          </el-icon>
        </div>
        <h3 class="empty-title">暂无正在进行的检查排队</h3>
        <p class="empty-desc">您可以预约检查项目，开始便捷的线上排队服务</p>
        <button class="empty-btn" @click="takeNumber">
          <span>预约检查</span>
          <el-icon><ArrowRight /></el-icon>
        </button>
      </div>

      <div v-else class="queue-content">
        <div class="status-card">
          <div class="status-header">
            <div class="status-title">
              <h2>{{ queueRecord.examinationName }}</h2>
              <span 
                class="status-badge" 
                :style="{ backgroundColor: statusConfig.bgColor, color: statusConfig.color }"
              >
                {{ statusConfig.text }}
              </span>
            </div>
            <div class="queue-number">
              <span class="queue-label">排队号</span>
              <span class="queue-value">{{ queueRecord.queueNo }}</span>
            </div>
          </div>
        </div>

        <div class="stats-card">
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-value" :style="{ color: statusConfig.color }">
                {{ currentPosition }}
              </div>
              <div class="stat-label">当前序号</div>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <div class="stat-value" :style="{ color: statusConfig.color }">
                {{ waitingCount }}
              </div>
              <div class="stat-label">前方等候</div>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <div class="stat-value" :style="{ color: statusConfig.color }">
                {{ waitTimeDisplay }}
              </div>
              <div class="stat-label">预估等待</div>
            </div>
          </div>
        </div>

        <div class="progress-card">
          <div class="progress-header">
            <span class="progress-title">排队进度</span>
            <span class="progress-percent">{{ progressPercentage }}%</span>
          </div>
          <div class="progress-bar-wrapper">
            <div 
              class="progress-bar" 
              :style="{ 
                width: progressPercentage + '%',
                backgroundColor: statusConfig.color
              }"
            ></div>
          </div>
          
          <div class="progress-steps">
            <div class="step-item" :class="{ 'is-active': true }">
              <div class="step-icon" :class="{ 'is-completed': true }">
                <el-icon :size="14"><Check /></el-icon>
              </div>
              <span class="step-label">预约取号</span>
            </div>
            <div 
              class="step-line" 
              :class="{ 'is-active': queueRecord.status === 'in_progress' || queueRecord.status === 'completed' }"
              :style="{ backgroundColor: queueRecord.status === 'in_progress' || queueRecord.status === 'completed' ? statusConfig.color : '#e2e8f0' }"
            ></div>
            <div 
              class="step-item" 
              :class="{ 'is-active': queueRecord.status === 'in_progress' || queueRecord.status === 'completed' }"
            >
              <div 
                class="step-icon" 
                :class="{ 'is-active': queueRecord.status === 'in_progress', 'is-completed': queueRecord.status === 'completed' }"
                :style="{ 
                  backgroundColor: (queueRecord.status === 'in_progress' || queueRecord.status === 'completed') ? statusConfig.color : '#e2e8f0',
                  color: (queueRecord.status === 'in_progress' || queueRecord.status === 'completed') ? '#fff' : '#94a3b8'
                }"
              >
                <el-icon :size="14"><User /></el-icon>
              </div>
              <span class="step-label">等候叫号</span>
            </div>
            <div 
              class="step-line" 
              :class="{ 'is-active': queueRecord.status === 'completed' }"
              :style="{ backgroundColor: queueRecord.status === 'completed' ? statusConfig.color : '#e2e8f0' }"
            ></div>
            <div 
              class="step-item" 
              :class="{ 'is-active': queueRecord.status === 'completed' }"
            >
              <div 
                class="step-icon" 
                :class="{ 'is-completed': queueRecord.status === 'completed' }"
                :style="{ 
                  backgroundColor: queueRecord.status === 'completed' ? statusConfig.color : '#e2e8f0',
                  color: queueRecord.status === 'completed' ? '#fff' : '#94a3b8'
                }"
              >
                <el-icon :size="14"><Check /></el-icon>
              </div>
              <span class="step-label">检查完成</span>
            </div>
          </div>
        </div>

        <div class="detail-card">
          <div class="detail-header">
            <span class="detail-title">检查详情</span>
          </div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">检查项目</span>
              <span class="detail-value">{{ queueRecord.examinationName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">检查科室</span>
              <span class="detail-value">
                <span class="dept-tag" :style="{ backgroundColor: '#f8fafc', color: '#64748b' }">
                  <el-icon :size="12"><Location /></el-icon>
                  {{ getDepartmentLabel(queueRecord.department) }}
                </span>
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">检查室</span>
              <span class="detail-value">{{ queueRecord.roomNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">预约时间</span>
              <span class="detail-value">
                <el-icon :size="14" color="#94a3b8"><Clock /></el-icon>
                {{ queueRecord.appointmentDate }} {{ queueRecord.appointmentTime }}
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">患者姓名</span>
              <span class="detail-value">{{ queueRecord.patientName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">联系电话</span>
              <span class="detail-value">{{ queueRecord.patientPhone }}</span>
            </div>
          </div>
        </div>

        <div class="actions-wrapper">
          <button class="action-btn primary" @click="refreshData" :disabled="refreshing">
            <el-icon><Refresh /></el-icon>
            <span>刷新状态</span>
          </button>
          <button class="action-btn secondary" @click="goToMyQueues">
            <el-icon><DocumentChecked /></el-icon>
            <span>我的排队记录</span>
          </button>
        </div>

        <div class="tips-card">
          <div class="tips-header">
            <el-icon :size="18" color="#3b82f6"><Bell /></el-icon>
            <span class="tips-title">温馨提示</span>
          </div>
          <ul class="tips-list">
            <li>• 请在检查前15分钟到达检查室等候</li>
            <li>• 请携带好您的检查申请单和相关检查资料</li>
            <li>• 部分检查需要空腹或憋尿，请遵医嘱</li>
            <li>• 叫号时系统会自动发送提醒，请保持手机畅通</li>
          </ul>
        </div>
      </div>

      <div v-if="activeQueues.length > 1" class="other-queues">
        <div class="other-header">
          <span class="other-title">其他正在等待的检查</span>
        </div>
        <div class="other-list">
          <div 
            v-for="queue in activeQueues.filter(q => q.id !== queueRecord?.id)" 
            :key="queue.id"
            class="other-item"
            @click="queueRecord = { ...queue }"
          >
            <div class="other-info">
              <span class="other-name">{{ queue.examinationName }}</span>
              <span class="other-no">{{ queue.queueNo }}</span>
            </div>
            <div class="other-meta">
              <span class="other-room">{{ queue.roomNo }}</span>
              <span class="other-action">查看</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.queue-container {
  width: 100vw;
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
}

/* ===== Header ===== */
.queue-header {
  height: 72px;
  background: #ffffff;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #f8fafc;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #64748b;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: #eff6ff;
  color: #3b82f6;
}

.header-title {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.page-subtitle {
  font-size: 12px;
  color: #94a3b8;
  margin: 0;
}

.refresh-btn {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #eff6ff;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #3b82f6;
  transition: all 0.2s ease;
}

.refresh-btn:hover:not(:disabled) {
  background: #dbeafe;
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.is-rotating {
  animation: rotate 1s linear infinite;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* ===== Main ===== */
.queue-main {
  flex: 1;
  padding: 24px;
  max-width: 600px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

/* ===== Empty State ===== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
}

.empty-icon {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 8px 0;
}

.empty-desc {
  font-size: 14px;
  color: #64748b;
  margin: 0 0 24px 0;
  text-align: center;
}

.empty-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  font-size: 15px;
  font-weight: 500;
  color: #ffffff;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.empty-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(59, 130, 246, 0.3);
}

/* ===== Cards ===== */
.queue-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.status-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 20px;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.status-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-title h2 {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.queue-number {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.queue-label {
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 4px;
}

.queue-value {
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
}

/* ===== Stats ===== */
.stats-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 20px;
}

.stats-grid {
  display: flex;
  justify-content: space-around;
  align-items: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
}

.stat-label {
  font-size: 13px;
  color: #64748b;
}

.stat-divider {
  width: 1px;
  height: 40px;
  background: #f1f5f9;
}

/* ===== Progress ===== */
.progress-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 20px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.progress-title {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.progress-percent {
  font-size: 14px;
  font-weight: 600;
  color: #3b82f6;
}

.progress-bar-wrapper {
  width: 100%;
  height: 8px;
  background: #f1f5f9;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 24px;
}

.progress-bar {
  height: 100%;
  border-radius: 4px;
  transition: width 0.5s ease;
}

/* ===== Steps ===== */
.progress-steps {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  position: relative;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  z-index: 1;
}

.step-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.step-icon.is-active {
  animation: pulse 2s infinite;
}

.step-icon.is-completed {
  background: #10b981;
  color: #ffffff;
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
  50% { box-shadow: 0 0 0 8px rgba(59, 130, 246, 0); }
}

.step-label {
  font-size: 12px;
  color: #94a3b8;
}

.step-item.is-active .step-label {
  color: #1e293b;
  font-weight: 500;
}

.step-line {
  flex: 1;
  height: 2px;
  background: #e2e8f0;
  margin: 13px 8px 0 8px;
  transition: background 0.3s ease;
}

.step-line.is-active {
  background: #3b82f6;
}

/* ===== Detail ===== */
.detail-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 20px;
}

.detail-header {
  margin-bottom: 16px;
}

.detail-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 12px;
  color: #94a3b8;
}

.detail-value {
  font-size: 14px;
  font-weight: 500;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 6px;
}

.dept-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
}

/* ===== Actions ===== */
.actions-wrapper {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 16px;
  border-radius: 12px;
  border: none;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: #ffffff;
}

.action-btn.primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(59, 130, 246, 0.3);
}

.action-btn.primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.action-btn.secondary {
  background: #f8fafc;
  color: #475569;
  border: 1px solid #e2e8f0;
}

.action-btn.secondary:hover {
  background: #f1f5f9;
}

/* ===== Tips ===== */
.tips-card {
  background: linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%);
  border-radius: 16px;
  padding: 20px;
}

.tips-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.tips-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e40af;
}

.tips-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.tips-list li {
  font-size: 13px;
  color: #3b82f6;
  line-height: 2;
}

/* ===== Other Queues ===== */
.other-queues {
  margin-top: 8px;
}

.other-header {
  margin-bottom: 12px;
}

.other-title {
  font-size: 14px;
  font-weight: 600;
  color: #334155;
}

.other-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.other-item {
  background: #ffffff;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.other-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.other-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.other-name {
  font-size: 14px;
  font-weight: 500;
  color: #1e293b;
}

.other-no {
  font-size: 12px;
  color: #94a3b8;
}

.other-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.other-room {
  font-size: 13px;
  color: #64748b;
}

.other-action {
  font-size: 13px;
  color: #3b82f6;
  font-weight: 500;
}

/* ===== Responsive ===== */
@media (max-width: 768px) {
  .queue-header {
    padding: 16px 20px;
    height: auto;
  }

  .queue-main {
    padding: 16px;
  }

  .stats-grid {
    flex-direction: column;
    gap: 20px;
  }

  .stat-divider {
    display: none;
  }

  .actions-wrapper {
    grid-template-columns: 1fr;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .progress-steps {
    flex-wrap: wrap;
  }

  .step-line {
    display: none;
  }
}
</style>