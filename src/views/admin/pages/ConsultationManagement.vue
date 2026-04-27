<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, View, Edit, Delete } from '@element-plus/icons-vue'

const loading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)

const searchForm = reactive({
  keyword: '',
  status: '',
  dateRange: []
})

const tableData = ref([
  {
    id: 1,
    patientName: '张三',
    doctorName: '李医生',
    department: '内科',
    consultationType: '在线问诊',
    status: 'completed',
    amount: 50,
    createTime: '2024-04-25 09:30:00',
    description: '患者主诉头晕、头痛一周，伴有恶心症状。建议进行血压检查和血常规检查。'
  },
  {
    id: 2,
    patientName: '李四',
    doctorName: '王医生',
    department: '外科',
    consultationType: '预约挂号',
    status: 'pending',
    amount: 30,
    createTime: '2024-04-25 10:15:00',
    description: '预约明天上午的专家号，咨询手术相关问题。'
  },
  {
    id: 3,
    patientName: '王五',
    doctorName: '张医生',
    department: '皮肤科',
    consultationType: '在线问诊',
    status: 'processing',
    amount: 50,
    createTime: '2024-04-25 11:00:00',
    description: '皮肤出现红疹，伴有瘙痒症状，需要医生诊断。'
  },
  {
    id: 4,
    patientName: '赵六',
    doctorName: '刘医生',
    department: '儿科',
    consultationType: '预约挂号',
    status: 'completed',
    amount: 30,
    createTime: '2024-04-24 14:30:00',
    description: '儿童发热，需要医生检查并开具处方。'
  }
])

const currentDetail = ref({})

const statusOptions = [
  { label: '全部', value: '' },
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'processing' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const getStatusTag = (status) => {
  const statusMap = {
    pending: 'warning',
    processing: 'primary',
    completed: 'success',
    cancelled: 'danger'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status) => {
  const statusMap = {
    pending: '待处理',
    processing: '处理中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || '未知'
}

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 500)
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.dateRange = []
  handleSearch()
}

const handleView = (row) => {
  currentDetail.value = { ...row }
  detailVisible.value = true
}

const handleEdit = (row) => {
  ElMessage.info('编辑问诊信息功能开发中')
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除问诊记录 #${row.id} 吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      tableData.value.splice(index, 1)
    }
    ElMessage.success('删除成功')
  }).catch(() => {})
}
</script>

<template>
  <div class="consultation-management">
    <div class="page-header">
      <h1 class="page-title">问诊信息管理</h1>
      <p class="page-desc">管理所有问诊记录和预约挂号信息</p>
    </div>
    
    <el-card class="search-card">
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="患者/医生姓名"
            :prefix-icon="Search"
            clearable
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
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
          <span class="card-title">问诊记录列表</span>
        </div>
      </template>
      
      <el-table
        :data="tableData"
        v-loading="loading"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="问诊ID" width="100" align="center" />
        <el-table-column prop="patientName" label="患者姓名" width="100" />
        <el-table-column prop="doctorName" label="医生姓名" width="100" />
        <el-table-column prop="department" label="科室" width="100" />
        <el-table-column prop="consultationType" label="问诊类型" width="120" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.consultationType === '在线问诊' ? 'primary' : 'success'">
              {{ scope.row.consultationType }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="费用" width="100" align="center">
          <template #default="scope">
            ¥{{ scope.row.amount }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="180" />
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="handleView(scope.row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-button type="warning" link @click="handleEdit(scope.row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" link @click="handleDelete(scope.row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-area">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="100"
          :page-size="10"
          :page-sizes="[10, 20, 50, 100]"
        />
      </div>
    </el-card>
    
    <el-dialog
      v-model="detailVisible"
      title="问诊详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="问诊ID">{{ currentDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="患者姓名">{{ currentDetail.patientName }}</el-descriptions-item>
        <el-descriptions-item label="医生姓名">{{ currentDetail.doctorName }}</el-descriptions-item>
        <el-descriptions-item label="科室">{{ currentDetail.department }}</el-descriptions-item>
        <el-descriptions-item label="问诊类型">{{ currentDetail.consultationType }}</el-descriptions-item>
        <el-descriptions-item label="费用">¥{{ currentDetail.amount }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTag(currentDetail.status)">
            {{ getStatusText(currentDetail.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentDetail.createTime }}</el-descriptions-item>
        <el-descriptions-item label="问诊描述" :span="2">
          {{ currentDetail.description }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.consultation-management {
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

.search-card,
.table-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.search-form {
  flex-wrap: wrap;
  gap: 12px;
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

.pagination-area {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .search-form {
    flex-direction: column;
  }
  
  .search-form :deep(.el-form-item) {
    margin-right: 0;
    width: 100%;
  }
}
</style>
