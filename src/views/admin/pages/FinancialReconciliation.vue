<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  Money, 
  Download, 
  Refresh, 
  Search,
  View,
  Check,
  Edit,
  Document,
  TrendCharts,
  ArrowUp,
  ArrowDown
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getFinancialRecords,
  getReconciliationDaily,
  getFinancialStatistics,
  paymentTypeOptions,
  transTypeOptions,
  recordTypeOptions,
  statusOptions,
  reconciliationStatusOptions,
  formatCurrency,
  getStatusTag,
  getReconciliationStatusTag,
  exportFinancialRecords
} from '../../../utils/financialData'

const activeTab = ref('records')
const loading = ref(false)
const records = ref([])
const reconciliationRecords = ref([])
const statistics = ref({})

const searchKeyword = ref('')
const paymentTypeFilter = ref('')
const transTypeFilter = ref('')
const recordTypeFilter = ref('')
const statusFilter = ref('')
const reconciliationStatusFilter = ref('')
const dateRange = ref([])

const currentPage = ref(1)
const pageSize = ref(15)

const detailDialogVisible = ref(false)
const currentRecord = ref(null)
const reconciliationDetailVisible = ref(false)
const currentReconciliation = ref(null)

const loadData = () => {
  loading.value = true
  setTimeout(() => {
    records.value = getFinancialRecords()
    reconciliationRecords.value = getReconciliationDaily()
    statistics.value = getFinancialStatistics()
    loading.value = false
  }, 300)
}

const filteredRecords = computed(() => {
  let result = [...records.value]
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(r => 
      r.id.toLowerCase().includes(keyword) ||
      r.orderNo.toLowerCase().includes(keyword) ||
      r.doctorName.toLowerCase().includes(keyword) ||
      r.patientName.toLowerCase().includes(keyword) ||
      r.patientPhone.includes(keyword) ||
      r.remark.toLowerCase().includes(keyword)
    )
  }
  
  if (paymentTypeFilter.value) {
    result = result.filter(r => r.paymentType === paymentTypeFilter.value)
  }
  
  if (transTypeFilter.value) {
    result = result.filter(r => r.transType === transTypeFilter.value)
  }
  
  if (recordTypeFilter.value) {
    result = result.filter(r => r.type === recordTypeFilter.value)
  }
  
  if (statusFilter.value) {
    result = result.filter(r => r.status === statusFilter.value)
  }
  
  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = new Date(dateRange.value[0])
    const endDate = new Date(dateRange.value[1])
    endDate.setHours(23, 59, 59, 999)
    
    result = result.filter(r => {
      const logDate = new Date(r.createTime)
      return logDate >= startDate && logDate <= endDate
    })
  }
  
  return result
})

const filteredReconciliation = computed(() => {
  let result = [...reconciliationRecords.value]
  
  if (reconciliationStatusFilter.value) {
    result = result.filter(r => r.status === reconciliationStatusFilter.value)
  }
  
  if (dateRange.value && dateRange.value.length === 2) {
    result = result.filter(r => 
      r.date >= dateRange.value[0] && r.date <= dateRange.value[1]
    )
  }
  
  return result
})

const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredRecords.value.slice(start, end)
})

const paginatedReconciliation = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredReconciliation.value.slice(start, end)
})

const totalRecords = computed(() => filteredRecords.value.length)
const totalReconciliation = computed(() => filteredReconciliation.value.length)

const currentIncome = computed(() => {
  return filteredRecords.value
    .filter(r => r.transType === 'income')
    .reduce((sum, r) => sum + r.amount, 0)
})

const currentExpense = computed(() => {
  return filteredRecords.value
    .filter(r => r.transType === 'expense')
    .reduce((sum, r) => sum + Math.abs(r.amount), 0)
})

const handleViewDetail = (record) => {
  currentRecord.value = { ...record }
  detailDialogVisible.value = true
}

const handleViewReconciliation = (record) => {
  currentReconciliation.value = { ...record }
  reconciliationDetailVisible.value = true
}

const handleRefresh = () => {
  loadData()
  ElMessage.success('数据已刷新')
}

