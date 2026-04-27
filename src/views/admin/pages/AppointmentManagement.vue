<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, 
  Download,
  Edit,
  View,
  Document,
  Calendar,
  Clock,
  User,
  Phone
} from '@element-plus/icons-vue'
import { 
  appointments, 
  departments,
  doctors,
  appointmentStatusOptions,
  getAppointmentStatusText,
  getAppointmentStatusType,
  getDepartmentName,
  getDoctorById
} from '../../../utils/appointmentData'

const loading = ref(false)
const detailVisible = ref(false)
const statusDialogVisible = ref(false)
const selectedAppointment = ref(null)
const newStatus = ref('')

const searchForm = reactive({
  status: '',
  department: '',
  doctorId: null,
  startDate: '',
  endDate: '',
  keyword: ''
})

const tableRef = ref(null)
const tableData = ref([...appointments])

const statusOptions = [
  { label: '全部', value: '' },
  ...appointmentStatusOptions
]

const filteredDoctors = computed(() => {
  if (searchForm.department) {
    return doctors.filter(d => d.department === searchForm.department)
  }
  return doctors
})

const filteredTableData = computed(() => {
  let result = [...tableData.value]
  
  if (searchForm.status) {
    result = result.filter(a => a.status === searchForm.status)
  }
  
  if (searchForm.department) {
    result = result.filter(a => a.department === searchForm.department)
  }
  
  if (searchForm.doctorId) {
    result = result.filter(a => a.doctorId === searchForm.doctorId)
  }
  
  if (searchForm.startDate) {
    result = result.filter(a => a.appointmentDate >= searchForm.startDate)
  }
  if (searchForm.endDate) {
    result = result.filter(a => a.appointmentDate <= searchForm.endDate)
  }
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(a => 
      a.patientName.toLowerCase().includes(keyword) ||
      a.doctorName.toLowerCase().includes(keyword) ||
      a.orderNo.toLowerCase().includes(keyword) ||
      a.patientPhone.includes(keyword)
    )
  }
  
  return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
})

const stats = computed(() => {
  return {
    total: tableData.value.length,
    pending: tableData.value.filter(a => a.status === 'pending').length,
    confirmed: tableData.value.filter(a => a.status === 'confirmed').length,
    completed: tableData.value.filter(a => a.status === 'completed').length,
    cancelled: tableData.value.filter(a => a.status === 'cancelled').length,
    missed: tableData.value.filter(a => a.status === 'missed').length
  }
})

const getEditableStatusOptions = (currentStatus) => {
  const statusMap = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['completed', 'cancelled', 'missed'],
    completed: [],
    cancelled: [],
    missed: []
  }
  
  const available = statusMap[currentStatus] || []
  return appointmentStatusOptions.filter(opt => available.includes(opt.value))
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
  searchForm.department = ''
  searchForm.doctorId = null
  searchForm.startDate = ''
  searchForm.endDate = ''
  searchForm.keyword = ''
  handleSearch()
}

const handleViewDetail = (row) => {
  selectedAppointment.value = row
  detailVisible.value = true
}

const handleEditStatus = (row) => {
  const availableOptions = getEditableStatusOptions(row.status)
  if (availableOptions.length === 0) {
    ElMessage.warning('当前状态不可修改')
    return
  }
  selectedAppointment.value = row
  newStatus.value = ''
  statusDialogVisible.value = true
}

const handleSaveStatus = () => {
  if (!newStatus.value) {
    ElMessage.warning('请选择新状态')
    return
  }
  
  const index = tableData.value.findIndex(a => a.id === selectedAppointment.value.id)
  if (index !== -1) {
    tableData.value[index].status = newStatus.value
    tableData.value[index].updateTime = new Date().toLocaleString('zh-CN')
  }
  
  ElMessage.success('状态已更新')
  statusDialogVisible.value = false
}

