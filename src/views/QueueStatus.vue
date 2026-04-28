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
  WarningFilled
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

const statusColor = computed(() => {
  if (!queueRecord.value) return '#909399'
  const status = queueRecord.value.status
  switch (status) {
    case 'waiting':
      return '#e6a23c'
    case 'in_progress':
      return '#409eff'
    case 'completed':
      return '#67c23a'
    case 'missed':
      return '#f56c6c'
    default:
      return '#909399'
  }
})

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
  <div class="queue-status-container">
    <div class="header">
      <div class="header-left">
        <el-icon class="back-icon" @click="handleBack">
          <ArrowLeft />
        </el-icon>
        <span class="page-title">排队进度</span>
      </div>
      <div class="header-right">
        <el-button type="primary" link @click="refreshData" :loading="refreshing">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <div v-if="!queueRecord" class="no-queue-section">
        <el-empty description="暂无正在进行的检查排队">
          <el-button type="primary" @click="takeNumber">
            <el-icon><DocumentChecked /></el-icon>
            预约检查
          </el-button>
        </el-empty>
      </div>

      <div v-else class="queue-detail-section">
        <el-card class="status-card" :style="{ borderLeft: `4px solid ${statusColor}` }">
          <div class="status-header">
            <div class="examination-info">
              <div class="examination-name">{{ queueRecord.examinationName }}</div>
              <div class="queue-no">
                <el-tag :type="getQueueStatusType(queueRecord.status)" size="large">
                  排队号：{{ queueRecord.queueNo }}
                </el-tag>
              </div>
            </div>
            <div class="status-badge">
              <el-tag :type="getQueueStatusType(queueRecord.status)" effect="dark" size="large">
                {{ getQueueStatusText(queueRecord.status) }}
              </el-tag>
            </div>
          </div>

          <el-divider />

          <div class="progress-section">
            <div class="progress-info">
              <div class="progress-stats">
                <div class="stat-item">
                  <div class="stat-value">{{ currentPosition }}</div>
                  <div class="stat-label">当前序号</div>
                </div>
                <div class="stat-divider"></div>
                <div class="stat-item">
                  <div class="stat-value">{{ waitingCount }}</div>
                  <div class="stat-label">前方等候</div>
                </div>
                <div class="stat-divider"></div>
                <div class="stat-item">
                  <div class="stat-value">{{ waitTimeDisplay }}</div>
                  <div class="stat-label">预估等待</div>
                </div>
              </div>
            </div>

            <div class="progress-bar-section">
              <div class="progress-label">
                <span>排队进度</span>
                <span>{{ progressPercentage }}%</span>
              </div>
              <el-progress
                :percentage="progressPercentage"
                :color="statusColor"
                :stroke-width="12"
              />
              <div class="progress-steps">
                <div class="step-item" :class="{ 'is-active': queueRecord.status === 'waiting' || queueRecord.status === 'in_progress' || queueRecord.status === 'completed' }">
                  <div class="step-icon">
                    <el-icon><DocumentChecked /></el-icon>
                  </div>
                  <div class="step-label">预约取号</div>
                </div>
                <div class="step-line" :class="{ 'is-active': queueRecord.status === 'in_progress' || queueRecord.status === 'completed' }"></div>
                <div class="step-item" :class="{ 'is-active': queueRecord.status === 'in_progress' || queueRecord.status === 'completed' }">
                  <div class="step-icon">
                    <el-icon><User /></el-icon>
                  </div>
                  <div class="step-label">等候叫号</div>
                </div>
                <div class="step-line" :class="{ 'is-active': queueRecord.status === 'completed' }"></div>
                <div class="step-item" :class="{ 'is-active': queueRecord.status === 'completed' }">
                  <div class="step-icon">
                    <el-icon><Check /></el-icon>
                  </div>
                  <div class="step-label">检查完成</div>
                </div>
              </div>
            </div>
          </div>
        </el-card>

        <el-card class="detail-card">
          <template #header>
            <span class="card-title">检查详情</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="检查项目">
              <span class="detail-value">{{ queueRecord.examinationName }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="检查科室">
              <el-tag type="info">
                <el-icon><Location /></el-icon>
                {{ queueRecord.department === 'radiology' ? '放射科' : 
                    queueRecord.department === 'ultrasound' ? '超声科' :
                    queueRecord.department === 'cardiology' ? '心内科' : '检验科' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="检查室">
              <span class="detail-value">{{ queueRecord.roomNo }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="预约时间">
              <span class="detail-value">
                <el-icon><Clock /></el-icon>
                {{ queueRecord.appointmentDate }} {{ queueRecord.appointmentTime }}
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="患者姓名">
              <span class="detail-value">{{ queueRecord.patientName }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="联系电话">
              <span class="detail-value">{{ queueRecord.patientPhone }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="取号时间" :span="2">
              <span class="detail-value">{{ queueRecord.createTime }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <div class="action-section">
          <el-button type="primary" size="large" @click="refreshData" :loading="refreshing">
            <el-icon><Refresh /></el-icon>
            刷新状态
          </el-button>
          <el-button size="large" @click="goToMyQueues">
            <el-icon><DocumentChecked /></el-icon>
            我的排队记录
          </el-button>
        </div>

        <el-alert
          title="温馨提示"
          type="info"
          show-icon
          :closable="false"
          class="alert-tip"
        >
          <template #default>
            <ul class="tip-list">
              <li>• 请在检查前15分钟到达检查室等候</li>
              <li>• 请携带好您的检查申请单和相关检查资料</li>
              <li>• 部分检查需要空腹或憋尿，请遵医嘱</li>
              <li>• 叫号时系统会自动发送提醒，请保持手机畅通</li>
            </ul>
          </template>
        </el-alert>
      </div>

      <div v-if="activeQueues.length > 1" class="other-queues-section">
        <el-card>
          <template #header>
            <span class="card-title">其他正在等待的检查</span>
          </template>
          <el-table :data="activeQueues.filter(q => q.id !== queueRecord?.id)" style="width: 100%">
            <el-table-column prop="queueNo" label="排队号" width="120" />
            <el-table-column prop="examinationName" label="检查项目" />
            <el-table-column prop="roomNo" label="检查室" width="120" />
            <el-table-column label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getQueueStatusType(scope.row.status)" size="small">
                  {{ getQueueStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100">
              <template #default="scope">
                <el-button type="primary" link @click="queueRecord = { ...scope.row }">
                  查看
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.queue-status-container {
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
  padding: 0 24px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-icon {
  font-size: 20px;
  color: #606266;
  cursor: pointer;
  transition: color 0.3s;
}

.back-icon:hover {
  color: #409eff;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.main-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.no-queue-section {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.status-card {
  margin-bottom: 24px;
  border-radius: 12px;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.examination-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.examination-name {
  font-size: 22px;
  font-weight: 700;
  color: #303133;
}

.progress-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.progress-stats {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 20px 0;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border-radius: 12px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 36px;
  font-weight: 700;
  color: #409eff;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #606266;
  margin-top: 8px;
}

.stat-divider {
  width: 1px;
  height: 60px;
  background: #dcdfe6;
}

.progress-bar-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #606266;
  font-weight: 600;
}

.progress-steps {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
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
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
  transition: all 0.3s;
}

.step-item.is-active .step-icon {
  background: #409eff;
  color: #ffffff;
}

.step-label {
  font-size: 12px;
  color: #909399;
}

.step-item.is-active .step-label {
  color: #409eff;
  font-weight: 600;
}

.step-line {
  flex: 1;
  height: 3px;
  background: #e4e7ed;
  margin: 0 8px;
  position: relative;
  top: -16px;
}

.step-line.is-active {
  background: #409eff;
}

.detail-card {
  margin-bottom: 24px;
  border-radius: 12px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.detail-value {
  font-weight: 500;
  color: #303133;
}

.action-section {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 24px;
}

.alert-tip {
  border-radius: 12px;
}

.tip-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.tip-list li {
  font-size: 13px;
  color: #606266;
  line-height: 2;
}

.other-queues-section {
  margin-top: 24px;
}

@media (max-width: 768px) {
  .main-content {
    padding: 16px;
  }

  .header {
    padding: 0 16px;
  }

  .status-header {
    flex-direction: column;
    gap: 16px;
  }

  .progress-stats {
    flex-direction: column;
    gap: 24px;
    padding: 24px 0;
  }

  .stat-divider {
    display: none;
  }

  .action-section {
    flex-direction: column;
  }

  .action-section .el-button {
    width: 100%;
  }

  .progress-steps {
    flex-wrap: wrap;
    gap: 8px;
  }

  .step-line {
    display: none;
  }
}
</style>