const handleExport = () => {
  if (filteredRecords.value.length === 0) {
    ElMessage.warning('没有可导出的记录')
    return
  }
  
  ElMessageBox.confirm(
    `确定要导出 ${filteredRecords.value.length} 条财务记录吗？`,
    '导出确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    const exportedCount = exportFinancialRecords(filteredRecords.value)
    ElMessage.success(`成功导出 ${exportedCount} 条记录`)
  }).catch(() => {})
}

const handleReset = () => {
  searchKeyword.value = ''
  paymentTypeFilter.value = ''
  transTypeFilter.value = ''
  recordTypeFilter.value = ''
  statusFilter.value = ''
  reconciliationStatusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
}

const handleReconcile = (record) => {
  ElMessageBox.confirm(
    `确定要对 ${record.date} 的账目进行对账吗？`,
    '对账确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    record.status = 'reconciled'
    record.reconciledAt = new Date().toLocaleString('zh-CN').replace(/\//g, '-')
    record.reconciledBy = '当前管理员'
    ElMessage.success('对账成功')
  }).catch(() => {})
}

const handleBatchReconcile = () => {
  const pendingRecords = filteredReconciliation.value.filter(r => r.status === 'pending')
  if (pendingRecords.length === 0) {
    ElMessage.warning('没有待对账的记录')
    return
  }
  
  ElMessageBox.confirm(
    `确定要对账 ${pendingRecords.length} 条待对账记录吗？`,
    '批量对账确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    pendingRecords.forEach(r => {
      r.status = 'reconciled'
      r.reconciledAt = new Date().toLocaleString('zh-CN').replace(/\//g, '-')
      r.reconciledBy = '当前管理员'
    })
    ElMessage.success(`成功对账 ${pendingRecords.length} 条记录`)
  }).catch(() => {})
}

