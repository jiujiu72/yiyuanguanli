<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  HomeFilled,
  ShoppingCart,
  Document,
  Bell,
  User,
  View,
  DocumentChecked
} from '@element-plus/icons-vue'
import {
  medicalRecords,
  getRecordsByDoctor,
  getVisitTypeText,
  getRecordStatusText,
  getRecordStatusType
} from '../utils/medicalRecordData'
import {
  examinationOrders,
  examinationTypes,
  getExaminationTypeText,
  getExaminationStatusText,
  getExaminationStatusType
} from '../utils/healthRecordData'
import { getUserInfo } from '../utils/auth'

const router = useRouter()

const loading = ref(false)
const activeTab = ref('records')
const records = ref([])
const examinations = ref([])
const dialogVisible = ref(false)
const detailType = ref('')
const currentDetail = ref(null)

const loadRecords = () => {
  loading.value = true
  setTimeout(() => {
    const userInfo = getUserInfo()
    
    records.value = medicalRecords.filter(r => r.patientId === (userInfo?.id || 1))
    examinations.value = examinationOrders.filter(e => e.userId === (userInfo?.id || 1))
    
    loading.value = false
  }, 300)
}

const handleTabChange = () => {
  loadRecords()
}

const handleViewRecord = (record) => {
  detailType.value = 'record'
  currentDetail.value = record
  dialogVisible.value = true
}

const handleViewExamination = (exam) => {
  detailType.value = 'examination'
  currentDetail.value = exam
  dialogVisible.value = true
}

const handleGoHome = () => {
  router.push('/dashboard')
}

const handleGoPharmacy = () => {
  router.push('/pharmacy')
}

const handleGoOrders = () => {
  router.push('/orders')
}

const handleGoMessages = () => {
  router.push('/messages')
}

const getResultStatus = (value, reference) => {
  if (!value || !reference) return 'normal'
  
  const val = parseFloat(value)
  if (isNaN(val)) return 'normal'
  
  const parts = reference.split('-')
  if (parts.length === 2) {
    const min = parseFloat(parts[0])
    const max = parseFloat(parts[1])
    if (val < min) return 'low'
    if (val > max) return 'high'
  }
  return 'normal'
}

const getResultTagType = (status) => {
  if (status === 'high' || status === 'low') return 'danger'
  return 'success'
}

const getResultStatusText = (status) => {
  if (status === 'high') return '↑'
  if (status === 'low') return '↓'
  return ''
}

onMounted(() => {
  loadRecords()
})
</script>

