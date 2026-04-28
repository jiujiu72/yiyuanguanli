<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Plus, 
  Search, 
  Filter,
  Document,
  Edit,
  Delete,
  View,
  Printer
} from '@element-plus/icons-vue'
import { getUserInfo } from '../../utils/auth'
import {
  prescriptions,
  getPrescriptionsByDoctorId,
  getPrescriptionStatusText,
  getPrescriptionStatusType,
  prescriptionStatusOptions,
  generatePrescriptionId,
  generatePrescriptionNo,
  getMedicineById
} from '../../utils/prescriptionData'

const router = useRouter()

const currentUser = computed(() => {
  return getUserInfo() || { username: '医生', id: 1 }
})

const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

const allPrescriptions = computed(() => {
  return getPrescriptionsByDoctorId(currentUser.value.id || 1)
})

const filteredPrescriptions = computed(() => {
  let list = [...allPrescriptions.value]
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item => 
      item.prescriptionNo.toLowerCase().includes(keyword) ||
      item.patientName.toLowerCase().includes(keyword) ||
      item.diagnosis.toLowerCase().includes(keyword)
    )
  }
  
  if (statusFilter.value) {
    list = list.filter(item => item.status === statusFilter.value)
  }
  
  return list
})

const paginatedPrescriptions = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredPrescriptions.value.slice(start, end)
})

const totalCount = computed(() => {
  return filteredPrescriptions.value.length
})

const goToCreate = () => {
  router.push('/doctor/prescription-create')
}

const viewDetail = (prescription) => {
  router.push({
    path: '/doctor/prescription-detail',
    query: { id: prescription.id }
  })
}

const editPrescription = (prescription) => {
  if (prescription.status !== 'pending_review') {
    ElMessage.warning('只有待审核状态的处方可以修改')
    return
  }
  router.push({
    path: '/doctor/prescription-edit',
    query: { id: prescription.id }
  })
}

const cancelPrescription = async (prescription) => {
  if (prescription.status === 'dispensed' || prescription.status === 'cancelled') {
    ElMessage.warning('该处方状态不可作废')
    return
  }
  
  try {
    const { value: reason } = await ElMessageBox.prompt(
      '请输入作废原因',
      '确认作废',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        inputPattern: /.+/,
        inputErrorMessage: '请输入作废原因'
      }
    )
    
    prescription.status = 'cancelled'
    prescription.cancelReason = reason
    prescription.cancelledBy = currentUser.value.username
    prescription.cancelledTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
    prescription.updateTime = prescription.cancelledTime
    
    ElMessage.success('处方已作废')
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const printPrescription = (prescription) => {
  ElMessage.info('正在准备打印...')
  setTimeout(() => {
    ElMessage.success('打印任务已发送')
  }, 1000)
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return dateStr
}

const getMedicineSummary = (medicines) => {
  if (!medicines || medicines.length === 0) return '无药品'
  const names = medicines.slice(0, 3).map(m => m.medicineName)
  if (medicines.length > 3) {
    names.push(`...等${medicines.length}种药品`)
  }
  return names.join('、')
}

onMounted(() => {
  // 数据已通过 computed 自动加载
})
</script>

<template>
  <div class="doctor-prescriptions-container">
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">处方管理</h2>
        <el-tag type="info" effect="light">共 {{ totalCount }} 张处方</el-tag>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="goToCreate">
          <el-icon><Plus /></el-icon>
          开具新处方
        </el-button>
      </div>
    </div>

    <el-card class="filter-card">
      <div class="filter-section">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索处方号、患者姓名、诊断..."
          prefix-icon="Search"
          clearable
          class="search-input"
          @clear="currentPage = 1"
          @keyup.enter="currentPage = 1"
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
          @clear="currentPage = 1"
          @change="currentPage = 1"
        >
          <el-option
            v-for="option in prescriptionStatusOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table
        :data="paginatedPrescriptions"
        style="width: 100%"
        v-loading="loading"
        stripe
      >
        <el-table-column prop="prescriptionNo" label="处方号" width="180" fixed>
          <template #default="scope">
            <span class="prescription-no">{{ scope.row.prescriptionNo }}</span>
          </template>
        </el-table-column>
        
        <el-table-column label="患者信息" min-width="150">
          <template #default="scope">
            <div class="patient-info">
              <div class="patient-name">{{ scope.row.patientName }}</div>
              <div class="patient-detail">
                {{ scope.row.patientGender }} / {{ scope.row.patientAge }}岁
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="diagnosis" label="诊断" min-width="180" show-overflow-tooltip />
        
        <el-table-column label="药品" min-width="200" show-overflow-tooltip>
          <template #default="scope">
            <span class="medicine-summary">
              {{ getMedicineSummary(scope.row.medicines) }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="totalAmount" label="金额" width="100">
          <template #default="scope">
            <span class="amount">¥{{ scope.row.totalAmount.toFixed(2) }}</span>
          </template>
        </el-table-column>
        
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getPrescriptionStatusType(scope.row.status)" size="small">
              {{ getPrescriptionStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="开方时间" width="160">
          <template #default="scope">
            <div class="time-cell">
              <div>{{ formatDate(scope.row.createTime).split(' ')[0] }}</div>
              <div class="time-slot">{{ formatDate(scope.row.createTime).split(' ')[1] }}</div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="viewDetail(scope.row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button 
              v-if="scope.row.status === 'pending_review'"
              type="primary" 
              link 
              @click="editPrescription(scope.row)"
            >
              <el-icon><Edit /></el-icon>
              修改
            </el-button>
            <el-button 
              v-if="scope.row.status !== 'dispensed' && scope.row.status !== 'cancelled'"
              type="danger" 
              link 
              @click="cancelPrescription(scope.row)"
            >
              <el-icon><Delete /></el-icon>
              作废
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-section" v-if="totalCount > 0">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="totalCount"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>

      <el-empty v-if="filteredPrescriptions.length === 0" description="暂无处方记录">
        <el-button type="primary" @click="goToCreate">
          <el-icon><Plus /></el-icon>
          开具新处方
        </el-button>
      </el-empty>
    </el-card>
  </div>
</template>

<style scoped>
.doctor-prescriptions-container {
  width: 100%;
  min-height: calc(100vh - 128px);
}

.page-header {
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
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.filter-card,
.table-card {
  margin-bottom: 24px;
  border-radius: 12px;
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

.prescription-no {
  font-weight: 600;
  color: #409eff;
}

.patient-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.patient-name {
  font-weight: 600;
  color: #303133;
}

.patient-detail {
  font-size: 12px;
  color: #909399;
}

.medicine-summary {
  color: #606266;
  font-size: 13px;
}

.amount {
  font-weight: 600;
  color: #f56c6c;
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

.pagination-section {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

@media (max-width: 768px) {
  .page-header {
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

  .filter-section {
    flex-direction: column;
  }

  .search-input,
  .status-select {
    max-width: 100%;
    width: 100%;
  }

  .pagination-section {
    justify-content: center;
  }
}
</style>