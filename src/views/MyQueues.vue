<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Clock, 
  Location, 
  DocumentChecked,
  ArrowLeft,
  Search,
  Filter,
  ArrowRight,
  Close
} from '@element-plus/icons-vue'
import { getUserInfo } from '../utils/auth'
import {
  queueRecords,
  getQueueRecordsByPatientId,
  getQueueStatusText,
  getQueueStatusType,
  queueStatusOptions
} from '../utils/queueData'

const router = useRouter()

const currentUser = computed(() => {
  return getUserInfo() || { username: '用户', id: 1 }
})

const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')

const allRecords = computed(() => {
  return getQueueRecordsByPatientId(currentUser.value.id || 1)
})

const filteredRecords = computed(() => {
  let list = [...allRecords.value]
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item => 
      item.queueNo.toLowerCase().includes(keyword) ||
      item.examinationName.toLowerCase().includes(keyword) ||
      item.roomNo.toLowerCase().includes(keyword)
    )
  }
  
  if (statusFilter.value) {
    list = list.filter(item => item.status === statusFilter.value)
  }
  
  return list
})

const activeRecords = computed(() => {
  return filteredRecords.value.filter(item => ['waiting', 'in_progress'].includes(item.status))
})

const historyRecords = computed(() => {
  return filteredRecords.value.filter(item => !['waiting', 'in_progress'].includes(item.status))
})

const handleBack = () => {
  router.push('/dashboard')
}

const viewDetail = (record) => {
  router.push({
    path: '/queue-status',
    query: { id: record.id }
  })
}

