<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, 
  Refresh,
  Plus,
  Edit,
  View,
  Lock,
  Unlock,
  User,
  Calendar,
  Document
} from '@element-plus/icons-vue'
import { 
  medicalRecords,
  recordStatusOptions,
  visitTypes,
  getRecordStatusText,
  getRecordStatusType,
  getVisitTypeText,
  getRecordsByDoctor,
  getRecordById,
  generateRecordId,
  generateRecordNo
} from '../../../utils/medicalRecordData'
import { getDepartmentName } from '../../../utils/appointmentData'
import { getUserInfo } from '../../../utils/auth'
import {
  getRecordTemplatesByDoctor,
  searchRecordTemplates,
  getRecordTemplateById,
  incrementRecordTemplateUseCount,
  fillTemplateWithQuickInput,
  getRecordTemplateCategoryName,
  medicalRecordTemplateCategories,
  quickInputSnippets
} from '../../../utils/medicalRecordTemplateData'
import { List, EditPen } from '@element-plus/icons-vue'

const router = useRouter()

const currentDoctorId = ref(null)
const templateDialogVisible = ref(false)
const templateSearch = ref('')
const templateCategoryFilter = ref('')
const selectedTemplate = ref(null)
const quickInputValues = ref({})
const loading = ref(false)
const showDetail = ref(false)
const showForm = ref(false)
const selectedRecord = ref(null)
const editingRecord = ref(null)

const searchForm = reactive({
  status: '',
  visitType: '',
  startDate: '',
  endDate: '',
  keyword: ''
})

const recordForm = reactive({
  patientName: '',
  patientGender: '',
  patientAge: null,
  patientPhone: '',
  patientIdCard: '',
  visitType: 'outpatient',
  visitDate: new Date().toISOString().slice(0, 10),
  chiefComplaint: '',
  presentIllness: '',
  pastHistory: '',
  personalHistory: '',
  familyHistory: '',
  physicalExamination: '',
  auxiliaryExamination: '',
  preliminaryDiagnosis: '',
  treatmentPlan: '',
  prescription: []
})

const filteredRecords = computed(() => {
  let result = currentDoctorId.value 
    ? getRecordsByDoctor(currentDoctorId.value)
    : []
  
  if (searchForm.status) {
    result = result.filter(r => r.status === searchForm.status)
  }
  
  if (searchForm.visitType) {
    result = result.filter(r => r.visitType === searchForm.visitType)
  }
  
  if (searchForm.startDate) {
    result = result.filter(r => r.visitDate >= searchForm.startDate)
  }
  if (searchForm.endDate) {
    result = result.filter(r => r.visitDate <= searchForm.endDate)
  }
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(r => 
      r.patientName.toLowerCase().includes(keyword) ||
      r.recordNo.toLowerCase().includes(keyword) ||
      r.chiefComplaint.toLowerCase().includes(keyword) ||
      r.preliminaryDiagnosis.toLowerCase().includes(keyword)
    )
  }
  
  return result.sort((a, b) => new Date(b.visitDate) - new Date(a.visitDate))
})

const stats = computed(() => {
  const allRecords = currentDoctorId.value 
    ? getRecordsByDoctor(currentDoctorId.value)
    : []
  
  const today = new Date().toISOString().slice(0, 10)
  
  return {
    total: allRecords.length,
    draft: allRecords.filter(r => r.status === 'draft').length,
    completed: allRecords.filter(r => r.status === 'completed').length,
    today: allRecords.filter(r => r.visitDate === today).length
  }
})

const availableTemplates = computed(() => {
  const doctorId = currentDoctorId.value || 1
  let templates = getRecordTemplatesByDoctor(doctorId, true)
  
  if (templateCategoryFilter.value) {
    templates = templates.filter(t => t.category === templateCategoryFilter.value)
  }
  
  if (templateSearch.value) {
    templates = searchRecordTemplates(templateSearch.value, doctorId)
  }
  
  return templates
})

const openTemplateDialog = () => {
  templateSearch.value = ''
  templateCategoryFilter.value = ''
  selectedTemplate.value = null
  quickInputValues.value = {}
  templateDialogVisible.value = true
}

const closeTemplateDialog = () => {
  templateDialogVisible.value = false
}

