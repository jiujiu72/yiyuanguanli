<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  List, 
  Search, 
  Download, 
  Refresh, 
  View,
  Clock,
  CheckCircle,
  CloseCircle,
  UserFilled
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getOperationLogs, 
  getLogStatistics,
  exportLogs,
  actionTypeOptions,
  moduleTypeOptions,
  statusOptions
} from '../../../utils/operationLogsData'

const loading = ref(false)
const logs = ref([])
const statistics = ref({})
const detailDialogVisible = ref(false)
const currentLog = ref(null)

const searchKeyword = ref('')
const actionTypeFilter = ref('')
const moduleTypeFilter = ref('')
const statusFilter = ref('')
const dateRange = ref([])

const currentPage = ref(1)
const pageSize = ref(15)

const loadData = () => {
  loading.value = true
  setTimeout(() => {
    logs.value = getOperationLogs()
    statistics.value = getLogStatistics()
    loading.value = false
  }, 300)
}

const filteredLogs = computed(() => {
  let result = [...logs.value]
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(log => 
      log.operatorName.toLowerCase().includes(keyword) ||
      log.operatorUsername.toLowerCase().includes(keyword) ||
      log.detail.toLowerCase().includes(keyword) ||
      log.ip.includes(keyword)
    )
  }
  
  if (actionTypeFilter.value) {
    result = result.filter(log => log.actionId === actionTypeFilter.value)
  }
  
  if (moduleTypeFilter.value) {
    result = result.filter(log => log.moduleId === moduleTypeFilter.value)
  }
  
  if (statusFilter.value) {
    result = result.filter(log => log.status === statusFilter.value)
  }
  
  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = new Date(dateRange.value[0])
    const endDate = new Date(dateRange.value[1])
    endDate.setHours(23, 59, 59, 999)
    
    result = result.filter(log => {
      const logDate = new Date(log.createTime)
      return logDate >= startDate && logDate <= endDate
    })
  }
  
  return result
})

const paginatedLogs = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredLogs.value.slice(start, end)
})

const totalLogs = computed(() => filteredLogs.value.length)

const handleViewDetail = (log) => {
  currentLog.value = { ...log }
  detailDialogVisible.value = true
}

const handleRefresh = () => {
  loadData()
  ElMessage.success('数据已刷新')
}

const handleExport = () => {
  if (filteredLogs.value.length === 0) {
    ElMessage.warning('没有可导出的日志')
    return
  }
  
  ElMessageBox.confirm(
    `确定要导出 ${filteredLogs.value.length} 条日志记录吗？`,
    '导出确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    const exportedCount = exportLogs(filteredLogs.value)
    ElMessage.success(`成功导出 ${exportedCount} 条日志记录`)
  }).catch(() => {})
}

const handleReset = () => {
  searchKeyword.value = ''
  actionTypeFilter.value = ''
  moduleTypeFilter.value = ''
  statusFilter.value = ''
  dateRange.value = []
  currentPage.value = 1
}

const getActionTagType = (type) => {
  const typeMap = {
    success: 'success',
    primary: 'primary',
    danger: 'danger',
    info: 'info',
    warning: 'warning'
  }
  return typeMap[type] || 'info'
}

