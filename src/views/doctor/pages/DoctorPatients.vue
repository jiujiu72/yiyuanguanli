<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, 
  User, 
  Phone, 
  Calendar,
  Document,
  View,
  Refresh,
  ArrowRight,
  InfoFilled,
  Clock
} from '@element-plus/icons-vue'
import { 
  appointments, 
  doctors,
  getAppointmentStatusText,
  getAppointmentStatusType,
  getDoctorById
} from '../../../utils/appointmentData'
import { getUserInfo } from '../../../utils/auth'

const loading = ref(false)
const detailVisible = ref(false)
const selectedPatient = ref(null)
const currentDoctorId = ref(null)

const searchForm = reactive({
  keyword: '',
  status: ''
})

const statusOptions = [
  { label: '全部', value: '' },
  { label: '待就诊', value: 'pending' },
  { label: '已确认', value: 'confirmed' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const currentDoctor = computed(() => {
  if (!currentDoctorId.value) return null
  return getDoctorById(currentDoctorId.value)
})

const doctorAppointments = computed(() => {
  return currentDoctorId.value 
    ? appointments.filter(a => a.doctorId === currentDoctorId.value)
    : []
})

const patientList = computed(() => {
  let result = doctorAppointments.value
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(a => 
      a.patientName.toLowerCase().includes(keyword) ||
      a.patientPhone.includes(keyword) ||
      a.orderNo.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.status) {
    result = result.filter(a => a.status === searchForm.status)
  }
  
  return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
})

const stats = computed(() => {
  const appointments = doctorAppointments.value
  const uniquePatients = new Set(appointments.map(a => a.patientName)).size
  
  return {
    total: uniquePatients,
    today: appointments.filter(a => {
      const today = new Date().toISOString().slice(0, 10)
      return a.appointmentDate === today && a.status === 'completed'
    }).length,
    pending: appointments.filter(a => a.status === 'pending' || a.status === 'confirmed').length,
    completed: appointments.filter(a => a.status === 'completed').length
  }
})

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 300)
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  handleSearch()
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

const handleViewDetail = (patient) => {
  selectedPatient.value = patient
  detailVisible.value = true
}

const getPatientHistory = (patientName) => {
  return doctorAppointments.value
    .filter(a => a.patientName === patientName)
    .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
}

const getLastVisitDate = (patientName) => {
  const history = getPatientHistory(patientName)
    .filter(a => a.status === 'completed')
  
  if (history.length === 0) return '暂无'
  return history[0].appointmentDate
}

const getVisitCount = (patientName) => {
  return getPatientHistory(patientName)
    .filter(a => a.status === 'completed').length
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="doctor-patients-container">
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">患者管理</h1>
        <p class="page-desc">管理您的就诊患者信息</p>
      </div>
      <div class="header-right">
        <el-button type="primary" :loading="loading" @click="handleRefresh">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);">
          <el-icon :size="24" color="#ffffff"><User /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">累计患者</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%);">
          <el-icon :size="24" color="#ffffff"><Clock /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.today }}</div>
          <div class="stat-label">今日接诊</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
          <el-icon :size="24" color="#ffffff"><Calendar /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.pending }}</div>
          <div class="stat-label">待就诊</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);">
          <el-icon :size="24" color="#ffffff"><Document /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.completed }}</div>
          <div class="stat-label">已完成</div>
        </div>
      </div>
    </div>
    
    <el-card class="filter-card">
      <el-form :model="searchForm" inline class="filter-form">
        <el-form-item label="搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索患者姓名、手机号、订单号"
            :prefix-icon="Search"
            clearable
            style="width: 280px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        
        <el-form-item label="状态">
          <el-select 
            v-model="searchForm.status" 
            placeholder="选择状态" 
            clearable
            style="width: 140px"
          >
            <el-option 
              v-for="item in statusOptions" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
            />
          </el-select>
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
    
    <el-card class="patient-list-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">患者列表</span>
          <span class="patient-count">共 {{ patientList.length }} 条记录</span>
        </div>
      </template>
      
      <div v-if="patientList.length > 0" class="patient-grid">
        <div 
          v-for="patient in patientList" 
          :key="patient.id"
          class="patient-card"
          @click="handleViewDetail(patient)"
        >
          <div class="patient-header">
            <el-avatar :size="56" class="patient-avatar">
              <el-icon :size="28"><User /></el-icon>
            </el-avatar>
            <div class="patient-basic">
              <div class="patient-name">
                {{ patient.patientName }}
                <el-tag 
                  :type="getAppointmentStatusType(patient.status)" 
                  size="small" 
                  effect="light"
                  class="status-tag"
                >
                  {{ getAppointmentStatusText(patient.status) }}
                </el-tag>
              </div>
              <div class="patient-meta">
                <span>{{ patient.patientGender }} / {{ patient.patientAge }}岁</span>
              </div>
            </div>
          </div>
          
          <div class="patient-info-section">
            <div class="info-item">
              <el-icon :size="14" color="#64748b"><Phone /></el-icon>
              <span>{{ patient.patientPhone }}</span>
            </div>
            <div class="info-item">
              <el-icon :size="14" color="#64748b"><Calendar /></el-icon>
              <span>预约：{{ patient.appointmentDate }} {{ patient.timeSlot }}</span>
            </div>
          </div>
          
          <div v-if="patient.symptoms" class="symptoms-preview">
            <div class="symptoms-label">
              <el-icon :size="12" color="#64748b"><InfoFilled /></el-icon>
              <span>主诉</span>
            </div>
            <div class="symptoms-text">{{ patient.symptoms }}</div>
          </div>
          
          <div class="patient-footer">
            <div class="visit-info">
              <span class="visit-count">就诊 {{ getVisitCount(patient.patientName) }} 次</span>
              <span class="last-visit">上次：{{ getLastVisitDate(patient.patientName) }}</span>
            </div>
            <el-button type="primary" link class="view-btn">
              <el-icon><View /></el-icon>
              查看详情
            </el-button>
          </div>
        </div>
      </div>
      
      <div v-else class="empty-list">
        <el-empty description="暂无患者数据" />
      </div>
    </el-card>
    
    <el-dialog
      v-model="detailVisible"
      title="患者详情"
      width="700px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedPatient" class="detail-content">
        <div class="patient-info-section">
          <el-avatar :size="80" class="detail-avatar">
            <el-icon :size="40"><User /></el-icon>
          </el-avatar>
          <div class="detail-basic">
            <div class="detail-name">
              {{ selectedPatient.patientName }}
              <el-tag 
                :type="getAppointmentStatusType(selectedPatient.status)" 
                size="large" 
                effect="light"
              >
                {{ getAppointmentStatusText(selectedPatient.status) }}
              </el-tag>
            </div>
            <div class="detail-meta">
              <span>{{ selectedPatient.patientGender }} / {{ selectedPatient.patientAge }}岁</span>
              <span class="divider">|</span>
              <span>{{ selectedPatient.patientPhone }}</span>
            </div>
            <div class="detail-appointment">
              <el-icon :size="14" color="#64748b"><Calendar /></el-icon>
              <span>预约时间：{{ selectedPatient.appointmentDate }} {{ selectedPatient.timeSlot }}</span>
            </div>
          </div>
        </div>
        
        <el-divider />
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon :size="16" color="#3b82f6"><Document /></el-icon>
            <span>本次就诊信息</span>
          </div>
          
          <el-descriptions :column="2" border class="info-descriptions">
            <el-descriptions-item label="订单号">
              {{ selectedPatient.orderNo }}
            </el-descriptions-item>
            <el-descriptions-item label="就诊科室">
              {{ selectedPatient.department }}
            </el-descriptions-item>
            <el-descriptions-item label="预约日期">
              {{ selectedPatient.appointmentDate }}
            </el-descriptions-item>
            <el-descriptions-item label="预约时段">
              {{ selectedPatient.timeSlot }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ selectedPatient.createTime }}
            </el-descriptions-item>
            <el-descriptions-item label="更新时间">
              {{ selectedPatient.updateTime || '-' }}
            </el-descriptions-item>
          </el-descriptions>
          
          <div v-if="selectedPatient.symptoms" class="symptoms-section">
            <div class="symptoms-title">症状描述</div>
            <div class="symptoms-content">{{ selectedPatient.symptoms }}</div>
          </div>
        </div>
        
        <el-divider />
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon :size="16" color="#10b981"><Clock /></el-icon>
            <span>历史就诊记录</span>
            <el-tag type="info" size="small" effect="light">
              共 {{ getVisitCount(selectedPatient.patientName) }} 次就诊
            </el-tag>
          </div>
          
          <div v-if="getPatientHistory(selectedPatient.patientName).length > 0" class="history-list">
            <div 
              v-for="(record, index) in getPatientHistory(selectedPatient.patientName).slice(0, 5)" 
              :key="record.id"
              class="history-item"
              :class="{ 'is-current': record.id === selectedPatient.id }"
            >
              <div class="history-number">
                <span :class="{ 'current-number': record.id === selectedPatient.id }">
                  {{ getPatientHistory(selectedPatient.patientName).length - index }}
                </span>
              </div>
              <div class="history-content">
                <div class="history-date">
                  {{ record.appointmentDate }} {{ record.timeSlot }}
                  <el-tag 
                    v-if="record.id === selectedPatient.id" 
                    type="primary" 
                    size="small" 
                    effect="light"
                  >
                    本次
                  </el-tag>
                </div>
                <div class="history-status">
                  <el-tag :type="getAppointmentStatusType(record.status)" size="small">
                    {{ getAppointmentStatusText(record.status) }}
                  </el-tag>
                </div>
              </div>
              <el-icon :size="16" color="#cbd5e1"><ArrowRight /></el-icon>
            </div>
          </div>
          
          <div v-else class="empty-history">
            <el-empty description="暂无历史就诊记录" :image-size="60" />
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.doctor-patients-container {
  min-height: 100%;
}

