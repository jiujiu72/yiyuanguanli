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
  UserFilled,
  ShoppingCart,
  CircleCheck,
  ArrowRight,
  WarningFilled,
  Stethoscope
} from '@element-plus/icons-vue'
import { getUserInfo, logout } from '../utils/auth'
import {
  getPrescriptionById,
  getPrescriptionStatusText,
  getPrescriptionStatusType
} from '../utils/prescriptionData'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const prescription = ref(null)

const currentUser = computed(() => {
  return getUserInfo() || { username: '用户' }
})

const getStatusConfig = (status) => {
  const configs = {
    pending_review: { color: '#f59e0b', bgColor: '#fffbeb', text: '待审核' },
    reviewed: { color: '#3b82f6', bgColor: '#eff6ff', text: '已审核' },
    dispensed: { color: '#10b981', bgColor: '#ecfdf5', text: '已取药' },
    cancelled: { color: '#ef4444', bgColor: '#fef2f2', text: '已作废' },
    expired: { color: '#94a3b8', bgColor: '#f1f5f9', text: '已过期' }
  }
  return configs[status] || configs.expired
}

const handleBack = () => {
  router.push('/my-prescriptions')
}

const handleLogout = () => {
  logout()
  router.push('/login')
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
    <header class="prescription-header">
      <div class="header-left">
        <div class="logo-wrapper">
          <div class="logo-icon">
            <el-icon :size="24" color="#ffffff">
              <CircleCheck />
            </el-icon>
          </div>
          <div class="logo-text">
            <span class="logo-title">智慧医院</span>
            <span class="logo-subtitle">便捷就医服务平台</span>
          </div>
        </div>
      </div>
      <div class="header-right">
        <div class="user-info">
          <div class="user-avatar">
            <el-icon :size="20" color="#3b82f6">
              <User />
            </el-icon>
          </div>
          <span class="user-name">{{ currentUser.username }}</span>
        </div>
        <button class="logout-btn" @click="handleLogout">
          退出
        </button>
      </div>
    </header>

    <main class="prescription-main">
      <div class="page-header-section">
        <div class="back-wrapper" @click="handleBack">
          <div class="back-icon-wrapper">
            <el-icon :size="18" color="#3b82f6">
              <ArrowLeft />
            </el-icon>
          </div>
          <span class="back-text">返回药方列表</span>
        </div>
        <div class="page-title-wrapper">
          <h1 class="page-title">处方详情</h1>
          <p class="page-desc">查看电子处方的详细信息</p>
        </div>
      </div>

      <div v-if="prescription" class="prescription-content">
        <section class="status-section">
          <div class="status-card">
            <div class="card-top" :style="{ borderLeftColor: getStatusConfig(prescription.status).color }">
              <div class="status-header">
                <div class="prescription-left">
                  <div class="prescription-no-wrapper">
                    <el-icon :size="20" color="#3b82f6" class="prescription-icon">
                      <Document />
                    </el-icon>
                    <span class="prescription-no">{{ prescription.prescriptionNo }}</span>
                  </div>
                  <div 
                    class="status-tag"
                    :style="{ 
                      backgroundColor: getStatusConfig(prescription.status).bgColor,
                      color: getStatusConfig(prescription.status).color 
                    }"
                  >
                    {{ getStatusConfig(prescription.status).text }}
                  </div>
                </div>
                <div class="create-time">
                  <el-icon :size="14" color="#94a3b8">
                    <Clock />
                  </el-icon>
                  <span>开方时间：{{ formatDate(prescription.createTime) }}</span>
                </div>
              </div>
            </div>

            <div class="status-actions">
              <button class="action-btn secondary" @click="printPrescription">
                <el-icon :size="16">
                  <Printer />
                </el-icon>
                打印处方
              </button>
            </div>
          </div>
        </section>

        <section v-if="canDispense" class="action-section">
          <div class="action-card">
            <div class="action-icon-wrapper">
              <el-icon :size="32" color="#10b981">
                <Document />
              </el-icon>
            </div>
            <div class="action-content">
              <h3 class="action-title">处方已审核通过</h3>
              <p class="action-desc">您可以凭此电子处方前往药房取药，或在线购药配送上门</p>
            </div>
            <button class="action-btn primary" @click="goToPharmacy">
              <el-icon :size="16">
                <ShoppingCart />
              </el-icon>
              在线购药
            </button>
          </div>
        </section>

        <section class="info-section">
          <div class="section-header">
            <div class="section-dot" style="background: #3b82f6;"></div>
            <span class="section-title">患者信息</span>
          </div>
          <div class="info-card">
            <div class="info-grid">
              <div class="info-item">
                <div class="info-icon-wrapper" style="background: #eff6ff;">
                  <el-icon :size="16" color="#3b82f6">
                    <UserFilled />
                  </el-icon>
                </div>
                <div class="info-detail">
                  <span class="info-label">姓名</span>
                  <span class="info-value">{{ prescription.patientName }}</span>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon-wrapper" style="background: #fdf2f8;">
                  <el-icon :size="16" color="#ec4899">
                    <User />
                  </el-icon>
                </div>
                <div class="info-detail">
                  <span class="info-label">性别</span>
                  <span class="info-value">{{ prescription.patientGender }}</span>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon-wrapper" style="background: #ecfeff;">
                  <el-icon :size="16" color="#06b6d4">
                    <Clock />
                  </el-icon>
                </div>
                <div class="info-detail">
                  <span class="info-label">年龄</span>
                  <span class="info-value">{{ prescription.patientAge }} 岁</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="info-section">
          <div class="section-header">
            <div class="section-dot" style="background: #8b5cf6;"></div>
            <span class="section-title">就诊信息</span>
          </div>
          <div class="info-card">
            <div class="info-grid">
              <div class="info-item">
                <div class="info-icon-wrapper" style="background: #faf5ff;">
                  <el-icon :size="16" color="#8b5cf6">
                    <Stethoscope />
                  </el-icon>
                </div>
                <div class="info-detail">
                  <span class="info-label">就诊医生</span>
                  <span class="info-value">{{ prescription.doctorName }}</span>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon-wrapper" style="background: #ecfdf5;">
                  <el-icon :size="16" color="#10b981">
                    <Location />
                  </el-icon>
                </div>
                <div class="info-detail">
                  <span class="info-label">就诊科室</span>
                  <span class="info-value">{{ prescription.departmentName }}</span>
                </div>
              </div>
            </div>
            <div class="diagnosis-box">
              <span class="diagnosis-label">诊断结果</span>
              <p class="diagnosis-text">{{ prescription.diagnosis }}</p>
            </div>
          </div>
        </section>

        <section class="medicine-section">
          <div class="section-header">
            <div class="section-dot" style="background: #10b981;"></div>
            <span class="section-title">药品清单</span>
            <span class="medicine-count-badge">共 {{ prescription.medicines.length }} 种药品</span>
          </div>
          
          <div class="medicine-list">
            <div
              v-for="(medicine, index) in prescription.medicines"
              :key="medicine.id"
              class="medicine-card"
            >
              <div class="medicine-header">
                <div class="medicine-index" :style="{ backgroundColor: getStatusConfig(prescription.status).bgColor, color: getStatusConfig(prescription.status).color }">
                  {{ index + 1 }}
                </div>
                <div class="medicine-info">
                  <h4 class="medicine-name">{{ medicine.medicineName }}</h4>
                  <span class="medicine-spec">{{ medicine.specification }}</span>
                </div>
                <div class="medicine-quantity">
                  <span class="qty-number">{{ medicine.quantity }}</span>
                  <span class="qty-unit">{{ medicine.unit }}</span>
                </div>
              </div>

              <div class="medicine-details">
                <div class="detail-row" v-if="medicine.usage">
                  <span class="detail-label">用法</span>
                  <span class="detail-value">{{ medicine.usage }}</span>
                </div>
                <div class="detail-row" v-if="medicine.dosage">
                  <span class="detail-label">用量</span>
                  <span class="detail-value">{{ medicine.dosage }}</span>
                </div>
                <div class="detail-row" v-if="medicine.course">
                  <span class="detail-label">疗程</span>
                  <span class="detail-value">{{ medicine.course }}</span>
                </div>
                <div class="detail-row highlight" v-if="medicine.remark">
                  <span class="detail-label">备注</span>
                  <span class="detail-value">{{ medicine.remark }}</span>
                </div>
              </div>

              <div class="medicine-price">
                <div class="price-item">
                  <span class="price-label">单价</span>
                  <span class="price-value">¥{{ medicine.price.toFixed(2) }}</span>
                </div>
                <div class="price-item subtotal">
                  <span class="price-label">小计</span>
                  <span class="price-value">¥{{ medicine.subtotal.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="total-box">
            <div class="total-content">
              <span class="total-label">处方总金额</span>
              <span class="total-amount">¥{{ prescription.totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </section>

        <section v-if="prescription.remark" class="info-section">
          <div class="section-header">
            <div class="section-dot" style="background: #f59e0b;"></div>
            <span class="section-title">医生备注</span>
          </div>
          <div class="remark-card">
            <p class="remark-text">{{ prescription.remark }}</p>
          </div>
        </section>

        <section class="tips-section">
          <div class="tips-card">
            <div class="tips-header">
              <div class="tips-icon-wrapper">
                <el-icon :size="18" color="#3b82f6">
                  <WarningFilled />
                </el-icon>
              </div>
              <span class="tips-title">温馨提示</span>
            </div>
            <ul class="tips-list">
              <li class="tips-item">
                <span class="tips-dot"></span>
                <span>请凭此电子处方前往药房取药，或在线下单配送上门</span>
              </li>
              <li class="tips-item">
                <span class="tips-dot"></span>
                <span>请严格按照医嘱用药，如有疑问请咨询医生或药师</span>
              </li>
              <li class="tips-item">
                <span class="tips-dot"></span>
                <span>处方药需凭处方购买，请妥善保管处方信息</span>
              </li>
              <li class="tips-item">
                <span class="tips-dot"></span>
                <span>处方有效期为3天，请在有效期内取药</span>
              </li>
            </ul>
          </div>
        </section>

        <section v-if="prescription.status === 'dispensed'" class="info-section">
          <div class="section-header">
            <div class="section-dot" style="background: #10b981;"></div>
            <span class="section-title">取药信息</span>
          </div>
          <div class="info-card">
            <div class="info-grid">
              <div class="info-item">
                <div class="info-icon-wrapper" style="background: #ecfdf5;">
                  <el-icon :size="16" color="#10b981">
                    <Clock />
                  </el-icon>
                </div>
                <div class="info-detail">
                  <span class="info-label">取药时间</span>
                  <span class="info-value">{{ formatDate(prescription.dispenseTime) }}</span>
                </div>
              </div>
              <div class="info-item">
                <div class="info-icon-wrapper" style="background: #eff6ff;">
                  <el-icon :size="16" color="#3b82f6">
                    <UserFilled />
                  </el-icon>
                </div>
                <div class="info-detail">
                  <span class="info-label">发药药师</span>
                  <span class="info-value">{{ prescription.dispenseBy }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section v-if="prescription.status === 'cancelled'" class="info-section">
          <div class="section-header">
            <div class="section-dot" style="background: #ef4444;"></div>
            <span class="section-title">处方已作废</span>
          </div>
          <div class="info-card cancelled-card">
            <div class="cancelled-icon-wrapper">
              <el-icon :size="32" color="#ef4444">
                <WarningFilled />
              </el-icon>
            </div>
            <div class="cancelled-content">
              <h4 class="cancelled-title">作废原因</h4>
              <p class="cancelled-reason">{{ prescription.cancelReason || '无' }}</p>
            </div>
          </div>
        </section>
      </div>

      <div v-else class="loading-section">
        <div class="loading-card">
          <div class="loading-icon">
            <el-icon :size="48" color="#cbd5e1">
              <Document />
            </el-icon>
          </div>
          <p class="loading-text">加载中...</p>
        </div>
      </div>
    </main>

    <footer class="prescription-footer">
      <p class="footer-text">© 2026 智慧医院管理系统 - 为您的健康保驾护航</p>
    </footer>
  </div>
</template>

<style scoped>
.prescription-detail-container {
  width: 100vw;
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
}

.prescription-header {
  height: 72px;
  background: #ffffff;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
}

.logo-wrapper {
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.logo-title {
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  letter-spacing: 0.5px;
}

.logo-subtitle {
  font-size: 12px;
  color: #94a3b8;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  background: #f8fafc;
  border-radius: 10px;
  transition: all 0.2s ease;
}

.user-info:hover {
  background: #f1f5f9;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #eff6ff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.logout-btn {
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
  background: transparent;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.logout-btn:hover {
  color: #ef4444;
  border-color: #fecaca;
  background: #fef2f2;
}

.prescription-main {
  flex: 1;
  padding: 32px;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.page-header-section {
  margin-bottom: 32px;
}

.back-wrapper {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  margin-bottom: 16px;
  transition: all 0.2s ease;
}

.back-wrapper:hover {
  opacity: 0.8;
}

.back-icon-wrapper {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: #eff6ff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-text {
  font-size: 14px;
  color: #3b82f6;
  font-weight: 500;
}

.page-title-wrapper {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.page-desc {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.prescription-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.status-section {
  margin-bottom: 8px;
}

.status-card {
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.card-top {
  padding: 24px;
  border-left: 4px solid #3b82f6;
  background: #fafafa;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.prescription-left {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.prescription-no-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.prescription-icon {
  flex-shrink: 0;
}

.prescription-no {
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.status-tag {
  display: inline-flex;
  align-items: center;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  width: fit-content;
}

.create-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #94a3b8;
  flex-shrink: 0;
}

.status-actions {
  padding: 16px 24px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  justify-content: flex-end;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.action-btn.primary {
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: #ffffff;
}

.action-btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.3);
}

.action-btn.secondary {
  background: #f8fafc;
  color: #64748b;
  border: 1px solid #e2e8f0;
}

.action-btn.secondary:hover {
  background: #f1f5f9;
  color: #3b82f6;
  border-color: #3b82f6;
}

.action-section {
  margin-bottom: 8px;
}

.action-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid #d1fae5;
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
}

.action-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.action-content {
  flex: 1;
}

.action-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 6px 0;
}

.action-desc {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.info-section {
  margin-bottom: 8px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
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

.medicine-count-badge {
  margin-left: auto;
  font-size: 12px;
  color: #94a3b8;
  background: #f1f5f9;
  padding: 4px 12px;
  border-radius: 12px;
}

.info-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.info-icon-wrapper {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.info-detail {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-label {
  font-size: 12px;
  color: #94a3b8;
}

.info-value {
  font-size: 14px;
  font-weight: 500;
  color: #1e293b;
}

.diagnosis-box {
  padding: 16px;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.diagnosis-label {
  font-size: 12px;
  color: #94a3b8;
  display: block;
  margin-bottom: 8px;
}

.diagnosis-text {
  font-size: 14px;
  color: #1e293b;
  line-height: 1.6;
  margin: 0;
}

.medicine-section {
  margin-bottom: 8px;
}

.medicine-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.medicine-card {
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.medicine-header {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  border-bottom: 1px solid #f1f5f9;
  background: #fafafa;
}

.medicine-index {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
}

.medicine-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.medicine-name {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.medicine-spec {
  font-size: 12px;
  color: #94a3b8;
}

.medicine-quantity {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  padding: 8px 16px;
  background: #eff6ff;
  border-radius: 10px;
}

.qty-number {
  font-size: 20px;
  font-weight: 700;
  color: #3b82f6;
}

.qty-unit {
  font-size: 12px;
  color: #94a3b8;
}

.medicine-details {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.detail-row.highlight {
  padding: 10px;
  background: #fffbeb;
  border-radius: 8px;
}

.detail-label {
  font-size: 13px;
  color: #94a3b8;
  flex-shrink: 0;
  min-width: 40px;
}

.detail-value {
  font-size: 13px;
  color: #334155;
  line-height: 1.5;
}

.detail-row.highlight .detail-value {
  color: #92400e;
  font-weight: 500;
}

.medicine-price {
  padding: 14px 20px;
  background: #f8fafc;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 24px;
  border-top: 1px solid #f1f5f9;
}

.price-item {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.price-item.subtotal {
  padding-left: 16px;
  border-left: 1px solid #e2e8f0;
}

.price-label {
  font-size: 13px;
  color: #94a3b8;
}

.price-value {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}

.price-item.subtotal .price-value {
  color: #ef4444;
  font-size: 16px;
}

.total-box {
  margin-top: 20px;
  background: #ffffff;
  border-radius: 16px;
  padding: 20px 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  display: flex;
  justify-content: flex-end;
  border-top: 3px solid #3b82f6;
}

.total-content {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.total-label {
  font-size: 15px;
  color: #64748b;
}

.total-amount {
  font-size: 28px;
  font-weight: 700;
  color: #ef4444;
}

.remark-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border-left: 4px solid #f59e0b;
}

.remark-text {
  font-size: 14px;
  color: #334155;
  line-height: 1.6;
  margin: 0;
}

.tips-section {
  margin-bottom: 8px;
}

.tips-card {
  background: #eff6ff;
  border-radius: 16px;
  padding: 24px;
  border: 1px solid #bfdbfe;
}

.tips-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.tips-icon-wrapper {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tips-title {
  font-size: 15px;
  font-weight: 600;
  color: #1e3a8a;
}

.tips-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tips-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.tips-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #3b82f6;
  margin-top: 7px;
  flex-shrink: 0;
}

.tips-item span:last-child {
  font-size: 13px;
  color: #374151;
  line-height: 1.6;
}

.cancelled-card {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.cancelled-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: #fef2f2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cancelled-content {
  flex: 1;
}

.cancelled-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 8px 0;
}

.cancelled-reason {
  font-size: 14px;
  color: #64748b;
  line-height: 1.6;
  margin: 0;
}

.loading-section {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;
}

.loading-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.loading-text {
  font-size: 14px;
  color: #94a3b8;
}

.prescription-footer {
  padding: 24px;
  text-align: center;
  border-top: 1px solid #f1f5f9;
  background: #ffffff;
}

.footer-text {
  font-size: 12px;
  color: #94a3b8;
  margin: 0;
}

@media (max-width: 992px) {
  .prescription-main {
    padding: 24px 20px;
  }

  .info-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .prescription-header {
    height: auto;
    padding: 16px 20px;
    flex-direction: column;
    gap: 16px;
  }

  .header-left {
    width: 100%;
    justify-content: center;
  }

  .header-right {
    width: 100%;
    justify-content: space-between;
  }

  .logo-title {
    font-size: 18px;
  }

  .prescription-main {
    padding: 20px 16px;
  }

  .page-title {
    font-size: 22px;
  }

  .page-desc {
    font-size: 13px;
  }

  .card-top {
    padding: 16px;
  }

  .status-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .create-time {
    align-self: flex-start;
  }

  .status-actions {
    padding: 14px 16px;
  }

  .action-card {
    flex-direction: column;
    text-align: center;
    padding: 20px;
  }

  .action-buttons {
    width: 100%;
  }

  .action-btn {
    width: 100%;
    justify-content: center;
  }

  .info-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .info-card {
    padding: 16px;
  }

  .diagnosis-box {
    padding: 12px;
  }

  .medicine-header {
    flex-wrap: wrap;
    padding: 16px;
  }

  .medicine-info {
    flex: 1 1 100%;
    order: 3;
    margin-top: 8px;
  }

  .medicine-quantity {
    order: 2;
  }

  .medicine-details {
    padding: 12px 16px;
  }

  .medicine-price {
    flex-direction: column;
    align-items: flex-end;
    gap: 10px;
    padding: 12px 16px;
  }

  .price-item.subtotal {
    border-left: none;
    padding-left: 0;
  }

  .total-box {
    justify-content: center;
    padding: 16px;
  }

  .total-amount {
    font-size: 24px;
  }

  .remark-card {
    padding: 16px;
  }

  .tips-card {
    padding: 16px;
  }

  .cancelled-card {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .header-right {
    flex-direction: column;
    gap: 12px;
  }

  .user-info {
    width: 100%;
    justify-content: center;
  }

  .logout-btn {
    width: 100%;
  }

  .medicine-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .medicine-quantity {
    width: 100%;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
  }

  .qty-number {
    font-size: 16px;
  }
}
</style>
