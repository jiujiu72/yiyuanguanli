<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, 
  Plus, 
  Edit, 
  Delete, 
  User, 
  Clock,
  Document,
  View
} from '@element-plus/icons-vue'
import { 
  doctors, 
  departments, 
  timeSlots,
  getDepartmentName,
  generateDoctorId
} from '../../../utils/appointmentData'

const loading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const isEdit = ref(false)
const selectedDoctor = ref(null)

const searchForm = reactive({
  department: '',
  status: '',
  keyword: ''
})

const tableRef = ref(null)

const tableData = ref([...doctors])

const doctorForm = reactive({
  id: null,
  name: '',
  gender: '男',
  department: '',
  title: '',
  position: '',
  avatar: '',
  introduction: '',
  specialties: [],
  workingDays: [],
  availableSlots: [],
  maxQuota: 30,
  currentQuota: 0,
  status: 'active'
})

const rules = {
  name: [
    { required: true, message: '请输入医生姓名', trigger: 'blur' }
  ],
  department: [
    { required: true, message: '请选择所属科室', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入职称', trigger: 'blur' }
  ],
  maxQuota: [
    { required: true, message: '请输入最大挂号名额', trigger: 'blur' }
  ]
}

const doctorFormRef = ref(null)

const statusOptions = [
  { label: '全部', value: '' },
  { label: '可预约', value: 'active' },
  { label: '暂停预约', value: 'inactive' }
]

const genderOptions = [
  { label: '男', value: '男' },
  { label: '女', value: '女' }
]

const titleOptions = [
  '主任医师',
  '副主任医师',
  '主治医师',
  '住院医师',
  '教授',
  '副教授'
]

const weekDays = [
  { id: 0, label: '周日' },
  { id: 1, label: '周一' },
  { id: 2, label: '周二' },
  { id: 3, label: '周三' },
  { id: 4, label: '周四' },
  { id: 5, label: '周五' },
  { id: 6, label: '周六' }
]

const filteredTableData = computed(() => {
  let result = [...tableData.value]
  
  if (searchForm.department) {
    result = result.filter(d => d.department === searchForm.department)
  }
  
  if (searchForm.status) {
    result = result.filter(d => d.status === searchForm.status)
  }
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(d => 
      d.name.toLowerCase().includes(keyword) ||
      d.title.toLowerCase().includes(keyword) ||
      d.introduction.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

const morningSlots = computed(() => {
  return timeSlots.filter(s => s.period === 'morning')
})

const afternoonSlots = computed(() => {
  return timeSlots.filter(s => s.period === 'afternoon')
})

const getStatusTag = (status) => {
  return status === 'active' ? 'success' : 'info'
}

const getStatusText = (status) => {
  return status === 'active' ? '可预约' : '暂停预约'
}

const getWorkingDaysText = (days) => {
  if (!days || days.length === 0) return '未设置'
  return days.map(d => {
    const day = weekDays.find(w => w.id === d)
    return day ? day.label : ''
  }).filter(Boolean).join('、')
}

const getAvailableSlotsText = (slots) => {
  if (!slots || slots.length === 0) return '未设置'
  return timeSlots.filter(s => slots.includes(s.id))
    .map(s => s.time)
    .join('、')
}

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 300)
}

const handleReset = () => {
  searchForm.department = ''
  searchForm.status = ''
  searchForm.keyword = ''
  handleSearch()
}

const resetForm = () => {
  doctorForm.id = null
  doctorForm.name = ''
  doctorForm.gender = '男'
  doctorForm.department = ''
  doctorForm.title = ''
  doctorForm.position = ''
  doctorForm.avatar = ''
  doctorForm.introduction = ''
  doctorForm.specialties = []
  doctorForm.workingDays = []
  doctorForm.availableSlots = []
  doctorForm.maxQuota = 30
  doctorForm.currentQuota = 0
  doctorForm.status = 'active'
}

const handleAdd = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogVisible.value = true
  doctorForm.id = row.id
  doctorForm.name = row.name
  doctorForm.gender = row.gender
  doctorForm.department = row.department
  doctorForm.title = row.title
  doctorForm.position = row.position
  doctorForm.avatar = row.avatar
  doctorForm.introduction = row.introduction
  doctorForm.specialties = [...row.specialties]
  doctorForm.workingDays = [...row.workingDays]
  doctorForm.availableSlots = [...row.availableSlots]
  doctorForm.maxQuota = row.maxQuota
  doctorForm.currentQuota = row.currentQuota
  doctorForm.status = row.status
}

const handleViewDetail = (row) => {
  selectedDoctor.value = row
  detailVisible.value = true
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除医生 "${row.name}" 吗？删除后不可恢复。`,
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

const handleToggleStatus = (row) => {
  row.status = row.status === 'active' ? 'inactive' : 'active'
  ElMessage.success(`医生已${row.status === 'active' ? '启用' : '禁用'}`)
}

const handleSave = async () => {
  if (!doctorFormRef.value) return
  
  await doctorFormRef.value.validate((valid) => {
    if (valid) {
      if (isEdit.value) {
        const index = tableData.value.findIndex(item => item.id === doctorForm.id)
        if (index !== -1) {
          tableData.value[index] = {
            ...tableData.value[index],
            name: doctorForm.name,
            gender: doctorForm.gender,
            department: doctorForm.department,
            title: doctorForm.title,
            position: doctorForm.position,
            avatar: doctorForm.avatar,
            introduction: doctorForm.introduction,
            specialties: [...doctorForm.specialties],
            workingDays: [...doctorForm.workingDays],
            availableSlots: [...doctorForm.availableSlots],
            maxQuota: doctorForm.maxQuota,
            currentQuota: doctorForm.currentQuota,
            status: doctorForm.status
          }
        }
        ElMessage.success('编辑成功')
      } else {
        const newDoctor = {
          id: generateDoctorId(),
          name: doctorForm.name,
          gender: doctorForm.gender,
          department: doctorForm.department,
          title: doctorForm.title,
          position: doctorForm.position,
          avatar: doctorForm.avatar,
          introduction: doctorForm.introduction,
          specialties: [...doctorForm.specialties],
          workingDays: [...doctorForm.workingDays],
          availableSlots: [...doctorForm.availableSlots],
          maxQuota: doctorForm.maxQuota,
          currentQuota: 0,
          status: doctorForm.status,
          createTime: new Date().toLocaleString('zh-CN')
        }
        tableData.value.unshift(newDoctor)
        ElMessage.success('添加成功')
      }
      dialogVisible.value = false
    }
  })
}

onMounted(() => {
})
</script>

<template>
  <div class="doctor-management">
    <div class="page-header">
      <h1 class="page-title">医生信息管理</h1>
      <p class="page-desc">管理医生信息、设置可预约时段和挂号名额</p>
    </div>
    
    <el-card class="search-card">
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="科室">
          <el-select 
            v-model="searchForm.department" 
            placeholder="请选择科室" 
            clearable
            style="width: 150px"
          >
            <el-option 
              v-for="dept in departments" 
              :key="dept.value" 
              :label="dept.name" 
              :value="dept.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 140px">
            <el-option 
              v-for="item in statusOptions" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索医生姓名、职称"
            :prefix-icon="Search"
            clearable
            style="width: 200px"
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
          <span class="card-title">医生列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            添加医生
          </el-button>
        </div>
      </template>
      
      <el-table
        ref="tableRef"
        :data="filteredTableData"
        v-loading="loading"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column label="医生信息" min-width="200">
          <template #default="scope">
            <div class="doctor-info-cell">
              <el-avatar :size="48" class="doctor-avatar-cell">
                <el-icon :size="24"><User /></el-icon>
              </el-avatar>
              <div class="doctor-detail-cell">
                <div class="doctor-name">
                  {{ scope.row.name }}
                  <el-tag size="small" style="margin-left: 8px">{{ scope.row.gender }}</el-tag>
                </div>
                <div class="doctor-meta">
                  <span class="doctor-title">{{ scope.row.title }}</span>
                  <span class="divider">|</span>
                  <span>{{ getDepartmentName(scope.row.department) }}</span>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="position" label="职务" min-width="100" />
        <el-table-column label="出诊时间" min-width="180">
          <template #default="scope">
            <div class="working-days">{{ getWorkingDaysText(scope.row.workingDays) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="挂号名额" width="120" align="center">
          <template #default="scope">
            <div class="quota-info">
              <span class="quota-used">{{ scope.row.currentQuota }}</span>
              <span class="quota-divider">/</span>
              <span class="quota-total">{{ scope.row.maxQuota }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" align="center" fixed="right">
          <template #default="scope">
            <el-button type="primary" link size="small" @click="handleViewDetail(scope.row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(scope.row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button 
              :type="scope.row.status === 'active' ? 'warning' : 'success'" 
              link
              size="small"
              @click="handleToggleStatus(scope.row)"
            >
              {{ scope.row.status === 'active' ? '禁用' : '启用' }}
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(scope.row)">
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
          :total="filteredTableData.length"
          :page-size="10"
          :page-sizes="[10, 20, 50, 100]"
        />
      </div>
    </el-card>
    
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑医生' : '添加医生'"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="doctorFormRef"
        :model="doctorForm"
        :rules="rules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="医生姓名" prop="name">
              <el-input v-model="doctorForm.name" placeholder="请输入医生姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="doctorForm.gender">
                <el-radio v-for="item in genderOptions" :key="item.value" :label="item.value">
                  {{ item.label }}
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属科室" prop="department">
              <el-select v-model="doctorForm.department" placeholder="请选择科室" style="width: 100%">
                <el-option 
                  v-for="dept in departments" 
                  :key="dept.value" 
                  :label="dept.name" 
                  :value="dept.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="职称" prop="title">
              <el-select v-model="doctorForm.title" placeholder="请选择职称" style="width: 100%">
                <el-option v-for="item in titleOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="职务">
          <el-input v-model="doctorForm.position" placeholder="请输入职务（选填）" />
        </el-form-item>
        <el-form-item label="简介">
          <el-input
            v-model="doctorForm.introduction"
            type="textarea"
            :rows="3"
            placeholder="请输入医生简介"
          />
        </el-form-item>
        <el-form-item label="擅长领域">
          <el-select
            v-model="doctorForm.specialties"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="请输入或选择擅长领域"
            style="width: 100%"
          >
            <el-option label="心血管疾病" value="心血管疾病" />
            <el-option label="高血压" value="高血压" />
            <el-option label="糖尿病" value="糖尿病" />
            <el-option label="呼吸系统疾病" value="呼吸系统疾病" />
            <el-option label="消化系统疾病" value="消化系统疾病" />
            <el-option label="普外科手术" value="普外科手术" />
            <el-option label="胃肠肿瘤" value="胃肠肿瘤" />
            <el-option label="儿科常见病" value="儿科常见病" />
            <el-option label="儿童发育" value="儿童发育" />
            <el-option label="妇科肿瘤" value="妇科肿瘤" />
            <el-option label="产前检查" value="产前检查" />
            <el-option label="骨关节疾病" value="骨关节疾病" />
            <el-option label="脊柱外科" value="脊柱外科" />
            <el-option label="运动损伤" value="运动损伤" />
          </el-select>
        </el-form-item>
        <el-divider content-position="left">出诊设置</el-divider>
        <el-form-item label="出诊日期">
          <el-checkbox-group v-model="doctorForm.workingDays">
            <el-checkbox v-for="day in weekDays" :key="day.id" :label="day.id">
              {{ day.label }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="可预约时段">
          <div class="time-slots-group">
            <div class="time-section">
              <div class="section-label">上午</div>
              <el-checkbox-group v-model="doctorForm.availableSlots">
                <el-checkbox v-for="slot in morningSlots" :key="slot.id" :label="slot.id">
                  {{ slot.time }}
                </el-checkbox>
              </el-checkbox-group>
            </div>
            <div class="time-section">
              <div class="section-label">下午</div>
              <el-checkbox-group v-model="doctorForm.availableSlots">
                <el-checkbox v-for="slot in afternoonSlots" :key="slot.id" :label="slot.id">
                  {{ slot.time }}
                </el-checkbox>
              </el-checkbox-group>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="挂号名额">
          <el-input-number 
            v-model="doctorForm.maxQuota" 
            :min="1" 
            :max="100"
            :controls="false"
            style="width: 150px"
          />
          <span style="margin-left: 12px; color: #909399; font-size: 13px">
            当日最大可预约数
          </span>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="doctorForm.status">
            <el-radio label="active">可预约</el-radio>
            <el-radio label="inactive">暂停预约</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="detailVisible"
      title="医生详情"
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedDoctor" class="detail-content">
        <div class="detail-header">
          <el-avatar :size="80" class="detail-avatar">
            <el-icon :size="40"><User /></el-icon>
          </el-avatar>
          <div class="detail-header-info">
            <h3 class="detail-name">{{ selectedDoctor.name }}</h3>
            <div class="detail-meta">
              <el-tag :type="getStatusTag(selectedDoctor.status)" size="small">
                {{ getStatusText(selectedDoctor.status) }}
              </el-tag>
              <span>{{ selectedDoctor.gender }}</span>
              <span class="divider">|</span>
              <span>{{ selectedDoctor.title }}</span>
            </div>
            <div class="detail-dept">
              <el-icon><Document /></el-icon>
              <span>{{ getDepartmentName(selectedDoctor.department) }}</span>
            </div>
          </div>
        </div>
        
        <el-divider />
        
        <div class="detail-section">
          <div class="section-title">基本信息</div>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="职务">
              {{ selectedDoctor.position || '暂无' }}
            </el-descriptions-item>
            <el-descriptions-item label="挂号名额">
              {{ selectedDoctor.currentQuota }} / {{ selectedDoctor.maxQuota }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="detail-section">
          <div class="section-title">医生简介</div>
          <el-card class="intro-card" shadow="never">
            {{ selectedDoctor.introduction || '暂无简介' }}
          </el-card>
        </div>
        
        <div class="detail-section">
          <div class="section-title">擅长领域</div>
          <div class="specialties-tags">
            <el-tag 
              v-for="(s, index) in selectedDoctor.specialties" 
              :key="index"
              type="primary"
              effect="plain"
            >
              {{ s }}
            </el-tag>
            <span v-if="!selectedDoctor.specialties || selectedDoctor.specialties.length === 0" class="empty-text">
              暂无
            </span>
          </div>
        </div>
        
        <div class="detail-section">
          <div class="section-title">出诊信息</div>
          <el-descriptions :column="1" border size="small">
            <el-descriptions-item label="出诊日期">
              {{ getWorkingDaysText(selectedDoctor.workingDays) }}
            </el-descriptions-item>
            <el-descriptions-item label="可预约时段">
              {{ getAvailableSlotsText(selectedDoctor.availableSlots) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.doctor-management {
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

.doctor-info-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.doctor-avatar-cell {
  background: #e94560;
}

.doctor-detail-cell {
  flex: 1;
}

.doctor-name {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.doctor-meta {
  font-size: 13px;
  color: #606266;
  display: flex;
  align-items: center;
  gap: 8px;
}

.doctor-meta .doctor-title {
  color: #e6a23c;
  font-weight: 500;
}

.doctor-meta .divider {
  color: #c0c4cc;
}

.working-days {
  font-size: 13px;
  color: #606266;
  line-height: 1.6;
}

.quota-info {
  font-size: 15px;
  font-weight: 600;
}

.quota-info .quota-used {
  color: #e6a23c;
}

.quota-info .quota-divider {
  color: #c0c4cc;
  margin: 0 2px;
}

.quota-info .quota-total {
  color: #909399;
}

.pagination-area {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.time-slots-group {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.time-section {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.section-label {
  width: 40px;
  font-size: 14px;
  color: #606266;
  padding-top: 2px;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.detail-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.detail-avatar {
  background: #e94560;
}

.detail-header-info {
  flex: 1;
}

.detail-name {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 8px 0;
}

.detail-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
}

.detail-meta .divider {
  color: #c0c4cc;
}

.detail-dept {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #409eff;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.intro-card {
  font-size: 14px;
  color: #606266;
  line-height: 1.8;
  padding: 16px;
}

.specialties-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.specialties-tags .empty-text {
  color: #909399;
  font-size: 14px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .search-form {
    flex-direction: column;
  }
  
  .search-form :deep(.el-form-item) {
    margin-right: 0;
    width: 100%;
  }
  
  .detail-header {
    flex-direction: column;
    text-align: center;
  }
  
  .detail-meta {
    justify-content: center;
  }
  
  .detail-dept {
    justify-content: center;
  }
}
</style>