.page-header {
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
  color: #1e293b;
  margin: 0 0 6px 0;
}

.page-desc {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid #f1f5f9;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #64748b;
  margin-top: 4px;
}

.filter-card {
  border-radius: 16px;
  border: 1px solid #f1f5f9;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  margin-bottom: 24px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
}

.patient-list-card {
  border-radius: 16px;
  border: 1px solid #f1f5f9;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.patient-count {
  font-size: 13px;
  color: #64748b;
}

.patient-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.patient-card {
  background: #ffffff;
  border-radius: 14px;
  padding: 20px;
  border: 1px solid #f1f5f9;
  cursor: pointer;
  transition: all 0.3s ease;
}

.patient-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  border-color: #e2e8f0;
  transform: translateY(-2px);
}

.patient-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.patient-avatar {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  flex-shrink: 0;
}

.patient-basic {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.patient-name {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.status-tag {
  font-size: 12px;
}

.patient-meta {
  font-size: 13px;
  color: #64748b;
}

.patient-info-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 10px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #475569;
}

.symptoms-preview {
  margin-bottom: 16px;
  padding: 12px;
  background: #fef3c7;
  border-radius: 10px;
  border: 1px solid #fde68a;
}

.symptoms-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #92400e;
  margin-bottom: 6px;
}

