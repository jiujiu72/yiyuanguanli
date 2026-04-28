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
  Filter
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

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return dateStr
}

onMounted(() => {
  // 数据已通过 computed 自动加载
})
</script>

<template>
  <div class="my-queues-container">
    <div class="header">
      <div class="header-left">
        <el-icon class="back-icon" @click="handleBack">
          <ArrowLeft />
        </el-icon>
        <span class="page-title">我的排队记录</span>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="goToAppointment">
          <el-icon><DocumentChecked /></el-icon>
          预约检查
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <el-card class="filter-card">
        <div class="filter-section">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索排队号、检查项目..."
            prefix-icon="Search"
            clearable
            class="search-input"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-select
            v-model="statusFilter"
            placeholder="状态筛选"
            clearable
            class="status-select"
          >
            <el-option
              v-for="option in queueStatusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </div>
      </el-card>

      <div v-if="activeRecords.length > 0" class="active-section">
        <div class="section-header">
          <div class="section-title">
            <el-tag type="warning" effect="light">正在等待</el-tag>
            <span class="title-text">当前进行中的检查</span>
          </div>
          <span class="record-count">{{ activeRecords.length }} 条记录</span>
        </div>
        
        <div class="record-list">
          <div
            v-for="record in activeRecords"
            :key="record.id"
            class="record-card active-card"
            @click="viewDetail(record)"
          >
            <div class="record-header">
              <div class="queue-info">
                <span class="queue-no">{{ record.queueNo }}</span>
                <el-tag :type="getQueueStatusType(record.status)" size="small" effect="dark">
                  {{ getQueueStatusText(record.status) }}
                </el-tag>
              </div>
              <div class="wait-info">
                <span class="wait-count">前方 {{ record.waitingCount }} 人</span>
                <span class="wait-time">预计等待约 {{ record.estimatedWaitTime }} 分钟</span>
              </div>
            </div>
            
            <el-divider class="record-divider" />
            
            <div class="record-body">
              <div class="info-item">
                <el-icon class="info-icon" color="#409eff"><DocumentChecked /></el-icon>
                <div class="info-content">
                  <div class="info-label">检查项目</div>
                  <div class="info-value">{{ record.examinationName }}</div>
                </div>
              </div>
              <div class="info-item">
                <el-icon class="info-icon" color="#67c23a"><Location /></el-icon>
                <div class="info-content">
                  <div class="info-label">检查室</div>
                  <div class="info-value">{{ record.roomNo }}</div>
                </div>
              </div>
              <div class="info-item">
                <el-icon class="info-icon" color="#e6a23c"><Clock /></el-icon>
                <div class="info-content">
                  <div class="info-label">预约时间</div>
                  <div class="info-value">{{ formatDate(record.appointmentDate) }} {{ record.appointmentTime }}</div>
                </div>
              </div>
            </div>
            
            <div class="record-actions">
              <el-button type="primary" size="small" @click.stop="viewDetail(record)">
                查看详情
              </el-button>
              <el-button 
                v-if="record.status === 'waiting'"
                type="danger" 
                size="small" 
                @click.stop="cancelQueue(record)"
              >
                取消排队
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="historyRecords.length > 0" class="history-section">
        <div class="section-header">
          <div class="section-title">
            <el-tag type="info" effect="light">历史记录</el-tag>
            <span class="title-text">历史排队记录</span>
          </div>
          <span class="record-count">{{ historyRecords.length }} 条记录</span>
        </div>
        
        <el-table :data="historyRecords" style="width: 100%" class="history-table">
          <el-table-column prop="queueNo" label="排队号" width="140">
            <template #default="scope">
              <span class="table-queue-no">{{ scope.row.queueNo }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="examinationName" label="检查项目" min-width="120" />
          <el-table-column prop="roomNo" label="检查室" width="120" />
          <el-table-column label="预约时间" min-width="180">
            <template #default="scope">
              <div class="time-cell">
                <div>{{ formatDate(scope.row.appointmentDate) }}</div>
                <div class="time-slot">{{ scope.row.appointmentTime }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getQueueStatusType(scope.row.status)" size="small">
                {{ getQueueStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="scope">
              <el-button type="primary" link @click="viewDetail(scope.row)">
                查看详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div v-if="filteredRecords.length === 0" class="empty-section">
        <el-empty description="暂无排队记录">
          <el-button type="primary" @click="goToAppointment">
            <el-icon><DocumentChecked /></el-icon>
            立即预约
          </el-button>
        </el-empty>
      </div>
    </div>
  </div>
</template>

<style scoped>
.my-queues-container {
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
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.filter-card {
  margin-bottom: 24px;
}

.filter-section {
  display: flex;
  gap: 16px;
}

.search-input {
  flex: 1;
  max-width: 400px;
}

.status-select {
  width: 150px;
}

.active-section,
.history-section {
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-text {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.record-count {
  font-size: 13px;
  color: #909399;
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.record-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid #ebeef5;
}

.record-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.active-card {
  border-left: 4px solid #e6a23c;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.queue-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.queue-no {
  font-size: 20px;
  font-weight: 700;
  color: #409eff;
}

.wait-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.wait-count,
.wait-time {
  font-size: 14px;
  color: #606266;
}

.wait-count {
  font-weight: 600;
  color: #e6a23c;
}

.record-divider {
  margin: 16px 0;
}

.record-body {
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 180px;
}

.info-icon {
  font-size: 18px;
  margin-top: 2px;
}

.info-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  color: #909399;
}

.info-value {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.record-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.history-table {
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
}

.table-queue-no {
  font-weight: 600;
  color: #409eff;
}

.time-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.time-slot {
  font-size: 12px;
  color: #909399;
}

.empty-section {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

@media (max-width: 768px) {
  .main-content {
    padding: 16px;
  }

  .header {
    padding: 0 16px;
  }

  .filter-section {
    flex-direction: column;
  }

  .search-input,
  .status-select {
    max-width: 100%;
    width: 100%;
  }

  .record-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .wait-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .record-body {
    flex-direction: column;
    gap: 16px;
  }

  .info-item {
    min-width: auto;
  }

  .record-actions {
    flex-direction: column;
  }

  .record-actions .el-button {
    width: 100%;
  }
}
</style>