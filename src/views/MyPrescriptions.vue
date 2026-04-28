<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  ArrowLeft,
  Search,
  Document,
  View,
  Clock,
  User,
  Location,
  UserFilled,
  ArrowRight,
  CircleCheck,
  ShoppingCart
} from '@element-plus/icons-vue'
import { getUserInfo, logout } from '../utils/auth'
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

const handleLogout = () => {
  logout()
  router.push('/login')
}

onMounted(() => {
  // 数据已通过 computed 自动加载
})
</script>

<template>
  <div class="prescriptions-container">
    <header class="prescriptions-header">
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

    <main class="prescriptions-main">
      <div class="page-header-section">
        <div class="back-wrapper" @click="handleBack">
          <div class="back-icon-wrapper">
            <el-icon :size="18" color="#3b82f6">
              <ArrowLeft />
            </el-icon>
          </div>
          <span class="back-text">返回首页</span>
        </div>
        <div class="page-title-wrapper">
          <h1 class="page-title">我的药方</h1>
          <p class="page-desc">查看医生为您开具的所有电子处方</p>
        </div>
      </div>

      <section class="filter-section">
        <div class="filter-card">
          <div class="filter-content">
            <div class="search-wrapper">
              <el-icon :size="18" color="#94a3b8" class="search-icon">
                <Search />
              </el-icon>
              <input
                v-model="searchKeyword"
                placeholder="搜索处方号、医生姓名、诊断..."
                class="search-input"
                @keyup.enter="currentPage = 1"
              />
            </div>
            <select
              v-model="statusFilter"
              class="status-select"
              @change="currentPage = 1"
            >
              <option value="">全部状态</option>
              <option
                v-for="option in prescriptionStatusOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </option>
            </select>
          </div>
        </div>
      </section>

      <section v-if="filteredPrescriptions.length > 0" class="prescriptions-list-section">
        <div class="list-header">
          <span class="list-title">处方列表</span>
          <span class="list-count">共 {{ filteredPrescriptions.length }} 条记录</span>
        </div>
        
        <div class="prescriptions-grid">
          <div
            v-for="prescription in paginatedPrescriptions"
            :key="prescription.id"
            class="prescription-card"
            @click="viewDetail(prescription)"
          >
            <div class="card-top" :style="{ borderLeftColor: getStatusConfig(prescription.status).color }">
              <div class="prescription-header">
                <div class="prescription-left">
                  <div class="prescription-no-wrapper">
                    <el-icon :size="16" color="#3b82f6" class="prescription-icon">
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
                  <span>{{ formatDate(prescription.createTime) }}</span>
                </div>
              </div>
            </div>

            <div class="card-body">
              <div class="info-row">
                <div class="info-item">
                  <div class="info-icon-wrapper" style="background: #eff6ff;">
                    <el-icon :size="14" color="#3b82f6">
                      <UserFilled />
                    </el-icon>
                  </div>
                  <div class="info-content">
                    <span class="info-label">医生</span>
                    <span class="info-value">{{ prescription.doctorName }}</span>
                  </div>
                </div>
                <div class="info-item">
                  <div class="info-icon-wrapper" style="background: #ecfdf5;">
                    <el-icon :size="14" color="#10b981">
                      <Location />
                    </el-icon>
                  </div>
                  <div class="info-content">
                    <span class="info-label">科室</span>
                    <span class="info-value">{{ prescription.departmentName }}</span>
                  </div>
                </div>
              </div>

              <div class="diagnosis-section">
                <span class="diagnosis-label">诊断</span>
                <span class="diagnosis-text">{{ prescription.diagnosis }}</span>
              </div>

              <div class="medicine-section">
                <div class="medicine-header-row">
                  <span class="medicine-label">药品清单</span>
                  <span class="medicine-count">{{ prescription.medicines.length }} 种药品</span>
                </div>
                <div class="medicine-summary-row">
                  <div class="medicine-summary">
                    <el-icon :size="14" color="#f59e0b">
                      <Document />
                    </el-icon>
                    <span class="summary-text">{{ getMedicineSummary(prescription.medicines) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="card-footer">
              <div class="amount-wrapper">
                <span class="amount-label">处方金额</span>
                <span class="amount-value">¥{{ prescription.totalAmount.toFixed(2) }}</span>
              </div>
              <div class="detail-link">
                <span>查看详情</span>
                <el-icon :size="14" color="#3b82f6">
                  <ArrowRight />
                </el-icon>
              </div>
            </div>
          </div>
        </div>

        <div v-if="totalCount > pageSize" class="pagination-wrapper">
          <div class="pagination-info">
            显示第 <span class="highlight">{{ (currentPage - 1) * pageSize + 1 }}</span> - 
            <span class="highlight">{{ Math.min(currentPage * pageSize, totalCount) }}</span> 条，
            共 <span class="highlight">{{ totalCount }}</span> 条记录
          </div>
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50]"
            :total="totalCount"
            layout="prev, pager, next"
            background
            small
          />
        </div>
      </section>

      <section v-else class="empty-section">
        <div class="empty-card">
          <div class="empty-icon-wrapper">
            <el-icon :size="64" color="#cbd5e1">
              <Document />
            </el-icon>
          </div>
          <h3 class="empty-title">暂无药方记录</h3>
          <p class="empty-desc">您还没有收到医生开具的电子处方</p>
          <p class="empty-hint">就诊后医生会为您开具电子处方，您可以在此查看</p>
          <button class="empty-btn" @click="goToPharmacy">
            <el-icon :size="16">
              <ShoppingCart />
            </el-icon>
            前往在线药房
          </button>
        </div>
      </section>
    </main>

    <footer class="prescriptions-footer">
      <p class="footer-text">© 2026 智慧医院管理系统 - 为您的健康保驾护航</p>
    </footer>
  </div>
</template>

<style scoped>
.prescriptions-container {
  width: 100vw;
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
}

.prescriptions-header {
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

.prescriptions-main {
  flex: 1;
  padding: 32px;
  max-width: 1200px;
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

.filter-section {
  margin-bottom: 32px;
}

.filter-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 20px 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.filter-content {
  display: flex;
  gap: 16px;
  align-items: center;
}

.search-wrapper {
  flex: 1;
  max-width: 500px;
  display: flex;
  align-items: center;
  background: #f8fafc;
  border-radius: 10px;
  padding: 12px 16px;
  border: 1px solid #e2e8f0;
  transition: all 0.2s ease;
}

.search-wrapper:focus-within {
  border-color: #3b82f6;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.search-icon {
  flex-shrink: 0;
  margin-right: 10px;
}

.search-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #1e293b;
  outline: none;
  padding: 0;
}

.search-input::placeholder {
  color: #94a3b8;
}

.status-select {
  padding: 12px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
  font-size: 14px;
  color: #1e293b;
  cursor: pointer;
  outline: none;
  min-width: 140px;
  transition: all 0.2s ease;
}

.status-select:focus {
  border-color: #3b82f6;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.prescriptions-list-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.list-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 10px;
}

.list-count {
  font-size: 13px;
  color: #94a3b8;
}

.prescriptions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.prescription-card {
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid transparent;
  display: flex;
  flex-direction: column;
}

.prescription-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.06);
  border-color: #e2e8f0;
}