<template>
  <div class="health-records-container">
    <div class="header">
      <div class="header-left" @click="handleGoHome" style="cursor: pointer">
        <el-icon :size="32" color="#409eff">
          <HomeFilled />
        </el-icon>
        <span class="system-title">智慧医院管理系统</span>
      </div>
      <div class="header-right">
        <el-button type="primary" link @click="handleGoHome">
          <el-icon><HomeFilled /></el-icon>
          首页
        </el-button>
        <el-button type="primary" link @click="handleGoPharmacy">
          <el-icon><ShoppingCart /></el-icon>
          药房
        </el-button>
        <el-button type="primary" link @click="handleGoOrders">
          <el-icon><Document /></el-icon>
          订单
        </el-button>
        <el-button type="primary" link @click="handleGoMessages">
          <el-icon><Bell /></el-icon>
          消息
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <div class="page-header">
        <h1 class="page-title">健康档案</h1>
        <p class="page-desc">查看您的就诊记录和检验报告</p>
      </div>

      <el-card class="tabs-card">
        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <el-tab-pane label="就诊记录" name="records">
            <template #label>
              <el-icon><Document /></el-icon>
              就诊记录
            </template>
          </el-tab-pane>
          <el-tab-pane label="检验报告" name="examinations">
            <template #label>
              <el-icon><DocumentChecked /></el-icon>
              检验报告
            </template>
          </el-tab-pane>
        </el-tabs>
      </el-card>

      <div v-if="loading" class="loading-wrapper">
        <el-empty description="加载中..." />
      </div>

      <div v-else-if="activeTab === 'records'" class="records-section">
        <div v-if="records.length === 0" class="empty-wrapper">
          <el-empty description="暂无就诊记录" />
        </div>

        <div v-else class="records-list">
          <div
            v-for="record in records"
            :key="record.id"
            class="record-card"
            @click="handleViewRecord(record)"
          >
            <div class="record-header">
              <div class="record-info">
                <el-tag :type="getRecordStatusType(record.status)" size="small">
                  {{ getRecordStatusText(record.status) }}
                </el-tag>
                <span class="record-type">{{ getVisitTypeText(record.visitType) }}</span>
              </div>
              <span class="record-date">{{ record.visitDate }}</span>
            </div>
            <div class="record-body">
              <div class="record-doctor">
                <span class="label">就诊医生：</span>
                <span class="value">{{ record.doctorName }}</span>
              </div>
              <div class="record-department">
                <span class="label">就诊科室：</span>
                <span class="value">{{ record.department === 'internal_medicine' ? '内科' : record.department }}</span>
              </div>
              <div class="record-chief">
                <span class="label">主诉：</span>
                <span class="value">{{ record.chiefComplaint }}</span>
              </div>
              <div v-if="record.prescription && record.prescription.length > 0" class="record-prescription">
                <span class="label">处方药品：</span>
                <div class="prescription-list">
                  <span
                    v-for="(item, index) in record.prescription.slice(0, 3)"
                    :key="item.id"
                    class="prescription-item"
                  >
                    {{ item.drugName }}
                    <span v-if="index < record.prescription.length - 1 && index < 2">、</span>
                  </span>
                  <span v-if="record.prescription.length > 3" class="more">
                    等{{ record.prescription.length }}种药品
                  </span>
                </div>
              </div>
            </div>
            <div class="record-footer">
              <el-button type="primary" link size="small">
                <el-icon><View /></el-icon>
                查看详情
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="activeTab === 'examinations'" class="examinations-section">
        <div v-if="examinations.length === 0" class="empty-wrapper">
          <el-empty description="暂无检验报告" />
        </div>

        <div v-else class="examinations-list">
          <div
            v-for="exam in examinations"
            :key="exam.id"
            class="exam-card"
            :class="{ 'clickable': exam.status === 'completed' }"
            @click="exam.status === 'completed' && handleViewExamination(exam)"
          >
            <div class="exam-header">
              <div class="exam-info">
                <h4 class="exam-name">{{ exam.typeName }}</h4>
                <el-tag :type="getExaminationStatusType(exam.status)" size="small">
                  {{ getExaminationStatusText(exam.status) }}
                </el-tag>
              </div>
              <span class="exam-date">{{ exam.appointmentDate }}</span>
            </div>
            <div class="exam-body">
              <div class="exam-doctor">
                <span class="label">申请医生：</span>
                <span class="value">{{ exam.doctorName }}</span>
              </div>
              <div class="exam-department">
                <span class="label">申请科室：</span>
                <span class="value">{{ exam.department === 'internal_medicine' ? '内科' : exam.department }}</span>
              </div>
              <div v-if="exam.status === 'completed' && exam.abnormalItems && exam.abnormalItems.length > 0" class="exam-abnormal">
                <el-icon color="#e94560"><Warning /></el-icon>
                <span class="abnormal-text">
                  有{{ exam.abnormalItems.length }}项异常指标需要关注
                </span>
              </div>
              <div v-else-if="exam.status === 'completed' && exam.conclusion" class="exam-conclusion">
                <span class="label">结论：</span>
                <span class="value">{{ exam.conclusion }}</span>
              </div>
            </div>
            <div class="exam-footer">
              <el-button
                v-if="exam.status === 'completed'"
                type="primary"
                link
                size="small"
              >
                <el-icon><View /></el-icon>
                查看报告
              </el-button>
              <span v-else class="waiting-text">等待检查完成</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="detailType === 'record' ? '就诊记录详情' : '检验报告详情'"
      width="700px"
      :close-on-click-modal="false"
    >
      <div v-if="detailType === 'record' && currentDetail" class="record-detail">
        <div class="detail-section">
          <h3 class="section-title">基本信息</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="label">病历号：</span>
              <span class="value">{{ currentDetail.recordNo }}</span>
            </div>
            <div class="info-item">
              <span class="label">就诊日期：</span>
              <span class="value">{{ currentDetail.visitDate }}</span>
            </div>
            <div class="info-item">
              <span class="label">就诊类型：</span>
              <span class="value">{{ getVisitTypeText(currentDetail.visitType) }}</span>
            </div>
            <div class="info-item">
              <span class="label">就诊医生：</span>
              <span class="value">{{ currentDetail.doctorName }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3 class="section-title">主诉</h3>
          <p class="section-content">{{ currentDetail.chiefComplaint }}</p>
        </div>

        <div class="detail-section">
          <h3 class="section-title">现病史</h3>
          <p class="section-content">{{ currentDetail.presentIllness }}</p>
        </div>

        <div class="detail-section">
          <h3 class="section-title">初步诊断</h3>
          <p class="section-content">{{ currentDetail.preliminaryDiagnosis }}</p>
        </div>

        <div class="detail-section">
          <h3 class="section-title">治疗方案</h3>
          <p class="section-content">{{ currentDetail.treatmentPlan }}</p>
        </div>

        <div v-if="currentDetail.prescription && currentDetail.prescription.length > 0" class="detail-section">
          <h3 class="section-title">处方信息</h3>
          <el-table :data="currentDetail.prescription" style="width: 100%" size="small">
            <el-table-column prop="drugName" label="药品名称" />
            <el-table-column prop="specification" label="规格" />
            <el-table-column prop="dosage" label="剂量" />
            <el-table-column prop="frequency" label="频次" />
            <el-table-column prop="quantity" label="数量" />
          </el-table>
        </div>
      </div>

      <div v-else-if="detailType === 'examination' && currentDetail" class="examination-detail">
        <div class="detail-section">
          <h3 class="section-title">基本信息</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="label">检查单号：</span>
              <span class="value">{{ currentDetail.orderNo }}</span>
            </div>
            <div class="info-item">
              <span class="label">检查类型：</span>
              <span class="value">{{ currentDetail.typeName }}</span>
            </div>
            <div class="info-item">
              <span class="label">申请医生：</span>
              <span class="value">{{ currentDetail.doctorName }}</span>
            </div>
            <div class="info-item">
              <span class="label">检查日期：</span>
              <span class="value">{{ currentDetail.appointmentDate }}</span>
            </div>
          </div>
        </div>

        <div v-if="currentDetail.result" class="detail-section">
          <h3 class="section-title">检查结果</h3>
          <el-table :data="Object.entries(currentDetail.result).map(([key, value]) => ({ key, ...value }))" style="width: 100%" size="small">
            <el-table-column label="项目" prop="key" width="200">
              <template #default="scope">
                <span class="item-name">{{ scope.row.key }}</span>
              </template>
            </el-table-column>
            <el-table-column label="结果">
              <template #default="scope">
                <span :class="{ 'abnormal': scope.row.status === 'high' || scope.row.status === 'low' }">
                  {{ scope.row.value }} {{ scope.row.unit }}
                  <span v-if="scope.row.status === 'high'" class="status-tag">↑</span>
                  <span v-else-if="scope.row.status === 'low'" class="status-tag">↓</span>
                </span>
              </template>
            </el-table-column>
            <el-table-column label="参考范围" prop="reference" />
            <el-table-column label="状态" width="80">
              <template #default="scope">
                <el-tag :type="getResultTagType(scope.row.status)" size="small">
                  {{ scope.row.status === 'normal' ? '正常' : '异常' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div v-if="currentDetail.abnormalItems && currentDetail.abnormalItems.length > 0" class="detail-section warning-section">
          <h3 class="section-title">
            <el-icon color="#e94560"><Warning /></el-icon>
            异常指标提醒
          </h3>
          <div class="abnormal-list">
            <div v-for="(item, index) in currentDetail.abnormalItems" :key="index" class="abnormal-item">
              <span class="item-name">{{ item.name }}：</span>
              <span class="item-value">{{ item.value }}</span>
              <span class="item-reference">（参考：{{ item.reference }}）</span>
              <el-tag type="danger" size="small">{{ item.status === 'high' ? '偏高' : '偏低' }}</el-tag>
            </div>
          </div>
        </div>

        <div v-if="currentDetail.conclusion" class="detail-section">
          <h3 class="section-title">检查结论</h3>
          <p class="section-content conclusion-text">{{ currentDetail.conclusion }}</p>
        </div>
      </div>

      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.health-records-container {
  min-height: 100vh;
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
  padding: 0 40px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.system-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.main-content {
  flex: 1;
  padding: 20px 40px 40px;
}

.page-header {
  margin-bottom: 20px;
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

.tabs-card {
  margin-bottom: 20px;
  border-radius: 12px;
}

.loading-wrapper,
.empty-wrapper {
  background: #ffffff;
  border-radius: 12px;
  padding: 60px 0;
  text-align: center;
}

.records-list,
.examinations-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.record-card,
.exam-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.record-card:hover,
.exam-card.clickable:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.record-header,
.exam-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.record-info,
.exam-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.exam-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.record-type {
  font-size: 13px;
  color: #909399;
  background: #f4f4f5;
  padding: 2px 8px;
  border-radius: 4px;
}

.record-date,
.exam-date {
  font-size: 13px;
  color: #909399;
}

.record-body,
.exam-body {
  padding: 4px 0;
}

.record-doctor,
.record-department,
.record-chief,
.record-prescription,
.exam-doctor,
.exam-department,
.exam-conclusion {
  display: flex;
  padding: 6px 0;
}

.record-doctor .label,
.record-department .label,
.record-chief .label,
.record-prescription .label,
.exam-doctor .label,
.exam-department .label,
.exam-conclusion .label {
  width: 80px;
  font-size: 14px;
  color: #909399;
  flex-shrink: 0;
}

.record-doctor .value,
.record-department .value,
.record-chief .value,
.exam-doctor .value,
.exam-department .value,
.exam-conclusion .value {
  font-size: 14px;
  color: #303133;
}

.prescription-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.prescription-item {
  font-size: 13px;
  color: #409eff;
}

.more {
  font-size: 13px;
  color: #909399;
}

.exam-abnormal {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: #fff5f5;
  border-radius: 8px;
  margin-top: 8px;
}

.abnormal-text {
  font-size: 14px;
  color: #e94560;
}

.record-footer,
.exam-footer {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: flex-end;
}

.waiting-text {
  font-size: 13px;
  color: #909399;
}

.record-detail,
.examination-detail {
  padding: 12px 0;
}

.detail-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-content {
  font-size: 14px;
  color: #606266;
  line-height: 1.8;
  margin: 0;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-item {
  display: flex;
  padding: 8px 0;
}

.info-item .label {
  width: 100px;
  font-size: 14px;
  color: #909399;
  flex-shrink: 0;
}

.info-item .value {
  font-size: 14px;
  color: #303133;
}

.abnormal {
  color: #e94560;
  font-weight: 600;
}

.status-tag {
  margin-left: 4px;
  font-weight: 700;
}

.warning-section {
  background: #fff5f5;
  padding: 16px;
  border-radius: 8px;
}

.abnormal-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.abnormal-item {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.item-name {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.item-value {
  font-size: 14px;
  color: #e94560;
  font-weight: 600;
}

.item-reference {
  font-size: 13px;
  color: #909399;
}

.conclusion-text {
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .header {
    padding: 0 16px;
    height: auto;
    flex-direction: column;
    gap: 12px;
    padding: 12px 16px;
  }

  .header-left {
    width: 100%;
    justify-content: space-between;
  }

  .header-right {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
    gap: 8px;
  }

  .system-title {
    font-size: 16px;
  }

  .main-content {
    padding: 16px;
  }

  .record-header,
  .exam-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .record-doctor,
  .record-department,
  .record-chief,
  .record-prescription,
  .exam-doctor,
  .exam-department,
  .exam-conclusion {
    flex-direction: column;
    gap: 4px;
  }

  .prescription-list {
    margin-top: 4px;
  }
}
</style>