const getStatusTag = (status) => {
  if (status === 'success') {
    return { type: 'success', text: '成功', icon: CheckCircle }
  }
  return { type: 'danger', text: '失败', icon: CloseCircle }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="operation-logs-container">
    <div class="header">
      <div class="header-left">
        <h1 class="page-title">操作日志</h1>
        <p class="page-desc">系统操作日志审计与查询</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="handleExport">
          <el-icon><Download /></el-icon>
          导出日志
        </el-button>
        <el-button @click="handleRefresh" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card today">
        <div class="stat-icon">
          <el-icon :size="24"><Clock /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ statistics.todayCount }}</div>
          <div class="stat-label">今日操作</div>
          <div class="stat-detail">
            成功 {{ statistics.todaySuccessCount }} / 失败 {{ statistics.todayFailedCount }}
          </div>
        </div>
      </div>
      <div class="stat-card yesterday">
        <div class="stat-icon">
          <el-icon :size="24"><List /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ statistics.yesterdayCount }}</div>
          <div class="stat-label">昨日操作</div>
          <div class="stat-detail">
            环比 {{ statistics.todayCount > statistics.yesterdayCount ? '+' : '' }}
            {{ statistics.yesterdayCount > 0 ? 
              (((statistics.todayCount - statistics.yesterdayCount) / statistics.yesterdayCount * 100).toFixed(1)) : 0 }}%
          </div>
        </div>
      </div>
      <div class="stat-card week">
        <div class="stat-icon">
          <el-icon :size="24"><UserFilled /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ statistics.uniqueUsers }}</div>
          <div class="stat-label">活跃用户</div>
          <div class="stat-detail">
            过去30天内的操作用户数
          </div>
        </div>
      </div>
      <div class="stat-card total">
        <div class="stat-icon">
          <el-icon :size="24"><CheckCircle /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ statistics.avgResponseTime }}ms</div>
          <div class="stat-label">平均响应</div>
          <div class="stat-detail">
            总日志数 {{ statistics.totalCount }} 条
          </div>
        </div>
      </div>
    </div>
    
    <el-card class="filter-card">
      <el-form :inline="true" :model="{}" class="filter-form">
        <el-form-item label="搜索">
          <el-input 
            v-model="searchKeyword" 
            placeholder="操作人、详情、IP..." 
            clearable
            style="width: 200px"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="操作类型">
          <el-select v-model="actionTypeFilter" placeholder="全部操作" clearable style="width: 120px">
            <el-option 
              v-for="option in actionTypeOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="模块">
          <el-select v-model="moduleTypeFilter" placeholder="全部模块" clearable style="width: 130px">
            <el-option 
              v-for="option in moduleTypeOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width: 100px">
            <el-option 
              v-for="option in statusOptions" 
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
    
    <el-card class="logs-card">
      <div class="table-header">
        <span class="table-title">日志列表</span>
        <span class="table-count">共 {{ totalLogs }} 条记录</span>
      </div>
      
      <el-table 
        :data="paginatedLogs" 
        v-loading="loading" 
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="70">
          <template #default="{ row }">
            <el-tag type="info" size="small">#{{ row.id }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operatorName" label="操作人" width="100">
          <template #default="{ row }">
            <div class="operator-info">
              <el-avatar :size="24" style="background: #409eff; font-size: 12px">
                {{ row.operatorName.charAt(0) }}
              </el-avatar>
              <div class="operator-detail">
                <div class="operator-name">{{ row.operatorName }}</div>
                <div class="operator-username">{{ row.operatorUsername }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="actionName" label="操作类型" width="90">
          <template #default="{ row }">
            <el-tag :type="getActionTagType(row.actionType)" size="small">
              {{ row.actionName }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="moduleName" label="模块" width="110" />
        <el-table-column prop="detail" label="操作详情" min-width="200" show-overflow-tooltip />
        <el-table-column prop="ip" label="IP地址" width="130">
          <template #default="{ row }">
            <el-tag type="info" size="small">{{ row.ip }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status).type" size="small">
              <el-icon class="status-icon">
                <component :is="getStatusTag(row.status).icon" />
              </el-icon>
              {{ getStatusTag(row.status).text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="responseTime" label="响应时间" width="90">
          <template #default="{ row }">
            <span :class="row.responseTime > 300 ? 'slow-response' : ''">
              {{ row.responseTime }}ms
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="操作时间" width="160" />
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
          :total="totalLogs"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>
    
    <el-dialog 
      v-model="detailDialogVisible" 
      title="操作日志详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="日志ID" :span="1">
          <el-tag type="info">#{{ currentLog?.id }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作时间" :span="1">
          {{ currentLog?.createTime }}
        </el-descriptions-item>
        
        <el-descriptions-item label="操作人" :span="1">
          <div class="detail-operator">
            <el-avatar :size="32" style="background: #409eff">
              {{ currentLog?.operatorName?.charAt(0) }}
            </el-avatar>
            <div class="detail-operator-info">
              <div class="detail-operator-name">{{ currentLog?.operatorName }}</div>
              <div class="detail-operator-username">{{ currentLog?.operatorUsername }}</div>
            </div>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="IP地址" :span="1">
          {{ currentLog?.ip }}
        </el-descriptions-item>
        
        <el-descriptions-item label="操作类型" :span="1">
          <el-tag :type="getActionTagType(currentLog?.actionType)" size="small">
            {{ currentLog?.actionName }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="操作模块" :span="1">
          <el-tag type="info" size="small">{{ currentLog?.moduleName }}</el-tag>
        </el-descriptions-item>
        
        <el-descriptions-item label="请求方式" :span="1">
          <el-tag :type="currentLog?.requestMethod === 'GET' ? 'info' : 'primary'" size="small">
            {{ currentLog?.requestMethod }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="响应时间" :span="1">
          <span :class="currentLog?.responseTime > 300 ? 'slow-response' : ''">
            {{ currentLog?.responseTime }}ms
          </span>
        </el-descriptions-item>
        
        <el-descriptions-item label="请求URL" :span="2">
          <code class="request-url">{{ currentLog?.requestUrl }}</code>
        </el-descriptions-item>
        
        <el-descriptions-item label="User-Agent" :span="2">
          <code class="user-agent">{{ currentLog?.userAgent }}</code>
        </el-descriptions-item>
        
        <el-descriptions-item label="操作详情" :span="2">
          <div class="detail-content">
            <p>{{ currentLog?.detail }}</p>
          </div>
        </el-descriptions-item>
        
        <el-descriptions-item label="执行状态" :span="2">
          <el-tag :type="getStatusTag(currentLog?.status).type" size="large">
            <el-icon>
              <component :is="getStatusTag(currentLog?.status).icon" />
            </el-icon>
            {{ getStatusTag(currentLog?.status).text }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.operation-logs-container {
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

.stat-card.today {
  border-left-color: #409eff;
}

.stat-card.yesterday {
  border-left-color: #67c23a;
}

.stat-card.week {
  border-left-color: #e6a23c;
}

.stat-card.total {
  border-left-color: #909399;
}

.stat-card.today .stat-icon {
  background: #ecf5ff;
  color: #409eff;
}

.stat-card.yesterday .stat-icon {
  background: #f0f9eb;
  color: #67c23a;
}

.stat-card.week .stat-icon {
  background: #fdf6ec;
  color: #e6a23c;
}

.stat-card.total .stat-icon {
  background: #f4f4f5;
  color: #909399;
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
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 4px;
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

.logs-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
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

.table-count {
  font-size: 13px;
  color: #909399;
}

.operator-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.operator-detail {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.operator-name {
  font-size: 13px;
  font-weight: 500;
  color: #303133;
}

.operator-username {
  font-size: 11px;
  color: #909399;
}

.status-icon {
  margin-right: 4px;
}

.slow-response {
  color: #f56c6c;
  font-weight: 500;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.detail-operator {
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-operator-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.detail-operator-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.detail-operator-username {
  font-size: 12px;
  color: #909399;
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

.detail-content p {
  margin: 0;
  color: #606266;
  line-height: 1.6;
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
}
</style>