.card-top {
  padding: 20px 24px;
  border-left: 4px solid #3b82f6;
  background: #fafafa;
}

.prescription-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
}

.prescription-left {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.prescription-no-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.prescription-icon {
  flex-shrink: 0;
}

.prescription-no {
  font-size: 16px;
  font-weight: 700;
  color: #1e293b;
}

.status-tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  width: fit-content;
}

.create-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #94a3b8;
  flex-shrink: 0;
}

.card-body {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
}

.info-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.info-icon-wrapper {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.info-content {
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

.diagnosis-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 10px;
}

.diagnosis-label {
  font-size: 12px;
  color: #94a3b8;
}

.diagnosis-text {
  font-size: 14px;
  color: #1e293b;
  line-height: 1.6;
}

.medicine-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.medicine-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.medicine-label {
  font-size: 13px;
  font-weight: 500;
  color: #475569;
}

.medicine-count {
  font-size: 12px;
  color: #94a3b8;
  background: #f1f5f9;
  padding: 2px 8px;
  border-radius: 12px;
}

.medicine-summary-row {
  padding: 12px;
  background: #fffbeb;
  border-radius: 10px;
  border: 1px solid #fef3c7;
}

.medicine-summary {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.summary-text {
  font-size: 13px;
  color: #92400e;
  line-height: 1.5;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-top: 1px solid #f1f5f9;
  background: #fafafa;
}

.amount-wrapper {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.amount-label {
  font-size: 13px;
  color: #94a3b8;
}

.amount-value {
  font-size: 20px;
  font-weight: 700;
  color: #ef4444;
}

.detail-link {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #3b82f6;
  font-weight: 500;
}

.pagination-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #ffffff;
  border-radius: 16px;
  margin-top: 8px;
}

.pagination-info {
  font-size: 13px;
  color: #64748b;
}

.pagination-info .highlight {
  font-weight: 600;
  color: #3b82f6;
}

.empty-section {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 0;
}

.empty-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 48px 32px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  max-width: 400px;
  width: 100%;
}

.empty-icon-wrapper {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 12px 0;
}

.empty-desc {
  font-size: 14px;
  color: #64748b;
  margin: 0 0 8px 0;
}

.empty-hint {
  font-size: 13px;
  color: #94a3b8;
  margin: 0 0 24px 0;
}

.empty-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.empty-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(59, 130, 246, 0.3);
}

.prescriptions-footer {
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
  .prescriptions-main {
    padding: 24px 20px;
  }

  .prescriptions-grid {
    grid-template-columns: 1fr;
  }

  .filter-content {
    flex-direction: column;
  }

  .search-wrapper {
    max-width: 100%;
    width: 100%;
    box-sizing: border-box;
  }

  .status-select {
    width: 100%;
    min-width: auto;
  }
}

@media (max-width: 768px) {
  .prescriptions-header {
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

  .prescriptions-main {
    padding: 20px 16px;
  }

  .page-title {
    font-size: 22px;
  }

  .page-desc {
    font-size: 13px;
  }

  .filter-card {
    padding: 16px;
  }

  .card-top {
    padding: 16px;
  }

  .card-body {
    padding: 16px;
  }

  .card-footer {
    padding: 14px 16px;
  }

  .info-row {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .prescription-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .create-time {
    align-self: flex-start;
  }

  .pagination-wrapper {
    flex-direction: column;
    gap: 12px;
  }

  .empty-card {
    padding: 32px 20px;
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

  .card-footer {
    flex-direction: column;
    gap: 12px;
  }

  .detail-link {
    width: 100%;
    justify-content: center;
    padding: 10px;
    background: #eff6ff;
    border-radius: 10px;
  }
}
</style>