const getPaymentIconColor = (type) => {
  const colorMap = {
    wechat: '#07C160',
    alipay: '#1677FF',
    cash: '#E6A23C',
    card: '#409EFF',
    insurance: '#67C23A'
  }
  return colorMap[type] || '#909399'
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="financial-container">
    <div class="header">
      <div class="header-left">
        <h1 class="page-title">财务对账</h1>
        <p class="page-desc">财务记录管理与对账审核</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="handleExport">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
        <el-button @click="handleRefresh" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card income">
        <div class="stat-icon">
          <el-icon :size="24"><ArrowUp /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value income">{{ formatCurrency(statistics.today?.income || 0) }}</div>
          <div class="stat-label">今日收入</div>
          <div class="stat-detail">
            本月收入 {{ formatCurrency(statistics.month?.income || 0) }}
          </div>
        </div>
      </div>
      <div class="stat-card expense">
        <div class="stat-icon">
          <el-icon :size="24"><ArrowDown /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value expense">{{ formatCurrency(statistics.today?.expense || 0) }}</div>
          <div class="stat-label">今日支出</div>
          <div class="stat-detail">
            本月支出 {{ formatCurrency(statistics.month?.expense || 0) }}
          </div>
        </div>
      </div>
      <div class="stat-card net">
        <div class="stat-icon">
          <el-icon :size="24"><TrendCharts /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value" :class="(statistics.today?.net || 0) >= 0 ? 'income' : 'expense'">
            {{ formatCurrency(statistics.today?.net || 0) }}
          </div>
          <div class="stat-label">今日净利润</div>
          <div class="stat-detail">
            本月净利润 {{ formatCurrency(statistics.month?.net || 0) }}
          </div>
        </div>
      </div>
      <div class="stat-card pending">
        <div class="stat-icon">
          <el-icon :size="24"><Document /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ statistics.pendingReconciliation || 0 }}</div>
          <div class="stat-label">待对账</div>
          <div class="stat-detail">
            审核中 {{ statistics.reviewingReconciliation || 0 }} 条
          </div>
        </div>
      </div>
    </div>
    
    <el-card class="filter-card">
      <el-form :inline="true" :model="{}" class="filter-form">
        <el-form-item label="搜索">
          <el-input 
            v-model="searchKeyword" 
            placeholder="订单号、医生、患者、手机号..." 
            clearable
            style="width: 220px"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="交易类型" v-if="activeTab === 'records'">
          <el-select v-model="transTypeFilter" placeholder="全部类型" clearable style="width: 100px">
            <el-option 
              v-for="option in transTypeOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="支付方式" v-if="activeTab === 'records'">
          <el-select v-model="paymentTypeFilter" placeholder="全部方式" clearable style="width: 110px">
            <el-option 
              v-for="option in paymentTypeOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="业务类型" v-if="activeTab === 'records'">
          <el-select v-model="recordTypeFilter" placeholder="全部类型" clearable style="width: 120px">
            <el-option 
              v-for="option in recordTypeOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" v-if="activeTab === 'records'">
          <el-select 
            v-model="statusFilter" 
            placeholder="全部状态" 
            clearable 
            style="width: 100px"
          >
            <el-option 
              v-for="option in statusOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" v-else>
          <el-select 
            v-model="reconciliationStatusFilter" 
            placeholder="全部状态" 
            clearable 
            style="width: 100px"
          >
            <el-option 
              v-for="option in reconciliationStatusOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="currentPage = 1">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-card class="main-card">
      <el-tabs v-model="activeTab" class="main-tabs">
        <el-tab-pane label="财务记录" name="records">
          <div class="tab-content">
            <div class="table-header">
              <span class="table-title">交易记录列表</span>
              <div class="table-stats">
                <span class="stat-item">
                  <span class="label">筛选结果：</span>
                  <span class="value income">收入 {{ formatCurrency(currentIncome) }}</span>
                  <span class="value expense">支出 {{ formatCurrency(currentExpense) }}</span>
                </span>
                <span class="count">共 {{ totalRecords }} 条记录</span>
              </div>
            </div>
            
            <el-table 
              :data="paginatedRecords" 
              v-loading="loading" 
              stripe
              style="width: 100%"
            >
              <el-table-column prop="id" label="交易ID" width="120">
                <template #default="{ row }">
                  <el-tag type="info" size="small">{{ row.id }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="orderNo" label="订单号" width="130" />
              <el-table-column prop="typeName" label="业务类型" width="100">
                <template #default="{ row }">
                  <el-tag type="info" size="small">{{ row.typeName }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="amount" label="金额" width="110">
                <template #default="{ row }">
                  <span :class="row.transType === 'income' ? 'income-amount' : 'expense-amount'">
                    {{ row.transType === 'income' ? '+' : '' }}{{ formatCurrency(row.amount) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="paymentTypeName" label="支付方式" width="100">
                <template #default="{ row }">
                  <div class="payment-type">
                    <el-avatar 
                      :size="20" 
                      :style="{ backgroundColor: getPaymentIconColor(row.paymentType) }"
                    >
                      {{ row.paymentIcon }}
                    </el-avatar>
                    <span>{{ row.paymentTypeName }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="doctorName" label="医生" width="80" />
              <el-table-column prop="patientName" label="患者" width="80" />
              <el-table-column prop="status" label="状态" width="90">
                <template #default="{ row }">
                  <el-tag :type="getStatusTag(row.status).type" size="small">
                    {{ getStatusTag(row.status).text }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="交易时间" width="160" />
              <el-table-column label="操作" width="70" fixed="right">
                <template #default="{ row }">
                  <el-button 
                    type="primary" 
                    text 
                    size="small"
                    @click="handleViewDetail(row)"
                  >
                    <el-icon><View /></el-icon>
                    详情
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <div class="pagination-wrapper">
              <el-pagination
                v-model:current-page="currentPage"
                v-model:page-size="pageSize"
                :page-sizes="[15, 30, 50, 100]"
                :total="totalRecords"
                layout="total, sizes, prev, pager, next, jumper"
              />
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="对账管理" name="reconciliation">
          <div class="tab-content">
            <div class="table-header">
              <span class="table-title">每日对账列表</span>
              <el-button type="primary" @click="handleBatchReconcile">
                <el-icon><Check /></el-icon>
                批量对账
              </el-button>
            </div>
            
            <el-table 
              :data="paginatedReconciliation" 
              v-loading="loading" 
              stripe
              style="width: 100%"
            >
              <el-table-column prop="date" label="日期" width="120">
                <template #default="{ row }">
                  <div class="date-info">
                    <span class="date">{{ row.date }}</span>
                    <span class="weekday">{{ row.dateWeekday }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="appointmentIncome" label="预约收入" width="100">
                <template #default="{ row }">
                  <span class="income-amount">{{ formatCurrency(row.appointmentIncome) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="consultationIncome" label="问诊收入" width="100">
                <template #default="{ row }">
                  <span class="income-amount">{{ formatCurrency(row.consultationIncome) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="productIncome" label="产品收入" width="100">
                <template #default="{ row }">
                  <span class="income-amount">{{ formatCurrency(row.productIncome) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="totalIncome" label="总收入" width="110">
                <template #default="{ row }">
                  <span class="income-amount strong">{{ formatCurrency(row.totalIncome) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="totalExpense" label="总支出" width="110">
                <template #default="{ row }">
                  <span class="expense-amount strong">{{ formatCurrency(row.totalExpense) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="netProfit" label="净利润" width="110">
                <template #default="{ row }">
                  <span :class="row.netProfit >= 0 ? 'income-amount strong' : 'expense-amount strong'">
                    {{ formatCurrency(row.netProfit) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="transactionCount" label="交易笔数" width="90">
                <template #default="{ row }">
                  <el-tag type="info" size="small">{{ row.transactionCount }} 笔</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="90">
                <template #default="{ row }">
                  <el-tag :type="getReconciliationStatusTag(row.status).type" size="small">
                    {{ getReconciliationStatusTag(row.status).text }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="160" fixed="right">
                <template #default="{ row }">
                  <el-button 
                    type="primary" 
                    text 
                    size="small"
                    @click="handleViewReconciliation(row)"
                  >
                    <el-icon><View /></el-icon>
                    详情
                  </el-button>
                  <el-button 
                    v-if="row.status === 'pending'"
                    type="success" 
                    text 
                    size="small"
                    @click="handleReconcile(row)"
                  >
                    <el-icon><Check /></el-icon>
                    对账
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <div class="pagination-wrapper">
              <el-pagination
                v-model:current-page="currentPage"
                v-model:page-size="pageSize"
                :page-sizes="[15, 30, 50, 100]"
                :total="totalReconciliation"
                layout="total, sizes, prev, pager, next, jumper"
              />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <el-dialog 
      v-model="detailDialogVisible" 
      title="交易记录详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="交易ID" :span="1">
          <el-tag type="info">{{ currentRecord?.id }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="订单号" :span="1">
          {{ currentRecord?.orderNo }}
        </el-descriptions-item>
        
        <el-descriptions-item label="交易类型" :span="1">
          <el-tag :type="currentRecord?.transType === 'income' ? 'success' : 'danger'" size="small">
            {{ currentRecord?.transType === 'income' ? '收入' : '支出' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="业务类型" :span="1">
          <el-tag type="info" size="small">{{ currentRecord?.typeName }}</el-tag>
        </el-descriptions-item>
        
        <el-descriptions-item label="交易金额" :span="2">
          <div class="detail-amount">
            <span :class="currentRecord?.transType === 'income' ? 'income-amount' : 'expense-amount'" style="font-size: 24px">
              {{ currentRecord?.transType === 'income' ? '+' : '' }}{{ formatCurrency(currentRecord?.amount || 0) }}
            </span>
          </div>
        </el-descriptions-item>
        
        <el-descriptions-item label="支付方式" :span="1">
          <div class="payment-type">
            <el-avatar 
              :size="24" 
              :style="{ backgroundColor: getPaymentIconColor(currentRecord?.paymentType) }"
            >
              {{ currentRecord?.paymentIcon }}
            </el-avatar>
            <span>{{ currentRecord?.paymentTypeName }}</span>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="交易状态" :span="1">
          <el-tag :type="getStatusTag(currentRecord?.status).type">
            {{ getStatusTag(currentRecord?.status).text }}
          </el-tag>
        </el-descriptions-item>
        
        <el-descriptions-item label="医生" :span="1">
          {{ currentRecord?.doctorName }}
          <span class="sub-text">({{ currentRecord?.doctorDepartment }})</span>
        </el-descriptions-item>
        <el-descriptions-item label="患者" :span="1">
          <div class="patient-info">
            <span>{{ currentRecord?.patientName }}</span>
            <span class="sub-text">{{ currentRecord?.patientPhone }}</span>
          </div>
        </el-descriptions-item>
        
        <el-descriptions-item label="创建时间" :span="1">
          {{ currentRecord?.createTime }}
        </el-descriptions-item>
        <el-descriptions-item label="完成时间" :span="1">
          {{ currentRecord?.completeTime || '-' }}
        </el-descriptions-item>
        
        <el-descriptions-item label="备注" :span="2">
          {{ currentRecord?.remark }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
    
    <el-dialog 
      v-model="reconciliationDetailVisible" 
      title="对账详情"
      width="700px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="日期" :span="1">
          <div class="date-info">
            <span class="date">{{ currentReconciliation?.date }}</span>
            <span class="weekday">{{ currentReconciliation?.dateWeekday }}</span>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="对账状态" :span="1">
          <el-tag :type="getReconciliationStatusTag(currentReconciliation?.status).type">
            {{ getReconciliationStatusTag(currentReconciliation?.status).text }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
      
      <el-divider content-position="left">收入明细</el-divider>
      <el-table :data="[]" style="margin-bottom: 20px">
        <el-table-column label="收入类型" />
        <el-table-column label="金额" width="180">
          <template #default>
            <span class="income-amount">{{ formatCurrency(0) }}</span>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="summary-grid">
        <div class="summary-item">
          <span class="label">预约挂号收入</span>
          <span class="value income-amount">{{ formatCurrency(currentReconciliation?.appointmentIncome || 0) }}</span>
        </div>
        <div class="summary-item">
          <span class="label">在线问诊收入</span>
          <span class="value income-amount">{{ formatCurrency(currentReconciliation?.consultationIncome || 0) }}</span>
        </div>
        <div class="summary-item">
          <span class="label">药品/产品收入</span>
          <span class="value income-amount">{{ formatCurrency(currentReconciliation?.productIncome || 0) }}</span>
        </div>
        <div class="summary-item total">
          <span class="label">总收入</span>
          <span class="value income-amount strong">{{ formatCurrency(currentReconciliation?.totalIncome || 0) }}</span>
        </div>
      </div>
      
      <el-divider content-position="left">支出明细</el-divider>
      
      <div class="summary-grid">
        <div class="summary-item">
          <span class="label">退款金额</span>
          <span class="value expense-amount">{{ formatCurrency(currentReconciliation?.refundExpense || 0) }}</span>
        </div>
        <div class="summary-item">
          <span class="label">平台佣金</span>
          <span class="value expense-amount">{{ formatCurrency(currentReconciliation?.commissionExpense || 0) }}</span>
        </div>
        <div class="summary-item total">
          <span class="label">总支出</span>
          <span class="value expense-amount strong">{{ formatCurrency(currentReconciliation?.totalExpense || 0) }}</span>
        </div>
        <div class="summary-item net">
          <span class="label">净利润</span>
          <span 
            class="value strong" 
            :class="(currentReconciliation?.netProfit || 0) >= 0 ? 'income-amount' : 'expense-amount'"
          >
            {{ formatCurrency(currentReconciliation?.netProfit || 0) }}
          </span>
        </div>
      </div>
      
      <el-divider content-position="left">支付渠道统计</el-divider>
      
      <div class="payment-stats">
        <div class="payment-stat-item">
          <el-tag type="success">微信支付</el-tag>
          <span class="payment-count">{{ currentReconciliation?.wechatCount || 0 }} 笔</span>
        </div>
        <div class="payment-stat-item">
          <el-tag type="primary">支付宝</el-tag>
          <span class="payment-count">{{ currentReconciliation?.alipayCount || 0 }} 笔</span>
        </div>
        <div class="payment-stat-item">
          <el-tag type="info">其他支付</el-tag>
          <span class="payment-count">{{ currentReconciliation?.otherCount || 0 }} 笔</span>
        </div>
        <div class="payment-stat-item">
          <el-tag type="warning">总计</el-tag>
          <span class="payment-count">{{ currentReconciliation?.transactionCount || 0 }} 笔</span>
        </div>
      </div>
      
      <el-divider v-if="currentReconciliation?.status === 'reconciled'" content-position="left">对账信息</el-divider>
      
      <el-descriptions :column="2" border v-if="currentReconciliation?.status === 'reconciled'">
        <el-descriptions-item label="对账时间" :span="1">
          {{ currentReconciliation?.reconciledAt }}
        </el-descriptions-item>
        <el-descriptions-item label="对账人" :span="1">
          {{ currentReconciliation?.reconciledBy }}
        </el-descriptions-item>
      </el-descriptions>
      
      <template #footer>
        <el-button 
          v-if="currentReconciliation?.status === 'pending'"
          type="primary" 
          @click="() => { handleReconcile(currentReconciliation); reconciliationDetailVisible = false; }"
        >
          <el-icon><Check /></el-icon>
          确认对账
        </el-button>
        <el-button @click="reconciliationDetailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.financial-container {
  min-height: 100vh;
  background: #f5f7fa;
}

.header {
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
  color: #303133;
  margin: 0 0 8px 0;
}

.page-desc {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.header-right {
  display: flex;
  gap: 12px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  border-left: 4px solid transparent;
}

.stat-card.income {
  border-left-color: #67c23a;
}

.stat-card.income .stat-icon {
  background: #f0f9eb;
  color: #67c23a;
}

.stat-card.expense {
  border-left-color: #f56c6c;
}

.stat-card.expense .stat-icon {
  background: #fef0f0;
  color: #f56c6c;
}

.stat-card.net {
  border-left-color: #409eff;
}

.stat-card.net .stat-icon {
  background: #ecf5ff;
  color: #409eff;
}

.stat-card.pending {
  border-left-color: #e6a23c;
}

.stat-card.pending .stat-icon {
  background: #fdf6ec;
  color: #e6a23c;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 4px;
}

.stat-value.income {
  color: #67c23a;
}

.stat-value.expense {
  color: #f56c6c;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-detail {
  font-size: 12px;
  color: #c0c4cc;
}

.filter-card {
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.main-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.main-tabs {
  padding: 0;
}

.tab-content {
  padding: 16px 0;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.table-stats {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stat-item .label {
  font-size: 13px;
  color: #909399;
}

.stat-item .value {
  font-size: 14px;
  font-weight: 600;
}

.stat-item .value.income {
  color: #67c23a;
}

.stat-item .value.expense {
  color: #f56c6c;
}

.count {
  font-size: 13px;
  color: #909399;
}

.income-amount {
  color: #67c23a;
  font-weight: 500;
}

.expense-amount {
  color: #f56c6c;
  font-weight: 500;
}

.income-amount.strong,
.expense-amount.strong {
  font-weight: 700;
}

.payment-type {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.date-info .date {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.date-info .weekday {
  font-size: 12px;
  color: #909399;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.detail-amount {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sub-text {
  color: #909399;
  font-size: 12px;
  margin-left: 4px;
}

.patient-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.summary-item.total,
.summary-item.net {
  background: #ecf5ff;
}

.summary-item .label {
  font-size: 14px;
  color: #606266;
}

.summary-item .value {
  font-size: 16px;
  font-weight: 600;
}

.payment-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.payment-stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.payment-count {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.request-url,
.user-agent {
  background: #f5f7fa;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
  color: #606266;
  word-break: break-all;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .header-right {
    width: 100%;
  }
  
  .header-right .el-button {
    flex: 1;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .filter-form {
    flex-direction: column;
  }
  
  .filter-form .el-form-item {
    width: 100%;
  }
  
  .filter-form .el-input,
  .filter-form .el-select,
  .filter-form .el-date-editor {
    width: 100% !important;
  }
  
  .summary-grid {
    grid-template-columns: 1fr;
  }
}
</style>