const selectTemplate = (template) => {
  selectedTemplate.value = selectedTemplate.value?.id === template.id ? null : template
  if (selectedTemplate.value) {
    quickInputValues.value = {}
    selectedTemplate.value.quickInputFields?.forEach(field => {
      quickInputValues.value[field.key] = field.defaultValue || ''
    })
  }
}

const applyTemplate = () => {
  if (!selectedTemplate.value) {
    return
  }
  
  const template = selectedTemplate.value
  incrementRecordTemplateUseCount(template.id)
  
  const filledContent = fillTemplateWithQuickInput(template.content, quickInputValues.value)
  
  if (filledContent.chiefComplaint) {
    recordForm.chiefComplaint = filledContent.chiefComplaint
  }
  if (filledContent.presentIllness) {
    recordForm.presentIllness = filledContent.presentIllness
  }
  if (filledContent.pastHistory) {
    recordForm.pastHistory = filledContent.pastHistory
  }
  if (filledContent.personalHistory) {
    recordForm.personalHistory = filledContent.personalHistory
  }
  if (filledContent.familyHistory) {
    recordForm.familyHistory = filledContent.familyHistory
  }
  if (filledContent.physicalExamination) {
    recordForm.physicalExamination = filledContent.physicalExamination
  }
  if (filledContent.auxiliaryExamination) {
    recordForm.auxiliaryExamination = filledContent.auxiliaryExamination
  }
  if (filledContent.preliminaryDiagnosis) {
    recordForm.preliminaryDiagnosis = filledContent.preliminaryDiagnosis
  }
  if (filledContent.treatmentPlan) {
    recordForm.treatmentPlan = filledContent.treatmentPlan
  }
  
  ElMessage.success(`已应用模板：${template.name}`)
  closeTemplateDialog()
}

const insertSnippet = (field, text) => {
  if (recordForm[field]) {
    recordForm[field] += '\n' + text
  } else {
    recordForm[field] = text
  }
  ElMessage.success('已插入常用短语')
}

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 300)
}

const handleReset = () => {
  searchForm.status = ''
  searchForm.visitType = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  searchForm.keyword = ''
  handleSearch()
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

const openRecordDetail = (record) => {
  selectedRecord.value = record
  showDetail.value = true
}

const openRecordForm = (record = null) => {
  editingRecord.value = record
  if (record) {
    recordForm.patientName = record.patientName
    recordForm.patientGender = record.patientGender
    recordForm.patientAge = record.patientAge
    recordForm.patientPhone = record.patientPhone
    recordForm.patientIdCard = record.patientIdCard
    recordForm.visitType = record.visitType
    recordForm.visitDate = record.visitDate
    recordForm.chiefComplaint = record.chiefComplaint
    recordForm.presentIllness = record.presentIllness
    recordForm.pastHistory = record.pastHistory
    recordForm.personalHistory = record.personalHistory
    recordForm.familyHistory = record.familyHistory
    recordForm.physicalExamination = record.physicalExamination
    recordForm.auxiliaryExamination = record.auxiliaryExamination
    recordForm.preliminaryDiagnosis = record.preliminaryDiagnosis
    recordForm.treatmentPlan = record.treatmentPlan
    recordForm.prescription = record.prescription ? [...record.prescription] : []
  } else {
    resetForm()
  }
  showForm.value = true
}

const resetForm = () => {
  recordForm.patientName = ''
  recordForm.patientGender = ''
  recordForm.patientAge = null
  recordForm.patientPhone = ''
  recordForm.patientIdCard = ''
  recordForm.visitType = 'outpatient'
  recordForm.visitDate = new Date().toISOString().slice(0, 10)
  recordForm.chiefComplaint = ''
  recordForm.presentIllness = ''
  recordForm.pastHistory = ''
  recordForm.personalHistory = ''
  recordForm.familyHistory = ''
  recordForm.physicalExamination = ''
  recordForm.auxiliaryExamination = ''
  recordForm.preliminaryDiagnosis = ''
  recordForm.treatmentPlan = ''
  recordForm.prescription = []
}

const handleSaveRecord = (asDraft = true) => {
  if (!recordForm.patientName) {
    ElMessage.warning('请输入患者姓名')
    return
  }
  if (!recordForm.chiefComplaint) {
    ElMessage.warning('请输入主诉')
    return
  }
  
  const userInfo = getUserInfo()
  
  if (editingRecord.value) {
    const index = medicalRecords.findIndex(r => r.id === editingRecord.value.id)
    if (index !== -1) {
      medicalRecords[index] = {
        ...medicalRecords[index],
        ...recordForm,
        status: asDraft ? 'draft' : 'completed',
        updateTime: new Date().toLocaleString('zh-CN')
      }
    }
    ElMessage.success(asDraft ? '病历已保存为草稿' : '病历已完成')
  } else {
    const newRecord = {
      id: generateRecordId(),
      recordNo: generateRecordNo(),
      patientId: null,
      ...recordForm,
      doctorId: currentDoctorId.value,
      doctorName: userInfo?.name || '医生',
      department: userInfo?.department || '',
      status: asDraft ? 'draft' : 'completed',
      createTime: new Date().toLocaleString('zh-CN'),
      updateTime: new Date().toLocaleString('zh-CN')
    }
    medicalRecords.unshift(newRecord)
    ElMessage.success(asDraft ? '病历已保存为草稿' : '病历已创建')
  }
  
  showForm.value = false
  editingRecord.value = null
}

const handleLockRecord = (record) => {
  if (record.status === 'locked') {
    ElMessage.warning('病历已锁定，无法操作')
    return
  }
  
  ElMessageBox.confirm(
    '锁定后病历将无法修改，确定要锁定吗？',
    '锁定确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = medicalRecords.findIndex(r => r.id === record.id)
    if (index !== -1) {
      medicalRecords[index].status = 'locked'
      medicalRecords[index].updateTime = new Date().toLocaleString('zh-CN')
    }
    ElMessage.success('病历已锁定')
  }).catch(() => {})
}