const cancelQueue = async (record) => {
  if (record.status !== 'waiting') {
    ElMessage.warning('该排队状态不可取消')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要取消排队号 ${record.queueNo} 吗？`,
      '确认取消',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    record.status = 'cancelled'
    ElMessage.success('已取消排队')
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const goToAppointment = () => {
  router.push('/examination-appointment')
}

const getStatusConfig = (status) => {
  const configs = {
    waiting: { color: '#f59e0b', bgColor: '#fffbeb', text: '等候中' },
    in_progress: { color: '#3b82f6', bgColor: '#eff6ff', text: '检查中' },
    completed: { color: '#10b981', bgColor: '#ecfdf5', text: '已完成' },
    cancelled: { color: '#94a3b8', bgColor: '#f1f5f9', text: '已取消' },
    missed: { color: '#ef4444', bgColor: '#fef2f2', text: '已过号' }
  }
  return configs[status] || { color: '#94a3b8', bgColor: '#f1f5f9', text: '未知' }
}

onMounted(() => {
  // 数据已通过 computed 自动加载
})
</script>

<template>
  <div class="queues-container">
    <header class="queues-header">
      <div class="header-left">
        <button class="back-btn" @click="handleBack">
          <el-icon :size="20">
            <ArrowLeft />
          </el-icon>
        </button>
        <div class="header-title">
          <h1 class="page-title">我的排队记录</h1>
          <p class="page-subtitle">查看您的所有检查预约记录</p>
        </div>
      </div>
      <button class="appointment-btn" @click="goToAppointment">
        <span>预约检查</span>
        <el-icon><ArrowRight /></el-icon>
      </button>
    </header>

    <main class="queues-main">
      <div class="filter-card">
        <div class="search-wrapper">
          <el-icon class="search-icon"><Search /></el-icon>
          <input
            v-model="searchKeyword"
            placeholder="搜索排队号、检查项目..."
            class="search-input-field"
          />
        </div>
        <el-select
          v-model="statusFilter"
          placeholder="状态筛选"
          clearable
          class="filter-select"
        >
          <el-option
            v-for="option in queueStatusOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </div>

      <div v-if="activeRecords.length > 0" class="active-section">
        <div class="section-header">
          <div class="section-left">
            <span class="section-dot" style="background: #f59e0b;"></span>
            <span class="section-title">当前进行中</span>
            <span class="section-badge" style="background: #fffbeb; color: #f59e0b;">
              {{ activeRecords.length }} 条
            </span>
          </div>
        </div>
        
        <div class="active-list">
          <div
            v-for="record in activeRecords"
            :key="record.id"
            class="active-card"
            :style="{ borderLeft: `4px solid ${getStatusConfig(record.status).color}` }"
          >
            <div class="card-header">
              <div class="card-left">
                <span class="queue-number">{{ record.queueNo }}</span>
                <span 
                  class="status-badge" 
                  :style="{ 
                    backgroundColor: getStatusConfig(record.status).bgColor,
                    color: getStatusConfig(record.status).color
                  }"
                >
                  {{ getStatusConfig(record.status).text }}
                </span>
              </div>
              <div class="card-right">
                <span class="wait-info">
                  <span class="wait-label">前方</span>
                  <span class="wait-value">{{ record.waitingCount }}</span>
                  <span class="wait-label">人</span>
                </span>
                <span class="wait-time">预计等待约 {{ record.estimatedWaitTime }} 分钟</span>
              </div>
            </div>

            <div class="card-divider"></div>

            <div class="card-content">
              <div class="content-item">
                <div class="content-icon" style="background: #eff6ff;">
                  <el-icon :size="16" color="#3b82f6"><DocumentChecked /></el-icon>
                </div>
                <div class="content-info">
                  <span class="content-label">检查项目</span>
                  <span class="content-value">{{ record.examinationName }}</span>
                </div>
              </div>
              <div class="content-item">
                <div class="content-icon" style="background: #ecfdf5;">
                  <el-icon :size="16" color="#10b981"><Location /></el-icon>
                </div>
                <div class="content-info">
                  <span class="content-label">检查室</span>
                  <span class="content-value">{{ record.roomNo }}</span>
                </div>
              </div>
              <div class="content-item">
                <div class="content-icon" style="background: #fffbeb;">
                  <el-icon :size="16" color="#f59e0b"><Clock /></el-icon>
                </div>
                <div class="content-info">
                  <span class="content-label">预约时间</span>
                  <span class="content-value">{{ record.appointmentDate }} {{ record.appointmentTime }}</span>
                </div>
              </div>
            </div>

            <div class="card-actions">
              <button class="action-btn primary" @click="viewDetail(record)">
                查看详情
              </button>
              <button 
                v-if="record.status === 'waiting'"
                class="action-btn danger" 
                @click="cancelQueue(record)"
              >
                <el-icon><Close /></el-icon>
                取消排队
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="historyRecords.length > 0" class="history-section">
        <div class="section-header">
          <div class="section-left">
            <span class="section-dot" style="background: #64748b;"></span>
            <span class="section-title">历史记录</span>
            <span class="section-badge" style="background: #f1f5f9; color: #64748b;">
              {{ historyRecords.length }} 条
            </span>
          </div>
        </div>
        
        <div class="history-list">
          <div
            v-for="record in historyRecords"
            :key="record.id"
            class="history-card"
            @click="viewDetail(record)"
          >
            <div class="history-left">
              <span class="history-queue-no">{{ record.queueNo }}</span>
              <div class="history-info">
                <span class="history-name">{{ record.examinationName }}</span>
                <span class="history-time">{{ record.appointmentDate }} {{ record.appointmentTime }}</span>
              </div>
            </div>
            <div class="history-right">
              <span 
                class="status-badge small" 
                :style="{ 
                  backgroundColor: getStatusConfig(record.status).bgColor,
                  color: getStatusConfig(record.status).color
                }"
              >
                {{ getStatusConfig(record.status).text }}
              </span>
              <el-icon :size="16" color="#cbd5e1"><ArrowRight /></el-icon>
            </div>
          </div>
        </div>
      </div>

      <div v-if="filteredRecords.length === 0" class="empty-state">
        <div class="empty-icon">
          <el-icon :size="48" color="#cbd5e1">
            <DocumentChecked />
          </el-icon>
        </div>
        <h3 class="empty-title">暂无排队记录</h3>
        <p class="empty-desc">您可以预约检查项目，开始便捷的线上排队服务</p>
        <button class="empty-btn" @click="goToAppointment">
          <span>立即预约</span>
          <el-icon><ArrowRight /></el-icon>
        </button>
      </div>
    </main>
  </div>
</template>

<style scoped>
.queues-container {
  width: 100vw;
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
}

/* ===== Header ===== */
.queues-header {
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

.appointment-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.appointment-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(59, 130, 246, 0.3);
}

/* ===== Main ===== */
.queues-main {
  flex: 1;
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

/* ===== Filter ===== */
.filter-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 16px;
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.search-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  background: #f8fafc;
  border-radius: 10px;
  padding: 0 14px;
  transition: all 0.2s ease;
}

.search-wrapper:focus-within {
  background: #eff6ff;
}

.search-icon {
  color: #94a3b8;
}

.search-input-field {
  flex: 1;
  padding: 12px 12px;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #1e293b;
  outline: none;
}

.search-input-field::placeholder {
  color: #94a3b8;
}

.filter-select {
  width: 140px;
}

:deep(.filter-select .el-input__wrapper) {
  padding: 8px 16px;
  border-radius: 10px;
  box-shadow: 0 0 0 1px #f1f5f9 inset;
  background: #f8fafc;
}

:deep(.filter-select:hover .el-input__wrapper) {
  box-shadow: 0 0 0 1px #e2e8f0 inset;
}

/* ===== Sections ===== */
.active-section,
.history-section {
  margin-bottom: 24px;
}

.section-header {
  margin-bottom: 16px;
}

.section-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.section-badge {
  padding: 2px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

/* ===== Active Cards ===== */
.active-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.active-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.queue-number {
  font-size: 22px;
  font-weight: 700;
  color: #1e293b;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.status-badge.small {
  padding: 2px 10px;
  font-size: 12px;
}

.card-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.wait-info {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.wait-label {
  font-size: 12px;
  color: #94a3b8;
}

.wait-value {
  font-size: 18px;
  font-weight: 700;
  color: #f59e0b;
}

.wait-time {
  font-size: 13px;
  color: #64748b;
}

.card-divider {
  height: 1px;
  background: #f1f5f9;
  margin: 16px 0;
}

.card-content {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.content-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.content-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.content-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.content-label {
  font-size: 12px;
  color: #94a3b8;
}

.content-value {
  font-size: 14px;
  font-weight: 500;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f1f5f9;
}

.action-btn {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.action-btn.primary {
  background: #eff6ff;
  color: #3b82f6;
}

.action-btn.primary:hover {
  background: #dbeafe;
}

.action-btn.danger {
  background: #fef2f2;
  color: #ef4444;
}

.action-btn.danger:hover {
  background: #fecaca;
}

/* ===== History Cards ===== */
.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.history-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
}

.history-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.history-queue-no {
  font-size: 16px;
  font-weight: 600;
  color: #3b82f6;
  min-width: 80px;
}

.history-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.history-name {
  font-size: 14px;
  font-weight: 500;
  color: #1e293b;
}

.history-time {
  font-size: 12px;
  color: #94a3b8;
}

.history-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* ===== Empty State ===== */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

.empty-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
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

/* ===== Responsive ===== */
@media (max-width: 768px) {
  .queues-header {
    padding: 16px 20px;
    height: auto;
    flex-direction: column;
    gap: 16px;
  }

  .header-left {
    width: 100%;
  }

  .appointment-btn {
    width: 100%;
    justify-content: center;
  }

  .queues-main {
    padding: 16px;
  }

  .filter-card {
    flex-direction: column;
  }

  .filter-select {
    width: 100%;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .card-right {
    align-items: flex-start;
  }

  .card-content {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .card-actions {
    flex-direction: column;
  }

  .action-btn {
    width: 100%;
    justify-content: center;
  }

  .history-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .history-right {
    width: 100%;
    justify-content: space-between;
  }

  .history-left {
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .history-queue-no {
    min-width: auto;
  }
}
</style>