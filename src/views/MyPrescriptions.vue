<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  ArrowLeft,
  Search,
  Filter,
  Document,
  View,
  Clock,
  User,
  Location
} from '@element-plus/icons-vue'
import { getUserInfo } from '../utils/auth'
import {
  prescriptions,
  getPrescriptionsByPatientId,
  getPrescriptionStatusText,
  getPrescriptionStatusType,
  prescriptionStatusOptions
} from '../utils/prescriptionData'

const router = useRouter()

const currentUser = computed(() => {
  return getUserInfo() || { username: '用户', id: 1 }
})

const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

const allPrescriptions = computed(() => {
  return getPrescriptionsByPatientId(currentUser.value.id || 1)
})

const filteredPrescriptions = computed(() => {
  let list = [...allPrescriptions.value]
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item => 
      item.prescriptionNo.toLowerCase().includes(keyword) ||
      item.doctorName.toLowerCase().includes(keyword) ||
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

const handleBack = () => {
  router.push('/dashboard')
}

const viewDetail = (prescription) => {
  router.push({
    path: '/prescription-detail',
    query: { id: prescription.id }
  })
}

const goToPharmacy = () => {
  router.push('/pharmacy')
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

const getStatusColor = (status) => {
  const colorMap = {
    'pending_review': '#e6a23c',
    'reviewed': '#409eff',
    'dispensed': '#67c23a',
    'cancelled': '#f56c6c',
    'expired': '#909399'
  }
  return colorMap[status] || '#909399'
}

onMounted(() => {
  // 数据已通过 computed 自动加载
})
</script>

<template>
  <div class="my-prescriptions-container">
    <div class="header">
      <div class="header-left">
        <el-icon class="back-icon" @click="handleBack">
          <ArrowLeft />
        </el-icon>
        <span class="page-title">我的药方</span>
      </div>
      <div class="header-right">
        <span class="user-name">{{ currentUser.username }}</span>
      </div>
    </div>

    <div class="main-content">
      <el-card class="filter-card">
        <div class="filter-section">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索处方号、医生姓名、诊断..."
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

      <div v-if="filteredPrescriptions.length > 0" class="prescription-list">
        <div
          v-for="prescription in paginatedPrescriptions"
          :key="prescription.id"
          class="prescription-card"
          :style="{ borderLeft: `4px solid ${getStatusColor(prescription.status)}` }"
          @click="viewDetail(prescription)"
        >
          <div class="card-header">
            <div class="prescription-info">
              <span class="prescription-no">{{ prescription.prescriptionNo }}</span>
              <el-tag :type="getPrescriptionStatusType(prescription.status)" size="small">
                {{ getPrescriptionStatusText(prescription.status) }}
              </el-tag>
            </div>
            <div class="create-time">
              <el-icon color="#909399"><Clock /></el-icon>
              <span>{{ formatDate(prescription.createTime) }}</span>
            </div>
          </div>

          <el-divider class="card-divider" />

          <div class="card-body">
            <div class="info-row">
              <div class="info-item">
                <el-icon color="#409eff"><User /></el-icon>
                <span class="info-label">医生：</span>
                <span class="info-value">{{ prescription.doctorName }}</span>
              </div>
              <div class="info-item">
                <el-icon color="#67c23a"><Location /></el-icon>
                <span class="info-label">科室：</span>
                <span class="info-value">{{ prescription.departmentName }}</span>
              </div>
            </div>

            <div class="diagnosis-section">
              <span class="info-label">诊断：</span>
              <span class="info-value diagnosis-text">{{ prescription.diagnosis }}</span>
            </div>

            <div class="medicine-section">
              <div class="medicine-header">
                <span class="info-label">药品清单：</span>
                <span class="medicine-count">共 {{ prescription.medicines.length }} 种药品</span>
              </div>
              <div class="medicine-summary">
                <el-icon color="#e6a23c"><Document /></el-icon>
                <span>{{ getMedicineSummary(prescription.medicines) }}</span>
              </div>
            </div>
          </div>

          <div class="card-footer">
            <div class="total-amount">
              <span class="amount-label">处方金额：</span>
              <span class="amount-value">¥{{ prescription.totalAmount.toFixed(2) }}</span>
            </div>
            <el-button type="primary" link @click.stop="viewDetail(prescription)">
              <el-icon><View /></el-icon>
              查看详情
            </el-button>
          </div>
        </div>
      </div>

      <div class="pagination-section" v-if="totalCount > pageSize">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="totalCount"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>

      <div v-if="filteredPrescriptions.length === 0" class="empty-section">
        <el-empty description="暂无药方记录">
          <template #description>
            <p>您还没有收到医生开具的电子处方</p>
            <p style="margin-top: 8px; color: #909399; font-size: 13px">
              就诊后医生会为您开具电子处方，您可以在此查看
            </p>
          </template>
          <el-button type="primary" @click="goToPharmacy">
            <el-icon><Document /></el-icon>
            前往在线药房
          </el-button>
        </el-empty>
      </div>
    </div>
  </div>
</template>

<style scoped>
.my-prescriptions-container {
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

.user-name {
  font-size: 14px;
  color: #606266;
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

.prescription-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.prescription-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid #ebeef5;
}

.prescription-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.prescription-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.prescription-no {
  font-size: 18px;
  font-weight: 700;
  color: #409eff;
}

.create-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #909399;
}

.card-divider {
  margin: 16px 0;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-row {
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.info-label {
  font-size: 14px;
  color: #909399;
}

.info-value {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.diagnosis-section {
  display: flex;
  align-items: flex-start;
  gap: 6px;
}

.diagnosis-text {
  flex: 1;
}

.medicine-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
}

.medicine-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.medicine-count {
  font-size: 12px;
  color: #909399;
}

.medicine-summary {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #606266;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  margin-top: 16px;
  border-top: 1px solid #ebeef5;
}

.total-amount {
  display: flex;
  align-items: center;
  gap: 6px;
}

.amount-label {
  font-size: 14px;
  color: #909399;
}

.amount-value {
  font-size: 20px;
  font-weight: 700;
  color: #f56c6c;
}

.pagination-section {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #ebeef5;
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

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .info-row {
    flex-direction: column;
    gap: 12px;
  }

  .card-footer {
    flex-direction: column;
    gap: 12px;
  }

  .card-footer .el-button {
    width: 100%;
  }

  .pagination-section {
    padding-top: 16px;
    margin-top: 16px;
  }
}
</style>