const handleUnlockRecord = (record) => {
  if (record.status !== 'locked') {
    return
  }
  
  ElMessageBox.confirm(
    '解锁后病历可以修改，确定要解锁吗？',
    '解锁确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = medicalRecords.findIndex(r => r.id === record.id)
    if (index !== -1) {
      medicalRecords[index].status = 'completed'
      medicalRecords[index].updateTime = new Date().toLocaleString('zh-CN')
    }
    ElMessage.success('病历已解锁')
  }).catch(() => {})
}

const addPrescriptionItem = () => {
  recordForm.prescription.push({
    id: Date.now(),
    drugName: '',
    specification: '',
    dosage: '',
    frequency: '',
    route: '',
    quantity: '',
    instructions: ''
  })
}

const removePrescriptionItem = (index) => {
  recordForm.prescription.splice(index, 1)
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="doctor-medical-records-container">
    <div class="header">
      <div class="header-left">
        <h1 class="page-title">病历管理</h1>
        <p class="page-desc">管理患者病历记录</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="openRecordForm()">
          <el-icon><Plus /></el-icon>
          新建病历
        </el-button>
        <el-button @click="handleRefresh" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);">
          <el-icon :size="24" color="#ffffff"><Document /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">总病历数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #e6a23c 0%, #f0b429 100%);">
          <el-icon :size="24" color="#ffffff"><Edit /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value" style="color: #e6a23c">{{ stats.draft }}</div>
          <div class="stat-label">草稿</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);">
          <el-icon :size="24" color="#ffffff"><Check /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value" style="color: #67c23a">{{ stats.completed }}</div>
          <div class="stat-label">已完成</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);">
          <el-icon :size="24" color="#ffffff"><Calendar /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value" style="color: #f56c6c">{{ stats.today }}</div>
          <div class="stat-label">今日新增</div>
        </div>
      </div>
    </div>
    
    <el-card class="filter-card">
      <el-form :model="searchForm" inline class="filter-form">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option 
              v-for="item in recordStatusOptions" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="就诊类型">
          <el-select v-model="searchForm.visitType" placeholder="全部类型" clearable style="width: 120px">
            <el-option 
              v-for="item in visitTypes" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="就诊日期">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
          <span class="date-separator">至</span>
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索患者姓名、病历号、诊断"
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
    
    <el-card class="records-card">
      <el-table :data="filteredRecords" v-loading="loading" stripe>
        <el-table-column prop="recordNo" label="病历号" width="150" fixed="left" />
        <el-table-column label="患者信息" width="180">
          <template #default="{ row }">
            <div class="patient-info-cell">
              <el-avatar :size="32" class="patient-avatar">
                <el-icon :size="18"><User /></el-icon>
              </el-avatar>
              <div class="patient-details">
                <div class="patient-name">{{ row.patientName }}</div>
                <div class="patient-meta">
                  {{ row.patientGender }} / {{ row.patientAge }}岁
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="就诊类型" width="100">
          <template #default="{ row }">
            {{ getVisitTypeText(row.visitType) }}
          </template>
        </el-table-column>
        <el-table-column prop="visitDate" label="就诊日期" width="120" />
        <el-table-column label="主诉" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.chiefComplaint }}
          </template>
        </el-table-column>
        <el-table-column label="初步诊断" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            {{ row.preliminaryDiagnosis }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getRecordStatusType(row.status)" size="small">
              {{ getRecordStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="openRecordDetail(row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button 
              v-if="row.status !== 'locked'"
              type="primary" 
              link 
              size="small" 
              @click="openRecordForm(row)"
            >
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button 
              v-if="row.status !== 'locked'"
              type="warning" 
              link 
              size="small" 
              @click="handleLockRecord(row)"
            >
              <el-icon><Lock /></el-icon>
              锁定
            </el-button>
            <el-button 
              v-if="row.status === 'locked'"
              type="success" 
              link 
              size="small" 
              @click="handleUnlockRecord(row)"
            >
              <el-icon><Unlock /></el-icon>
              解锁
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <el-dialog
      v-model="showDetail"
      title="病历详情"
      width="900px"
      :close-on-click-modal="false"
    >
      <div v-if="selectedRecord" class="record-detail">
        <div class="detail-header">
          <div class="header-left">
            <div class="record-no">病历号：{{ selectedRecord.recordNo }}</div>
            <el-tag :type="getRecordStatusType(selectedRecord.status)" size="large">
              {{ getRecordStatusText(selectedRecord.status) }}
            </el-tag>
          </div>
          <div class="header-right">
            <span>就诊日期：{{ selectedRecord.visitDate }}</span>
            <span class="divider">|</span>
            <span>{{ getVisitTypeText(selectedRecord.visitType) }}</span>
          </div>
        </div>
        
        <el-divider />
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon><User /></el-icon>
            患者信息
          </div>
          <el-descriptions :column="3" border size="small">
            <el-descriptions-item label="姓名">
              {{ selectedRecord.patientName }}
            </el-descriptions-item>
            <el-descriptions-item label="性别">
              {{ selectedRecord.patientGender }}
            </el-descriptions-item>
            <el-descriptions-item label="年龄">
              {{ selectedRecord.patientAge }}岁
            </el-descriptions-item>
            <el-descriptions-item label="联系电话">
              {{ selectedRecord.patientPhone || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="身份证号">
              {{ selectedRecord.patientIdCard || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="就诊科室">
              {{ getDepartmentName(selectedRecord.department) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            病史记录
          </div>
          <el-card class="subsection-card">
            <div class="subsection-title">主诉</div>
            <div class="subsection-content">{{ selectedRecord.chiefComplaint || '无' }}</div>
          </el-card>
          <el-card class="subsection-card">
            <div class="subsection-title">现病史</div>
            <div class="subsection-content">{{ selectedRecord.presentIllness || '无' }}</div>
          </el-card>
          <el-card class="subsection-card">
            <div class="subsection-title">既往史</div>
            <div class="subsection-content">{{ selectedRecord.pastHistory || '无' }}</div>
          </el-card>
          <el-card class="subsection-card">
            <div class="subsection-title">个人史</div>
            <div class="subsection-content">{{ selectedRecord.personalHistory || '无' }}</div>
          </el-card>
          <el-card class="subsection-card">
            <div class="subsection-title">家族史</div>
            <div class="subsection-content">{{ selectedRecord.familyHistory || '无' }}</div>
          </el-card>
        </div>
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            体格检查
          </div>
          <el-card class="subsection-card">
            <div class="subsection-content pre-wrap">{{ selectedRecord.physicalExamination || '无' }}</div>
          </el-card>
        </div>
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            辅助检查
          </div>
          <el-card class="subsection-card">
            <div class="subsection-content pre-wrap">{{ selectedRecord.auxiliaryExamination || '无' }}</div>
          </el-card>
        </div>
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            初步诊断
          </div>
          <el-card class="subsection-card">
            <div class="subsection-content pre-wrap">{{ selectedRecord.preliminaryDiagnosis || '无' }}</div>
          </el-card>
        </div>
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            诊疗计划
          </div>
          <el-card class="subsection-card">
            <div class="subsection-content pre-wrap">{{ selectedRecord.treatmentPlan || '无' }}</div>
          </el-card>
        </div>
        
        <div v-if="selectedRecord.prescription && selectedRecord.prescription.length > 0" class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            处方
          </div>
          <el-table :data="selectedRecord.prescription" size="small" border>
            <el-table-column prop="drugName" label="药品名称" width="180" />
            <el-table-column prop="specification" label="规格" width="100" />
            <el-table-column prop="dosage" label="剂量" width="100" />
            <el-table-column prop="frequency" label="频次" width="100" />
            <el-table-column prop="route" label="途径" width="80" />
            <el-table-column prop="quantity" label="数量" width="80" />
            <el-table-column prop="instructions" label="用法说明" min-width="150" />
          </el-table>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button 
            v-if="selectedRecord && selectedRecord.status !== 'locked'"
            type="primary"
            @click="openRecordForm(selectedRecord); showDetail = false;"
          >
            编辑病历
          </el-button>
          <el-button @click="showDetail = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="showForm"
      :title="editingRecord ? '编辑病历' : '新建病历'"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form :model="recordForm" label-width="100px">
        <el-card class="form-section">
          <template #header>
            <div class="form-section-title">基本信息</div>
          </template>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="患者姓名" required>
                <el-input v-model="recordForm.patientName" placeholder="请输入患者姓名" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="性别">
                <el-select v-model="recordForm.patientGender" placeholder="请选择" clearable style="width: 100%">
                  <el-option label="男" value="男" />
                  <el-option label="女" value="女" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="年龄">
                <el-input-number v-model="recordForm.patientAge" :min="0" :max="150" placeholder="请输入年龄" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="联系电话">
                <el-input v-model="recordForm.patientPhone" placeholder="请输入联系电话" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="身份证号">
                <el-input v-model="recordForm.patientIdCard" placeholder="请输入身份证号" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="就诊类型">
                <el-select v-model="recordForm.visitType" style="width: 100%">
                  <el-option 
                    v-for="item in visitTypes" 
                    :key="item.value" 
                    :label="item.label" 
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="就诊日期">
                <el-date-picker
                  v-model="recordForm.visitDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>
        
        <el-card class="form-section">
          <template #header>
            <div class="form-section-title" style="display: flex; justify-content: space-between; align-items: center;">
              <span>病史记录</span>
              <el-button type="warning" size="small" @click="openTemplateDialog">
                <el-icon><List /></el-icon>
                使用模板
              </el-button>
            </div>
          </template>
          <el-form-item label="主诉" required>
            <div style="display: flex; gap: 8px; align-items: flex-start;">
              <el-input 
                v-model="recordForm.chiefComplaint" 
                type="textarea" 
                :rows="2" 
                placeholder="请输入主诉"
                style="flex: 1"
              />
              <el-dropdown @command="(cmd) => insertSnippet('chiefComplaint', cmd)" trigger="click">
                <el-button size="small" type="primary">
                  <el-icon><EditPen /></el-icon>
                  常用语
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item 
                      v-for="item in quickInputSnippets.chiefComplaint" 
                      :key="item.id"
                      :command="item.text"
                    >
                      {{ item.text }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </el-form-item>
          <el-form-item label="现病史">
            <el-input 
              v-model="recordForm.presentIllness" 
              type="textarea" 
              :rows="3" 
              placeholder="请输入现病史"
            />
          </el-form-item>
          <el-form-item label="既往史">
            <el-input 
              v-model="recordForm.pastHistory" 
              type="textarea" 
              :rows="2" 
              placeholder="请输入既往史"
            />
          </el-form-item>
          <el-form-item label="个人史">
            <el-input 
              v-model="recordForm.personalHistory" 
              type="textarea" 
              :rows="2" 
              placeholder="请输入个人史"
            />
          </el-form-item>
          <el-form-item label="家族史">
            <el-input 
              v-model="recordForm.familyHistory" 
              type="textarea" 
              :rows="2" 
              placeholder="请输入家族史"
            />
          </el-form-item>
        </el-card>
        
        <el-card class="form-section">
          <template #header>
            <div class="form-section-title">检查与诊断</div>
          </template>
          <el-form-item label="体格检查">
            <el-input 
              v-model="recordForm.physicalExamination" 
              type="textarea" 
              :rows="4" 
              placeholder="请输入体格检查结果"
            />
          </el-form-item>
          <el-form-item label="辅助检查">
            <el-input 
              v-model="recordForm.auxiliaryExamination" 
              type="textarea" 
              :rows="3" 
              placeholder="请输入辅助检查结果"
            />
          </el-form-item>
          <el-form-item label="初步诊断">
            <el-input 
              v-model="recordForm.preliminaryDiagnosis" 
              type="textarea" 
              :rows="2" 
              placeholder="请输入初步诊断"
            />
          </el-form-item>
          <el-form-item label="诊疗计划">
            <el-input 
              v-model="recordForm.treatmentPlan" 
              type="textarea" 
              :rows="3" 
              placeholder="请输入诊疗计划"
            />
          </el-form-item>
        </el-card>
        
        <el-card class="form-section">
          <template #header>
            <div class="form-section-title" style="display: flex; justify-content: space-between; align-items: center;">
              <span>处方</span>
              <el-button type="primary" link size="small" @click="addPrescriptionItem">
                <el-icon><Plus /></el-icon>
                添加药品
              </el-button>
            </div>
          </template>
          
          <div v-if="recordForm.prescription.length === 0" class="empty-prescription">
            <el-empty description="暂无处方" :image-size="60" />
          </div>
          
          <div v-else class="prescription-list">
            <div 
              v-for="(item, index) in recordForm.prescription" 
              :key="item.id"
              class="prescription-item"
            >
              <div class="prescription-header">
                <span class="prescription-index">药品 {{ index + 1 }}</span>
                <el-button type="danger" link size="small" @click="removePrescriptionItem(index)">
                  <el-icon><Close /></el-icon>
                  移除
                </el-button>
              </div>
              <el-row :gutter="12">
                <el-col :span="6">
                  <el-form-item label="药品名称">
                    <el-input v-model="item.drugName" placeholder="药品名称" size="small" />
                  </el-form-item>
                </el-col>
                <el-col :span="4">
                  <el-form-item label="规格">
                    <el-input v-model="item.specification" placeholder="规格" size="small" />
                  </el-form-item>
                </el-col>
                <el-col :span="4">
                  <el-form-item label="剂量">
                    <el-input v-model="item.dosage" placeholder="剂量" size="small" />
                  </el-form-item>
                </el-col>
                <el-col :span="4">
                  <el-form-item label="频次">
                    <el-input v-model="item.frequency" placeholder="频次" size="small" />
                  </el-form-item>
                </el-col>
                <el-col :span="3">
                  <el-form-item label="途径">
                    <el-input v-model="item.route" placeholder="途径" size="small" />
                  </el-form-item>
                </el-col>
                <el-col :span="3">
                  <el-form-item label="数量">
                    <el-input v-model="item.quantity" placeholder="数量" size="small" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="用法说明">
                <el-input v-model="item.instructions" placeholder="用法说明" size="small" />
              </el-form-item>
            </div>
          </div>
        </el-card>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showForm = false">取消</el-button>
          <el-button @click="handleSaveRecord(true)">
            保存草稿
          </el-button>
          <el-button type="primary" @click="handleSaveRecord(false)">
            {{ editingRecord ? '保存完成' : '完成病历' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <el-dialog 
      v-model="templateDialogVisible" 
      title="选择病历模板" 
      width="900px"
      :close-on-click-modal="false"
    >
      <div class="template-dialog-content">
        <div class="template-filter-section">
          <el-select 
            v-model="templateCategoryFilter" 
            placeholder="全部分类" 
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="cat in medicalRecordTemplateCategories"
              :key="cat.value"
              :label="cat.name"
              :value="cat.value"
            />
          </el-select>
          <el-input
            v-model="templateSearch"
            placeholder="搜索模板名称、描述..."
            prefix-icon="Search"
            clearable
            style="width: 250px; margin-left: 12px"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>

        <div class="template-list">
          <div
            v-for="template in availableTemplates"
            :key="template.id"
            class="template-item"
            :class="{ 'is-selected': selectedTemplate?.id === template.id }"
            @click="selectTemplate(template)"
          >
            <div class="template-info">
              <div class="template-header">
                <span class="template-name">{{ template.name }}</span>
                <el-tag 
                  v-if="template.isPublic" 
                  size="small" 
                  type="info"
                >公共模板</el-tag>
                <el-tag 
                  v-else
                  size="small" 
                  type="success"
                >我的模板</el-tag>
              </div>
              <div class="template-meta">
                <el-tag size="small" type="warning">{{ template.categoryName }}</el-tag>
                <span class="use-count">使用 {{ template.useCount }} 次</span>
              </div>
              <div class="template-desc">
                {{ template.description }}
              </div>
            </div>
            <div class="template-selector">
              <el-radio :model-value="selectedTemplate?.id === template.id" />
            </div>
          </div>

          <div v-if="availableTemplates.length === 0" class="empty-templates">
            <el-empty description="未找到匹配的模板" />
          </div>
        </div>

        <el-divider v-if="selectedTemplate" />

        <div v-if="selectedTemplate" class="template-detail-section">
          <h4 class="detail-title">快速录入字段</h4>
          <el-form :model="quickInputValues" label-width="120px" size="small">
            <el-row :gutter="20">
              <el-col 
                v-for="field in selectedTemplate.quickInputFields" 
                :key="field.key"
                :span="12"
              >
                <el-form-item :label="field.label">
                  <el-input 
                    v-if="field.type === 'text'"
                    v-model="quickInputValues[field.key]"
                    :placeholder="field.placeholder"
                  />
                  <el-input-number 
                    v-else-if="field.type === 'number'"
                    v-model="quickInputValues[field.key]"
                    :min="0"
                    :placeholder="field.placeholder"
                    style="width: 100%"
                  />
                  <el-select 
                    v-else-if="field.type === 'select'"
                    v-model="quickInputValues[field.key]"
                    placeholder="请选择"
                    style="width: 100%"
                  >
                    <el-option 
                      v-for="opt in field.options" 
                      :key="opt.value"
                      :label="opt.label"
                      :value="opt.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
          
          <h4 class="detail-title" style="margin-top: 20px">模板预览</h4>
          <el-descriptions :column="1" border size="small">
            <el-descriptions-item label="主诉">
              {{ selectedTemplate.content.chiefComplaint || '无' }}
            </el-descriptions-item>
            <el-descriptions-item label="初步诊断">
              {{ selectedTemplate.content.preliminaryDiagnosis || '无' }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>

      <template #footer>
        <el-button @click="closeTemplateDialog">取消</el-button>
        <el-button type="primary" @click="applyTemplate" :disabled="!selectedTemplate">
          应用模板
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.doctor-medical-records-container {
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
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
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
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.filter-card,
.records-card {
  border-radius: 12px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.date-separator {
  padding: 0 8px;
  color: #909399;
}

.patient-info-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.patient-avatar {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.patient-details {
  display: flex;
  flex-direction: column;
}

.patient-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.patient-meta {
  font-size: 12px;
  color: #909399;
}

.record-detail {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 10px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.record-no {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.divider {
  color: #c0c4cc;
}

.detail-section {
  margin-bottom: 20px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.subsection-card {
  margin-bottom: 12px;
}

.subsection-title {
  font-size: 14px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 8px;
}

.subsection-content {
  font-size: 14px;
  color: #303133;
  line-height: 1.8;
}

.pre-wrap {
  white-space: pre-wrap;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.form-section {
  margin-bottom: 16px;
}

.form-section:last-child {
  margin-bottom: 0;
}

.form-section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.empty-prescription {
  padding: 20px;
}

.prescription-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.prescription-item {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.prescription-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.prescription-index {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.template-dialog-content {
  max-height: 600px;
  overflow-y: auto;
}

.template-filter-section {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.template-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 300px;
  overflow-y: auto;
}

.template-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
}

.template-item:hover {
  background: #f0f7ff;
}

.template-item.is-selected {
  background: #ecf5ff;
  border-color: #409eff;
}

.template-info {
  flex: 1;
}

.template-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.template-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.template-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.use-count {
  font-size: 13px;
  color: #909399;
}

.template-desc {
  font-size: 13px;
  color: #606266;
  margin-top: 4px;
}

.template-selector {
  margin-left: 16px;
}

.empty-templates {
  padding: 40px;
}

.template-detail-section {
  margin-top: 16px;
}

.detail-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-right {
    width: 100%;
  }
  
  .header-right .el-button {
    flex: 1;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stat-card {
    padding: 16px;
  }
  
  .stat-icon {
    width: 48px;
    height: 48px;
  }
  
  .stat-value {
    font-size: 24px;
  }
  
  .filter-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-form :deep(.el-form-item) {
    margin-right: 0;
  }
}
</style>
