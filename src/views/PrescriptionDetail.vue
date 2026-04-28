<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  ArrowLeft,
  Printer,
  Document,
  User,
  Location,
  Clock,
  WarningFilled
} from '@element-plus/icons-vue'
import {
  getPrescriptionById,
  getPrescriptionStatusText,
  getPrescriptionStatusType
} from '../utils/prescriptionData'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const prescription = ref(null)

const handleBack = () => {
  router.push('/my-prescriptions')
}

const printPrescription = () => {
  ElMessage.info('正在准备打印...')
  setTimeout(() => {
    ElMessage.success('打印任务已发送')
  }, 1000)
}

const goToPharmacy = () => {
  router.push('/pharmacy')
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

const canDispense = computed(() => {
  return prescription.value && prescription.value.status === 'reviewed'
})

onMounted(() => {
  const prescriptionId = route.query.id
  if (prescriptionId) {
    const record = getPrescriptionById(parseInt(prescriptionId))
    if (record) {
      prescription.value = { ...record }
    } else {
      ElMessage.warning('处方不存在')
      router.push('/my-prescriptions')
    }
  } else {
    ElMessage.warning('参数错误')
    router.push('/my-prescriptions')
  }
})
</script>

<template>
  <div class="prescription-detail-container">
    <div class="header">
      <div class="header-left">
        <el-icon class="back-icon" @click="handleBack">
          <ArrowLeft />
        </el-icon>
        <span class="page-title">处方详情</span>
      </div>
      <div class="header-right">
        <el-button @click="printPrescription">
          <el-icon><Printer /></el-icon>
          打印处方
        </el-button>
      </div>
    </div>

    <div class="main-content">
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
            </div>
          </div>
        </el-card>

        <el-card v-if="canDispense" class="action-card">
          <div class="action-content">
            <el-icon :size="32" color="#67c23a"><Document /></el-icon>
            <div class="action-info">
              <h3 class="action-title">处方已审核通过</h3>
              <p class="action-desc">您可以凭此电子处方前往药房取药，或在线购药配送上门</p>
            </div>
            <div class="action-buttons">
              <el-button type="primary" size="large" @click="goToPharmacy">
                <el-icon><ShoppingCart /></el-icon>
                在线购药
              </el-button>
            </div>
          </div>
        </el-card>

        <el-card class="section-card">
          <template #header>
            <span class="card-title">患者信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="姓名">
              <span class="info-value">{{ prescription.patientName }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="性别">
              <span class="info-value">{{ prescription.patientGender }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="年龄">
              <span class="info-value">{{ prescription.patientAge }} 岁</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card class="section-card">
          <template #header>
            <span class="card-title">就诊信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="就诊医生">
              <span class="info-value">{{ prescription.doctorName }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="就诊科室">
              <span class="info-value">{{ prescription.departmentName }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="诊断结果" :span="2">
              <span class="info-value diagnosis-text">{{ prescription.diagnosis }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card class="section-card medicine-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">药品清单</span>
              <el-tag type="primary" effect="light">共 {{ prescription.medicines.length }} 种药品</el-tag>
            </div>
          </template>

          <div class="medicine-list">
            <div
              v-for="(medicine, index) in prescription.medicines"
              :key="medicine.id"
              class="medicine-item"
            >
              <div class="medicine-header">
                <span class="medicine-index">{{ index + 1 }}</span>
                <div class="medicine-title">
                  <span class="medicine-name">{{ medicine.medicineName }}</span>
                  <span class="medicine-spec">{{ medicine.specification }}</span>
                </div>
                <span class="medicine-quantity">{{ medicine.quantity }} {{ medicine.unit }}</span>
              </div>

              <div class="medicine-detail">
                <div class="detail-row">
                  <span class="detail-label">用法：</span>
                  <span class="detail-value">{{ medicine.usage }}</span>
                </div>
                <div class="detail-row" v-if="medicine.dosage">
                  <span class="detail-label">用量：</span>
                  <span class="detail-value">{{ medicine.dosage }}</span>
                </div>
                <div class="detail-row" v-if="medicine.course">
                  <span class="detail-label">疗程：</span>
                  <span class="detail-value">{{ medicine.course }}</span>
                </div>
                <div class="detail-row" v-if="medicine.remark">
                  <span class="detail-label">备注：</span>
                  <span class="detail-value highlight">{{ medicine.remark }}</span>
                </div>
              </div>

              <div class="medicine-price">
                <span class="price-label">单价：¥{{ medicine.price.toFixed(2) }}</span>
                <span class="price-subtotal">小计：<strong>¥{{ medicine.subtotal.toFixed(2) }}</strong></span>
              </div>
            </div>
          </div>

          <div class="total-section">
            <div class="total-info">
              <span class="total-label">处方总金额：</span>
              <span class="total-amount">¥{{ prescription.totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </el-card>

        <el-card v-if="prescription.remark" class="section-card">
          <template #header>
            <span class="card-title">医生备注</span>
          </template>
          <div class="remark-content">
            {{ prescription.remark }}
          </div>
        </el-card>

        <el-alert
          title="温馨提示"
          type="info"
          show-icon
          :closable="false"
          class="alert-tip"
        >
          <template #default>
            <ul class="tip-list">
              <li>• 请凭此电子处方前往药房取药，或在线下单配送上门</li>
              <li>• 请严格按照医嘱用药，如有疑问请咨询医生或药师</li>
              <li>• 处方药需凭处方购买，请妥善保管处方信息</li>
              <li>• 处方有效期为3天，请在有效期内取药</li>
            </ul>
          </template>
        </el-alert>

        <el-card v-if="prescription.status === 'dispensed'" class="section-card dispensed-card">
          <template #header>
            <span class="card-title">取药信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="取药时间">
              <span class="info-value">{{ formatDate(prescription.dispenseTime) }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="发药药师">
              <span class="info-value">{{ prescription.dispenseBy }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card v-if="prescription.status === 'cancelled'" class="section-card cancelled-card">
          <template #header>
            <span class="card-title">处方已作废</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="作废原因" :span="2">
              <span class="info-value">{{ prescription.cancelReason }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </div>

      <el-empty v-else description="加载中..." />
    </div>
  </div>
</template>

<style scoped>
.prescription-detail-container {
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

.prescription-content {
  width: 100%;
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
  font-size: 22px;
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

.action-card {
  margin-bottom: 24px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border: 1px solid #b3d8ff;
}

.action-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.action-info {
  flex: 1;
}

.action-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.action-desc {
  font-size: 14px;
  color: #606266;
  margin: 0;
}

.action-buttons {
  display: flex;
  gap: 12px;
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

.diagnosis-text {
  line-height: 1.6;
}

.medicine-card {
  border-left: 4px solid #409eff;
}

.medicine-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.medicine-item {
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.medicine-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.medicine-index {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #409eff;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.medicine-title {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.medicine-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.medicine-spec {
  font-size: 12px;
  color: #909399;
}

.medicine-quantity {
  font-size: 14px;
  font-weight: 500;
  color: #409eff;
}

.medicine-detail {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: #ffffff;
  border-radius: 6px;
  margin-bottom: 12px;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  gap: 6px;
}

.detail-label {
  font-size: 13px;
  color: #909399;
  flex-shrink: 0;
}

.detail-value {
  font-size: 13px;
  color: #303133;
  line-height: 1.5;
}

.detail-value.highlight {
  color: #e6a23c;
  font-weight: 500;
}

.medicine-price {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 24px;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

.price-label {
  font-size: 13px;
  color: #909399;
}

.price-subtotal {
  font-size: 14px;
  color: #606266;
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

.alert-tip {
  margin-bottom: 24px;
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

.dispensed-card {
  border-left: 4px solid #67c23a;
}

.cancelled-card {
  border-left: 4px solid #f56c6c;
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

  .prescription-info {
    flex-direction: column;
    align-items: flex-start;
  }

  .prescription-no {
    font-size: 18px;
  }

  .action-content {
    flex-direction: column;
    text-align: center;
  }

  .action-buttons {
    width: 100%;
  }

  .action-buttons .el-button {
    width: 100%;
  }

  .medicine-header {
    flex-wrap: wrap;
  }

  .medicine-title {
    flex: 1 1 100%;
    order: 3;
    margin-top: 8px;
  }

  .medicine-quantity {
    order: 2;
  }

  .medicine-price {
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
  }

  .total-section {
    justify-content: center;
  }
}
</style>