.symptoms-text {
  font-size: 13px;
  color: #78350f;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.patient-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
}

.visit-info {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #64748b;
}

.visit-count {
  color: #3b82f6;
  font-weight: 500;
}

.view-btn {
  font-size: 13px;
  padding: 6px 12px;
}

.empty-list {
  padding: 60px 20px;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.patient-info-section {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 8px 0;
}

.detail-avatar {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  flex-shrink: 0;
}

.detail-basic {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-name {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
}

.detail-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 14px;
  color: #64748b;
}

.detail-meta .divider {
  color: #cbd5e1;
}

.detail-appointment {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #475569;
}

.detail-section {
  padding: 8px 0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 16px;
}

.section-title .el-tag {
  margin-left: auto;
}

.info-descriptions {
  margin-bottom: 16px;
}

.symptoms-section {
  padding: 16px;
  background: #f8fafc;
  border-radius: 10px;
}

.symptoms-title {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 8px;
}

.symptoms-content {
  font-size: 14px;
  color: #1e293b;
  line-height: 1.6;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  background: #f8fafc;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.history-item:hover {
  background: #f1f5f9;
}

.history-item.is-current {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%);
  border: 1px solid rgba(59, 130, 246, 0.2);
}

.history-number {
  width: 40px;
  height: 40px;
  background: #e2e8f0;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.history-number span {
  font-size: 16px;
  font-weight: 700;
  color: #475569;
}

.history-number .current-number {
  color: #3b82f6;
}

.history-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.history-date {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #1e293b;
}

.history-status {
  font-size: 12px;
}

.empty-history {
  padding: 30px 20px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .patient-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  
  .stat-card {
    padding: 16px;
  }
  
  .filter-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-form :deep(.el-form-item) {
    margin-right: 0;
  }
  
  .patient-header {
    flex-wrap: wrap;
  }
  
  .patient-info-section {
    flex-direction: column;
  }
  
  .patient-footer {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .patient-info-section {
    flex-direction: column;
  }
}
</style>