const handleExport = () => {
  if (filteredTableData.value.length === 0) {
    ElMessage.warning('暂无数据可导出')
    return
  }
  
  ElMessageBox.confirm(
    `确定要导出 ${filteredTableData.value.length} 条挂号数据吗？`,
    '导出确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    loading.value = true
    
    setTimeout(() => {
      const headers = [
        '订单号', '患者姓名', '联系电话', '身份证号', '性别', '年龄',
        '就诊科室', '就诊医生', '就诊日期', '就诊时段', '症状描述',
        '挂号状态', '创建时间', '更新时间'
      ]
      
      const rows = filteredTableData.value.map(a => [
        a.orderNo,
        a.patientName,
        a.patientPhone,
        a.patientIdCard,
        a.patientGender,
        a.patientAge,
        getDepartmentName(a.department),
        a.doctorName,
        a.appointmentDate,
        a.timeSlot,
        a.symptoms || '',
        getAppointmentStatusText(a.status),
        a.createTime,
        a.updateTime
      ])
      
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n')
      
      const BOM = '\uFEFF'
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `挂号记录_${new Date().toISOString().slice(0, 10)}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      loading.value = false
      ElMessage.success('导出成功')
    }, 1000)
  }).catch(() => {})
}

onMounted(() => {
})
</script>

<template>
  <div class="appointment-management">
    <div class="page-header">
      <h1 class="page-title">挂号信息管理</h1>
      <p class="page-desc">管理所有用户的挂号预约信息</p>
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
      <div class="stat-card">
        <div class="stat-value" style="color: #909399">{{ stats.cancelled }}</div>
        <div class="stat-label">已取消</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color: #f56c6c">{{ stats.missed }}</div>
        <div class="stat-label">爽约</div>
      </div>
    </div>
    
    <el-card class="search-card">
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="状态">
          <el-select 
            v-model="searchForm.status" 
            placeholder="请选择状态" 
            clearable
            style="width: 130px"
          >
            <el-option 
              v-for="item in statusOptions" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="科室">
          <el-select 
            v-model="searchForm.department" 
            placeholder="请选择科室" 
            clearable
            style="width: 140px"
            @change="searchForm.doctorId = null"
          >
            <el-option 
              v-for="dept in departments" 
              :key="dept.value" 
              :label="dept.name" 
              :value="dept.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="医生">
          <el-select 
            v-model="searchForm.doctorId" 
            placeholder="请选择医生" 
            clearable
            :disabled="!searchForm.department"
            style="width: 140px"
          >
            <el-option 
              v-for="doctor in filteredDoctors" 
              :key="doctor.id" 
              :label="doctor.name" 
              :value="doctor.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 140px"
          />
          <span class="date-separator">至</span>
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 140px"
          />
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="姓名、医生、订单号、电话"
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
    
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">挂号列表</span>
          <div class="header-actions">
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出数据
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table
        ref="tableRef"
        :data="filteredTableData"
        v-loading="loading"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="orderNo" label="订单号" min-width="180" show-overflow-tooltip />
        <el-table-column label="患者信息" min-width="150">
          <template #default="scope">
            <div class="patient-info-cell">
              <div class="patient-name">
                <el-icon><User /></el-icon>
                {{ scope.row.patientName }}
              </div>
              <div class="patient-phone">
                <el-icon><Phone /></el-icon>
                {{ scope.row.patientPhone }}
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="patientGender" label="性别" width="80" align="center" />
        <el-table-column prop="patientAge" label="年龄" width="80" align="center" />
        <el-table-column label="就诊科室" width="100">
          <template #default="scope">
            <div class="dept-cell">
              <el-icon><Document /></el-icon>
              {{ getDepartmentName(scope.row.department) }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="doctorName" label="就诊医生" width="100" />
        <el-table-column label="就诊日期" width="120">
          <template #default="scope">
            <div class="date-cell">
              <el-icon><Calendar /></el-icon>
              {{ scope.row.appointmentDate }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="就诊时段" width="120">
          <template #default="scope">
            <div class="time-cell">
              <el-icon><Clock /></el-icon>
              {{ scope.row.timeSlot }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getAppointmentStatusType(scope.row.status)" size="small">
              {{ getAppointmentStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="170" />
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="scope">
            <el-button type="primary" link size="small" @click="handleViewDetail(scope.row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-button 
              type="primary" 
              link 
              size="small"
              :disabled="getEditableStatusOptions(scope.row.status).length === 0"
              @click="handleEditStatus(scope.row)"
            >
              <el-icon><Edit /></el-icon>
              修改状态
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-area">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredTableData.length"
          :page-size="10"
          :page-sizes="[10, 20, 50, 100]"
        />
      </div>
    </el-card>
    
    <el-dialog
      v-model="detailVisible"
      title="挂号详情"
      width="650px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedAppointment" class="detail-content">
        <div class="detail-section">
          <div class="section-title">订单信息</div>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="订单号">
              {{ selectedAppointment.orderNo }}
            </el-descriptions-item>
            <el-descriptions-item label="当前状态">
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
          <div class="section-title">患者信息</div>
          <el-descriptions :column="2" border size="small">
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
        
        <div class="detail-section">
          <div class="section-title">就诊信息</div>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="就诊科室">
              {{ getDepartmentName(selectedAppointment.department) }}
            </el-descriptions-item>
            <el-descriptions-item label="就诊医生">
              {{ selectedAppointment.doctorName }}
            </el-descriptions-item>
            <el-descriptions-item label="就诊日期">
              {{ selectedAppointment.appointmentDate }}
            </el-descriptions-item>
            <el-descriptions-item label="就诊时段">
              {{ selectedAppointment.timeSlot }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div v-if="selectedAppointment.symptoms" class="detail-section">
          <div class="section-title">症状描述</div>
          <el-card class="symptoms-card" shadow="never">
            {{ selectedAppointment.symptoms }}
          </el-card>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button 
            v-if="selectedAppointment && getEditableStatusOptions(selectedAppointment.status).length > 0"
            type="primary"
            @click="handleEditStatus(selectedAppointment); detailVisible = false"
          >
            修改状态
          </el-button>
          <el-button @click="detailVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="statusDialogVisible"
      title="修改挂号状态"
      width="450px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedAppointment" class="status-dialog-content">
        <div class="info-row">
          <span class="label">订单号：</span>
          <span class="value">{{ selectedAppointment.orderNo }}</span>
        </div>
        <div class="info-row">
          <span class="label">患者姓名：</span>
          <span class="value">{{ selectedAppointment.patientName }}</span>
        </div>
        <div class="info-row">
          <span class="label">当前状态：</span>
          <el-tag :type="getAppointmentStatusType(selectedAppointment.status)">
            {{ getAppointmentStatusText(selectedAppointment.status) }}
          </el-tag>
        </div>
        
        <el-divider />
        
        <el-form label-width="100px">
          <el-form-item label="选择新状态" required>
            <el-radio-group v-model="newStatus">
              <el-radio 
                v-for="option in getEditableStatusOptions(selectedAppointment.status)" 
                :key="option.value" 
                :label="option.value"
              >
                <el-tag :type="option.type">{{ option.label }}</el-tag>
              </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="statusDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveStatus">确认修改</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.appointment-management {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.page-header {
  margin-bottom: 8px;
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
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 16px;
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

.search-card,
.table-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.search-form {
  flex-wrap: wrap;
  gap: 12px;
}

.date-separator {
  padding: 0 8px;
  color: #909399;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.patient-info-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.patient-name,
.patient-phone {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #303133;
}

.patient-phone {
  font-size: 12px;
  color: #606266;
}

.dept-cell,
.date-cell,
.time-cell {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #303133;
}

.pagination-area {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section {
  margin-bottom: 0;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.symptoms-card {
  font-size: 14px;
  color: #606266;
  line-height: 1.8;
  padding: 16px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.status-dialog-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.info-row .label {
  color: #909399;
  width: 80px;
  flex-shrink: 0;
}

.info-row .value {
  color: #303133;
  font-weight: 500;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .search-form {
    flex-direction: column;
  }
  
  .search-form :deep(.el-form-item) {
    margin-right: 0;
    width: 100%;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .header-actions {
    width: 100%;
  }
  
  .header-actions .el-button {
    flex: 1;
  }
}
</style>
