<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, 
  ArrowLeft,
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Document,
  Delete,
  InfoFilled
} from '@element-plus/icons-vue'
import { 
  appointments, 
  departments,
  appointmentStatusOptions,
  getAppointmentStatusText,
  getAppointmentStatusType,
  getDepartmentName
} from '../../utils/appointmentData'

const router = useRouter()

const loading = ref(false)
const detailVisible = ref(false)
const selectedAppointment = ref(null)

const searchForm = reactive({
  status: '',
  startDate: '',
  endDate: '',
  keyword: ''
})

const activeTab = ref('all')

const statusOptions = [
  { label: '全部', value: '' },
  ...appointmentStatusOptions
]

const filteredAppointments = computed(() => {
  let result = [...appointments]
  
  if (activeTab.value !== 'all') {
    result = result.filter(a => a.status === activeTab.value)
  }
  
  if (searchForm.status) {
    result = result.filter(a => a.status === searchForm.status)
  }
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(a => 
      a.patientName.toLowerCase().includes(keyword) ||
      a.doctorName.toLowerCase().includes(keyword) ||
      a.orderNo.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.startDate) {
    result = result.filter(a => a.appointmentDate >= searchForm.startDate)
  }
  if (searchForm.endDate) {
    result = result.filter(a => a.appointmentDate <= searchForm.endDate)
  }
  
  return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
})

