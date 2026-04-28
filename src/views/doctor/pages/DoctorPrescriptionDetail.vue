<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ArrowLeft,
  Printer,
  Edit,
  Delete,
  Document,
  User,
  Location,
  Clock
} from '@element-plus/icons-vue'
import {
  getPrescriptionById,
  getPrescriptionStatusText,
  getPrescriptionStatusType
} from '../../../utils/prescriptionData'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const prescription = ref(null)

const handleBack = () => {
  router.push('/doctor/prescriptions')
}

const editPrescription = () => {
  if (!prescription.value) return
  if (prescription.value.status !== 'pending_review') {
    ElMessage.warning('只有待审核状态的处方可以修改')
    return
  }
  router.push({
    path: '/doctor/prescription-edit',
    query: { id: prescription.value.id }
  })
}

const cancelPrescription = async () => {
  if (!prescription.value) return
  if (prescription.value.status === 'dispensed' || prescription.value.status === 'cancelled') {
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
    
    prescription.value.status = 'cancelled'
    prescription.value.cancelReason = reason
    prescription.value.cancelledBy = '当前医生'
    prescription.value.cancelledTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
    prescription.value.updateTime = prescription.value.cancelledTime
    
    ElMessage.success('处方已作废')
    router.push('/doctor/prescriptions')
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const printPrescription = () => {
  ElMessage.info('正在准备打印...')
  setTimeout(() => {
    ElMessage.success('打印任务已发送')
  }, 1000)
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return dateStr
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
  const prescriptionId = route.query.id
  if (prescriptionId) {
    const record = getPrescriptionById(parseInt(prescriptionId))
    if (record) {
      prescription.value = { ...record }
    } else {
      ElMessage.warning('处方不存在')
      router.push('/doctor/prescriptions')
    }
  } else {
    ElMessage.warning('参数错误')
    router.push('/doctor/prescriptions')
  }
})
</script>

<template>
  <div class="prescription-detail-container">
    <div class="page-header">
      <div class="header-left">
        <el-icon class="back-icon" @click="handleBack">
          <ArrowLeft />
        </el-icon>
        <h2 class="page-title">处方详情</h2>
      </div>
      <div class="header-right">
        <el-button @click="printPrescription">
          <el-icon><Printer /></el-icon>
          打印
        </el-button>
        <el-button 
          v-if="prescription?.status === 'pending_review'"
          type="primary" 
          @click="editPrescription"
        >
          <el-icon><Edit /></el-icon>
          修改
        </el-button>
        <el-button 
          v-if="prescription && prescription.status !== 'dispensed' && prescription.status !== 'cancelled'"
          type="danger" 
          @click="cancelPrescription"
        >
          <el-icon><Delete /></el-icon>
          作废
        </el-button>
      </div>
    </div>

    <div v-if="prescription" class="prescription-content">
      <el-card class="status-card" :style="{ borderLeft: `4px solid ${getStatusColor(prescription.status)}` }">
        <div class="status-header">
          <div class="prescription-info">
            <div class="prescription-no">{{ prescription.prescriptionNo }}</div>
            <el-tag :type="getPrescriptionStatusType(prescription.status)" effect="dark" size="large">
              {{ getPrescriptionStatusText(prescription.status) }}
            </el-tag>
          </div>
          <div class="prescription-meta">
            <div class="meta-item">
              <el-icon color="#606266"><Clock /></el-icon>
              <span>开方时间：{{ formatDate(prescription.createTime) }}</span>
            </div>
            <div class="meta-item" v-if="prescription.updateTime !== prescription.createTime">
              <el-icon color="#606266"><Edit /></el-icon>
              <span>更新时间：{{ formatDate(prescription.updateTime) }}</span>
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="section-card">
        <template #header>
          <span class="card-title">患者信息</span>
        </template>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="姓名">
            <span class="info-value">{{ prescription.patientName }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="性别">
            <span class="info-value">{{ prescription.patientGender }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="年龄">
            <span class="info-value">{{ prescription.patientAge }} 岁</span>
          </el-descriptions-item>
          <el-descriptions-item label="身份证号" v-if="prescription.patientIdCard">
            <span class="info-value">{{ prescription.patientIdCard }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <el-card class="section-card">
        <template #header>
          <span class="card-title">开方医生</span>
        </template>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="医生姓名">
            <span class="info-value">{{ prescription.doctorName }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="科室">
            <span class="info-value">{{ prescription.departmentName }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="诊断">
            <span class="info-value">{{ prescription.diagnosis }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <el-card class="section-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">药品清单</span>
            <el-tag type="info" effect="light">共 {{ prescription.medicines.length }} 种药品</el-tag>
          </div>
        </template>

        <el-table :data="prescription.medicines" style="width: 100%" stripe>
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="medicineName" label="药品名称" min-width="180">
            <template #default="scope">
              <div class="medicine-name-cell">
                <span class="medicine-name">{{ scope.row.medicineName }}</span>
                <span class="medicine-spec">{{ scope.row.specification }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="quantity" label="数量" width="100">
            <template #default="scope">
              <span class="quantity">{{ scope.row.quantity }} {{ scope.row.unit }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="usage" label="用法" width="100" />
          <el-table-column prop="dosage" label="用量" min-width="150" show-overflow-tooltip />
          <el-table-column prop="course" label="疗程" width="100" show-overflow-tooltip />
          <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
          <el-table-column label="单价" width="100">
            <template #default="scope">
              <span class="price">¥{{ scope.row.price.toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="小计" width="100">
            <template #default="scope">
              <span class="subtotal">¥{{ scope.row.subtotal.toFixed(2) }}</span>
            </template>
          </el-table-column>
        </el-table>

        <div class="total-section">
          <div class="total-info">
            <span class="total-label">处方总金额：</span>
            <span class="total-amount">¥{{ prescription.totalAmount.toFixed(2) }}</span>
          </div>
        </div>
      </el-card>

      <el-card v-if="prescription.remark" class="section-card">
        <template #header>
          <span class="card-title">备注</span>
        </template>
        <div class="remark-content">
          {{ prescription.remark }}
        </div>
      </el-card>

      <el-card v-if="prescription.status === 'cancelled'" class="section-card cancelled-card">
        <template #header>
          <span class="card-title">作废信息</span>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="作废原因">
            <span class="info-value">{{ prescription.cancelReason }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="作废人">
            <span class="info-value">{{ prescription.cancelledBy }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="作废时间" :span="2">
            <span class="info-value">{{ formatDate(prescription.cancelledTime) }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <el-card v-if="prescription.status === 'dispensed'" class="section-card dispensed-card">
        <template #header>
          <span class="card-title">取药信息</span>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="取药时间">
            <span class="info-value">{{ formatDate(prescription.dispenseTime) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="发药人">
            <span class="info-value">{{ prescription.dispenseBy }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>
    </div>

    <el-empty v-else description="加载中..." />
  </div>
</template>

<style scoped>
.prescription-detail-container {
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
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.header-right {
  display: flex;
  gap: 12px;
}

.prescription-content {
  max-width: 1000px;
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

.prescription-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.prescription-no {
  font-size: 24px;
  font-weight: 700;
  color: #409eff;
}

.prescription-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #606266;
}

.section-card {
  margin-bottom: 24px;
  border-radius: 12px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.info-value {
  font-weight: 500;
  color: #303133;
}

.medicine-name-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.medicine-name {
  font-weight: 600;
  color: #303133;
}

.medicine-spec {
  font-size: 12px;
  color: #909399;
}

.quantity {
  font-weight: 500;
  color: #409eff;
}

.price,
.subtotal {
  font-weight: 600;
  color: #f56c6c;
}

.total-section {
  display: flex;
  justify-content: flex-end;
  padding-top: 20px;
  margin-top: 20px;
  border-top: 1px solid #ebeef5;
}

.total-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.total-label {
  font-size: 16px;
  color: #606266;
}

.total-amount {
  font-size: 24px;
  font-weight: 700;
  color: #f56c6c;
}

.remark-content {
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  color: #606266;
  line-height: 1.6;
}

.cancelled-card {
  border-left: 4px solid #f56c6c;
}

.dispensed-card {
  border-left: 4px solid #67c23a;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .header-right {
    width: 100%;
    flex-wrap: wrap;
  }

  .header-right .el-button {
    flex: 1;
    min-width: auto;
  }

  .status-header {
    flex-direction: column;
    gap: 16px;
  }

  .prescription-info {
    flex-direction: column;
    align-items: flex-start;
  }

  .prescription-no {
    font-size: 20px;
  }

  .total-section {
    justify-content: center;
  }
}
</style>