const stats = computed(() => {
  return {
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    confirmed: appointments.filter(a => a.status === 'confirmed').length,
    completed: appointments.filter(a => a.status === 'completed').length,
    cancelled: appointments.filter(a => a.status === 'cancelled').length,
    missed: appointments.filter(a => a.status === 'missed').length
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
  searchForm.status = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  searchForm.keyword = ''
  handleSearch()
}

const handleViewDetail = (row) => {
  selectedAppointment.value = row
  detailVisible.value = true
}

const handleCancelAppointment = (row) => {
  if (row.status !== 'pending' && row.status !== 'confirmed') {
    ElMessage.warning('当前状态不可取消')
    return
  }
  
  ElMessageBox.confirm(
    `确定要取消预约 "${row.orderNo}" 吗？取消后不可恢复。`,
    '取消确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = appointments.findIndex(a => a.id === row.id)
    if (index !== -1) {
      appointments[index].status = 'cancelled'
      appointments[index].updateTime = new Date().toLocaleString('zh-CN')
    }
    ElMessage.success('预约已取消')
  }).catch(() => {})
}

const handleGoAppointment = () => {
  router.push('/appointment')
}

const handleGoBack = () => {
  router.push('/dashboard')
}

const canCancel = (status) => {
  return status === 'pending' || status === 'confirmed'
}

const getStatusColor = (status) => {
  const colors = {
    pending: '#e6a23c',
    confirmed: '#409eff',
    completed: '#67c23a',
    cancelled: '#909399',
    missed: '#f56c6c'
  }
  return colors[status] || '#909399'
}

onMounted(() => {
})
</script>

<template>
  <div class="my-appointments-container">
    <div class="header">
      <div class="header-left">
        <el-button text @click="handleGoBack">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <h1 class="page-title">我的挂号记录</h1>
        <p class="page-desc">查看和管理您的所有挂号预约</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="handleGoAppointment">
          立即挂号
        </el-button>
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">{{ stats.total }}</div>
        <div class="stat-label">全部预约</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color: #e6a23c">{{ stats.pending }}</div>
        <div class="stat-label">待确认</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color: #409eff">{{ stats.confirmed }}</div>
        <div class="stat-label">已确认</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color: #67c23a">{{ stats.completed }}</div>
        <div class="stat-label">已完成</div>
      </div>
    </div>
    
    <el-card class="filter-card">
      <el-form :model="searchForm" inline class="filter-form">
        <el-form-item label="状态">
          <el-select 
            v-model="searchForm.status" 
            placeholder="请选择状态" 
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
        <el-form-item label="预约日期">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
          <span class="date-separator">至</span>
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索姓名、医生、订单号"
            :prefix-icon="Search"
            clearable
            style="width: 220px"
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
        <el-tab-pane :label="`待确认 (${stats.pending})`" name="pending" />
        <el-tab-pane :label="`已确认 (${stats.confirmed})`" name="confirmed" />
        <el-tab-pane :label="`已完成 (${stats.completed})`" name="completed" />
        <el-tab-pane :label="`已取消 (${stats.cancelled})`" name="cancelled" />
        <el-tab-pane :label="`爽约 (${stats.missed})`" name="missed" />
      </el-tabs>
    </el-card>
    
    <div class="appointments-list">
      <div 
        v-for="appointment in filteredAppointments" 
        :key="appointment.id"
        class="appointment-card"
      >
        <div class="card-header">
          <div class="order-info">
            <span class="order-no">{{ appointment.orderNo }}</span>
            <el-tag :type="getAppointmentStatusType(appointment.status)" size="small">
              {{ getAppointmentStatusText(appointment.status) }}
            </el-tag>
          </div>
          <div class="create-time">{{ appointment.createTime }}</div>
        </div>
        
        <div class="card-body">
          <div class="info-section">
            <div class="info-item">
              <el-icon color="#409eff"><User /></el-icon>
              <div class="info-content">
                <div class="label">患者</div>
                <div class="value">
                  {{ appointment.patientName }}
                  <span class="sub-info">{{ appointment.patientGender }} / {{ appointment.patientAge }}岁</span>
                </div>
              </div>
            </div>
            <div class="info-item">
              <el-icon color="#67c23a"><Calendar /></el-icon>
              <div class="info-content">
                <div class="label">就诊时间</div>
                <div class="value">
                  {{ appointment.appointmentDate }}
                  <span class="sub-info">{{ appointment.timeSlot }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="info-section">
            <div class="info-item">
              <el-icon color="#e6a23c"><Document /></el-icon>
              <div class="info-content">
                <div class="label">就诊医生</div>
                <div class="value">
                  {{ appointment.doctorName }}
                  <span class="sub-info">{{ getDepartmentName(appointment.department) }}</span>
                </div>
              </div>
            </div>
            <div class="info-item">
              <el-icon color="#f56c6c"><Phone /></el-icon>
              <div class="info-content">
                <div class="label">联系电话</div>
                <div class="value">{{ appointment.patientPhone }}</div>
              </div>
            </div>
          </div>
        </div>
        
        <div v-if="appointment.symptoms" class="symptoms-section">
          <div class="symptoms-label">症状描述：</div>
          <div class="symptoms-text">{{ appointment.symptoms }}</div>
        </div>
        
        <div class="card-footer">
          <div class="footer-left">
            <template v-if="appointment.status === 'pending'">
              <el-icon color="#e6a23c"><InfoFilled /></el-icon>
              <span class="tip">请等待医生确认</span>
            </template>
            <template v-else-if="appointment.status === 'confirmed'">
              <el-icon color="#67c23a"><InfoFilled /></el-icon>
              <span class="tip">请按时就诊</span>
            </template>
            <template v-else-if="appointment.status === 'completed'">
              <el-icon color="#67c23a"><InfoFilled /></el-icon>
              <span class="tip">已完成就诊</span>
            </template>
            <template v-else-if="appointment.status === 'cancelled'">
              <el-icon color="#909399"><InfoFilled /></el-icon>
              <span class="tip">预约已取消</span>
            </template>
            <template v-else-if="appointment.status === 'missed'">
              <el-icon color="#f56c6c"><InfoFilled /></el-icon>
              <span class="tip">未能按时就诊</span>
            </template>
          </div>
          <div class="footer-right">
            <el-button type="primary" link size="small" @click="handleViewDetail(appointment)">
              查看详情
            </el-button>
            <el-button 
              v-if="canCancel(appointment.status)"
              type="danger" 
              link 
              size="small"
              @click="handleCancelAppointment(appointment)"
            >
              <el-icon><Delete /></el-icon>
              取消预约
            </el-button>
          </div>
        </div>
      </div>
      
      <div v-if="filteredAppointments.length === 0" class="empty-list">
        <el-empty description="暂无挂号记录">
          <template #image>
            <div class="empty-icon">
              <el-icon :size="80" color="#c0c4cc">
                <Document />
              </el-icon>
            </div>
          </template>
          <el-button type="primary" @click="handleGoAppointment">立即挂号</el-button>
        </el-empty>
      </div>
    </div>
    
    <el-dialog
      v-model="detailVisible"
      title="预约详情"
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedAppointment" class="detail-content">
        <div class="detail-section">
          <div class="section-title">预约信息</div>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单号">
              {{ selectedAppointment.orderNo }}
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getAppointmentStatusType(selectedAppointment.status)">
                {{ getAppointmentStatusText(selectedAppointment.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ selectedAppointment.createTime }}
            </el-descriptions-item>
            <el-descriptions-item label="更新时间">
              {{ selectedAppointment.updateTime }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="detail-section">
          <div class="section-title">就诊信息</div>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="就诊医生">
              {{ selectedAppointment.doctorName }}
            </el-descriptions-item>
            <el-descriptions-item label="所属科室">
              {{ getDepartmentName(selectedAppointment.department) }}
            </el-descriptions-item>
            <el-descriptions-item label="就诊日期">
              {{ selectedAppointment.appointmentDate }}
            </el-descriptions-item>
            <el-descriptions-item label="就诊时段">
              {{ selectedAppointment.timeSlot }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="detail-section">
          <div class="section-title">患者信息</div>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="患者姓名">
              {{ selectedAppointment.patientName }}
            </el-descriptions-item>
            <el-descriptions-item label="联系电话">
              {{ selectedAppointment.patientPhone }}
            </el-descriptions-item>
            <el-descriptions-item label="身份证号">
              {{ selectedAppointment.patientIdCard }}
            </el-descriptions-item>
            <el-descriptions-item label="性别/年龄">
              {{ selectedAppointment.patientGender }} / {{ selectedAppointment.patientAge }}岁
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div v-if="selectedAppointment.symptoms" class="detail-section">
          <div class="section-title">症状描述</div>
          <el-card class="symptoms-card">
            {{ selectedAppointment.symptoms }}
          </el-card>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button 
            v-if="selectedAppointment && canCancel(selectedAppointment.status)"
            type="danger"
            @click="handleCancelAppointment(selectedAppointment); detailVisible = false"
          >
            取消预约
          </el-button>
          <el-button @click="detailVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.my-appointments-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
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
  text-align: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 8px;
}

.filter-card,
.tabs-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.date-separator {
  padding: 0 8px;
  color: #909399;
}

.appointments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.appointment-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.order-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.order-no {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.create-time {
  font-size: 13px;
  color: #909399;
}

.card-body {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 16px 0;
}

.info-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.info-item .el-icon {
  flex-shrink: 0;
  margin-top: 2px;
}

.info-content {
  flex: 1;
  min-width: 0;
}

.info-content .label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 4px;
}

.info-content .value {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}

.info-content .sub-info {
  font-size: 13px;
  color: #606266;
  margin-left: 8px;
}

.symptoms-section {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 16px;
}

.symptoms-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.symptoms-text {
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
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

.footer-right {
  display: flex;
  gap: 8px;
}

.empty-list {
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  margin-bottom: 20px;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section .section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.symptoms-card {
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .my-appointments-container {
    padding: 16px;
  }
  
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
  
  .filter-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-form :deep(.el-form-item) {
    margin-right: 0;
  }
  
  .card-body {
    grid-template-columns: 1fr;
  }
  
  .card-footer {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .footer-right {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
