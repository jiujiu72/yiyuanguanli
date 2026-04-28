<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'
import { 
  Search, 
  Refresh,
  View,
  Warning,
  Check,
  Document,
  User,
  Bell,
  Edit,
  Plus,
  Upload,
  Filter
} from '@element-plus/icons-vue'
import { getUserInfo } from '../../../utils/auth'
import {
  reports,
  reportTypes,
  reportStatusOptions,
  abnormalAlertTemplates,
  getReportsByDoctor,
  getReportById,
  getAbnormalReportsByDoctor,
  getPendingReviewReports,
  getReportTypeName,
  getReportStatusText,
  getReportStatusType,
  getAbnormalAlertTemplatesByType,
  getAbnormalAlertTemplateById,
  generateAbnormalAlertMessage,
  generateReportId,
  generateReportNo
} from '../../../utils/reportData'
import ImageUpload from '../../../components/ImageUpload.vue'

const router = useRouter()

const currentDoctorId = ref(null)
const loading = ref(false)
const showDetail = ref(false)
const showTemplateManage = ref(false)
const showUpload = ref(false)
const selectedReport = ref(null)
const activeTab = ref('list')

const searchForm = reactive({
  status: '',
  reportType: '',
  startDate: '',
  endDate: '',
  keyword: '',
  isAbnormal: null
})

const uploadForm = reactive({
  patientName: '',
  patientGender: '男',
  patientAge: null,
  reportType: 'blood_routine',
  description: '',
  appointmentDate: new Date().toISOString().slice(0, 10),
  attachments: []
})

const filteredReports = computed(() => {
  let result = currentDoctorId.value 
    ? getReportsByDoctor(currentDoctorId.value)
    : []
  
  if (searchForm.status) {
    result = result.filter(r => r.status === searchForm.status)
  }
  
  if (searchForm.reportType) {
    result = result.filter(r => r.reportType === searchForm.reportType)
  }
  
  if (searchForm.startDate) {
    result = result.filter(r => r.appointmentDate >= searchForm.startDate)
  }
  if (searchForm.endDate) {
    result = result.filter(r => r.appointmentDate <= searchForm.endDate)
  }
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(r => 
      r.patientName.toLowerCase().includes(keyword) ||
      r.reportNo.toLowerCase().includes(keyword) ||
      r.conclusion.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.isAbnormal === true) {
    result = result.filter(r => r.isAbnormal)
  } else if (searchForm.isAbnormal === false) {
    result = result.filter(r => !r.isAbnormal)
  }
  
  return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
})

const stats = computed(() => {
  const allReports = currentDoctorId.value 
    ? getReportsByDoctor(currentDoctorId.value)
    : []
  
  const today = new Date().toISOString().slice(0, 10)
  
  return {
    total: allReports.length,
    abnormal: allReports.filter(r => r.isAbnormal).length,
    pending: allReports.filter(r => r.status !== 'reviewed').length,
    today: allReports.filter(r => r.appointmentDate === today).length
  }
})

const abnormalTemplates = computed(() => {
  return [...abnormalAlertTemplates]
})

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 300)
}

const handleReset = () => {
  searchForm.status = ''
  searchForm.reportType = ''
  searchForm.startDate = ''
  searchForm.endDate = ''
  searchForm.keyword = ''
  searchForm.isAbnormal = null
  handleSearch()
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

const openReportDetail = (report) => {
  selectedReport.value = report
  showDetail.value = true
}

const markAsReviewed = async (report) => {
  try {
    await ElMessageBox.confirm(
      '确定要标记该报告为已审阅吗？',
      '确认审阅',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    report.status = 'reviewed'
    report.reviewDate = new Date().toISOString().slice(0, 10)
    report.reviewedBy = getUserInfo()?.username || '医生'
    report.updateTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
    
    ElMessage.success('报告已标记为已审阅')
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const sendAbnormalAlert = async (report) => {
  if (!report.isAbnormal) {
    ElMessage.warning('该报告无异常指标，无需发送异常提醒')
    return
  }
  
  const templates = getAbnormalAlertTemplatesByType(report.reportType)
  if (templates.length === 0) {
    ElMessage.warning('暂无可用的异常提醒模板')
    return
  }
  
  const defaultTemplate = templates[0]
  const alertMessage = generateAbnormalAlertMessage(report, defaultTemplate)
  
  try {
    await ElMessageBox.confirm(
      `将向患者发送以下异常提醒：\n\n标题：${alertMessage.title}\n\n内容：${alertMessage.content}\n\n建议：${alertMessage.suggestions.join('；')}`,
      '发送异常提醒',
      {
        confirmButtonText: '发送',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElNotification({
      title: '提醒已发送',
      message: `已向患者 ${report.patientName} 发送检查报告异常提醒`,
      type: 'success',
      duration: 3000
    })
    
    ElMessage.success('异常提醒已发送')
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const openUploadDialog = () => {
  uploadForm.patientName = ''
  uploadForm.patientGender = '男'
  uploadForm.patientAge = null
  uploadForm.reportType = 'blood_routine'
  uploadForm.description = ''
  uploadForm.appointmentDate = new Date().toISOString().slice(0, 10)
  uploadForm.attachments = []
  showUpload.value = true
}

const handleUploadReport = () => {
  if (!uploadForm.patientName) {
    ElMessage.warning('请输入患者姓名')
    return
  }
  if (!uploadForm.reportType) {
    ElMessage.warning('请选择检查类型')
    return
  }
  
  const userInfo = getUserInfo()
  
  const newReport = {
    id: generateReportId(),
    reportNo: generateReportNo(),
    patientId: null,
    patientName: uploadForm.patientName,
    patientGender: uploadForm.patientGender,
    patientAge: uploadForm.patientAge,
    doctorId: currentDoctorId.value,
    doctorName: userInfo?.username || '医生',
    department: userInfo?.department || 'internal_medicine',
    departmentName: '内科',
    reportType: uploadForm.reportType,
    reportTypeName: getReportTypeName(uploadForm.reportType),
    status: 'completed',
    appointmentDate: uploadForm.appointmentDate,
    examDate: uploadForm.appointmentDate,
    resultDate: uploadForm.appointmentDate,
    reviewDate: null,
    reviewedBy: null,
    isAbnormal: false,
    abnormalCount: 0,
    description: uploadForm.description,
    conclusion: uploadForm.description || '检查结果正常',
    suggestions: '建议定期复查',
    createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    updateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    items: [],
    attachments: uploadForm.attachments
  }
  
  reports.unshift(newReport)
  
  ElMessage.success('报告上传成功')
  showUpload.value = false
}

const toggleTemplateStatus = (template) => {
  template.isActive = !template.isActive
  ElMessage.success(template.isActive ? '模板已启用' : '模板已禁用')
}

const openTemplateManage = () => {
  showTemplateManage.value = true
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="doctor-reports-container">
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">报告管理</h2>
        <el-tag type="info" effect="light">检查报告与异常提醒</el-tag>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="openUploadDialog">
          <el-icon><Upload /></el-icon>
          上传报告
        </el-button>
        <el-button @click="openTemplateManage">
          <el-icon><Edit /></el-icon>
          模板管理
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
          <div class="stat-label">总报告数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);">
          <el-icon :size="24" color="#ffffff"><Warning /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value" style="color: #f56c6c">{{ stats.abnormal }}</div>
          <div class="stat-label">异常报告</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #e6a23c 0%, #f0b429 100%);">
          <el-icon :size="24" color="#ffffff"><Bell /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value" style="color: #e6a23c">{{ stats.pending }}</div>
          <div class="stat-label">待审阅</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);">
          <el-icon :size="24" color="#ffffff"><Check /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value" style="color: #67c23a">{{ stats.today }}</div>
          <div class="stat-label">今日新增</div>
        </div>
      </div>
    </div>
    
    <el-card class="filter-card">
      <el-form :model="searchForm" inline class="filter-form">
        <el-form-item label="检查类型">
          <el-select v-model="searchForm.reportType" placeholder="全部类型" clearable style="width: 140px">
            <el-option 
              v-for="item in reportTypes" 
              :key="item.id" 
              :label="item.name" 
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option 
              v-for="item in reportStatusOptions" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="异常状态">
          <el-select v-model="searchForm.isAbnormal" placeholder="全部" clearable style="width: 100px">
            <el-option label="仅异常" :value="true" />
            <el-option label="仅正常" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item label="检查日期">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 130px"
          />
          <span class="date-separator">至</span>
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 130px"
          />
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="患者姓名、报告号、结论"
            :prefix-icon="Search"
            clearable
            style="width: 180px"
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
      <el-table
        :data="filteredReports"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="reportNo" label="报告号" width="180" fixed>
          <template #default="scope">
            <span class="report-no">{{ scope.row.reportNo }}</span>
          </template>
        </el-table-column>
        
        <el-table-column label="患者信息" width="160">
          <template #default="scope">
            <div class="patient-info">
              <div class="patient-name">{{ scope.row.patientName }}</div>
              <div class="patient-meta">
                {{ scope.row.patientGender }} / {{ scope.row.patientAge }}岁
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="reportTypeName" label="检查类型" width="100" />
        
        <el-table-column label="异常状态" width="100">
          <template #default="scope">
            <el-tag 
              v-if="scope.row.isAbnormal" 
              type="danger" 
              size="small"
              effect="light"
            >
              <el-icon><Warning /></el-icon>
              异常({{ scope.row.abnormalCount }})
            </el-tag>
            <el-tag v-else type="success" size="small" effect="light">
              正常
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getReportStatusType(scope.row.status)" size="small">
              {{ getReportStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="conclusion" label="检查结论" min-width="200" show-overflow-tooltip />
        
        <el-table-column prop="appointmentDate" label="检查日期" width="110" />
        
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="scope">
            <el-button type="primary" link size="small" @click="openReportDetail(scope.row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button 
              v-if="scope.row.status !== 'reviewed'"
              type="success" 
              link 
              size="small" 
              @click="markAsReviewed(scope.row)"
            >
              <el-icon><Check /></el-icon>
              审阅
            </el-button>
            <el-button 
              v-if="scope.row.isAbnormal"
              type="warning" 
              link 
              size="small" 
              @click="sendAbnormalAlert(scope.row)"
            >
              <el-icon><Bell /></el-icon>
              发提醒
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-empty v-if="filteredReports.length === 0" description="暂无检查报告" />
    </el-card>
    
    <el-dialog
      v-model="showDetail"
      title="检查报告详情"
      width="900px"
      top="5vh"
      :close-on-click-modal="false"
    >
      <div v-if="selectedReport" class="report-detail">
        <div class="detail-header">
          <div class="header-left">
            <div class="report-no">报告号：{{ selectedReport.reportNo }}</div>
            <el-tag v-if="selectedReport.isAbnormal" type="danger" size="large" effect="light">
              <el-icon><Warning /></el-icon>
              异常报告
            </el-tag>
            <el-tag v-else type="success" size="large" effect="light">
              正常报告
            </el-tag>
          </div>
          <div class="header-right">
            <el-tag :type="getReportStatusType(selectedReport.status)" size="large">
              {{ getReportStatusText(selectedReport.status) }}
            </el-tag>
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
              {{ selectedReport.patientName }}
            </el-descriptions-item>
            <el-descriptions-item label="性别">
              {{ selectedReport.patientGender }}
            </el-descriptions-item>
            <el-descriptions-item label="年龄">
              {{ selectedReport.patientAge }}岁
            </el-descriptions-item>
            <el-descriptions-item label="检查类型">
              {{ selectedReport.reportTypeName }}
            </el-descriptions-item>
            <el-descriptions-item label="检查日期">
              {{ selectedReport.appointmentDate }}
            </el-descriptions-item>
            <el-descriptions-item label="报告日期">
              {{ selectedReport.resultDate }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div 
          v-if="selectedReport.items && selectedReport.items.length > 0" 
          class="detail-section"
        >
          <div class="section-title">
            <el-icon><Document /></el-icon>
            检查项目
            <el-tag v-if="selectedReport.isAbnormal" type="danger" size="small" effect="light" style="margin-left: 8px">
              共 {{ selectedReport.abnormalCount }} 项异常
            </el-tag>
          </div>
          
          <el-table :data="selectedReport.items" size="small" border>
            <el-table-column prop="name" label="项目名称" min-width="150" />
            <el-table-column label="结果" width="120">
              <template #default="scope">
                <span 
                  :class="{ 'is-abnormal': scope.row.isAbnormal }"
                  style="font-weight: 600"
                >
                  {{ scope.row.value }}
                  <span 
                    v-if="scope.row.status === 'high'" 
                    style="color: #f56c6c; margin-left: 4px"
                  >↑</span>
                  <span 
                    v-if="scope.row.status === 'low'" 
                    style="color: #409eff; margin-left: 4px"
                  >↓</span>
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="unit" label="单位" width="80" />
            <el-table-column prop="referenceRange" label="参考范围" min-width="150" />
            <el-table-column label="状态" width="80" align="center">
              <template #default="scope">
                <el-tag 
                  v-if="scope.row.isAbnormal" 
                  type="danger" 
                  size="small"
                >
                  异常
                </el-tag>
                <el-tag v-else type="success" size="small">
                  正常
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            检查结论
          </div>
          <el-card class="conclusion-card">
            <div class="conclusion-text" :class="{ 'is-abnormal': selectedReport.isAbnormal }">
              {{ selectedReport.conclusion || '暂无检查结论' }}
            </div>
          </el-card>
        </div>
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            医生建议
          </div>
          <el-card class="suggestion-card">
            <div class="suggestion-text">
              {{ selectedReport.suggestions || '请咨询医生获取专业建议' }}
            </div>
          </el-card>
        </div>
        
        <div 
          v-if="selectedReport.attachments && selectedReport.attachments.length > 0" 
          class="detail-section"
        >
          <div class="section-title">
            <el-icon><Document /></el-icon>
            附件
          </div>
          <div class="attachments-list">
            <div 
              v-for="(file, index) in selectedReport.attachments" 
              :key="index"
              class="attachment-item"
            >
              <el-icon :size="20" color="#409eff"><Document /></el-icon>
              <span class="attachment-name">{{ file.name }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button 
            v-if="selectedReport && selectedReport.isAbnormal"
            type="warning"
            @click="sendAbnormalAlert(selectedReport)"
          >
            <el-icon><Bell /></el-icon>
            发送异常提醒
          </el-button>
          <el-button 
            v-if="selectedReport && selectedReport.status !== 'reviewed'"
            type="success"
            @click="markAsReviewed(selectedReport); showDetail = false;"
          >
            <el-icon><Check /></el-icon>
            标记已审阅
          </el-button>
          <el-button @click="showDetail = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="showUpload"
      title="上传检查报告"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="uploadForm" label-width="100px">
        <el-card class="form-section">
          <template #header>
            <div class="form-section-title">基本信息</div>
          </template>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="患者姓名" required>
                <el-input v-model="uploadForm.patientName" placeholder="请输入患者姓名" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="性别">
                <el-select v-model="uploadForm.patientGender" style="width: 100%">
                  <el-option label="男" value="男" />
                  <el-option label="女" value="女" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="年龄">
                <el-input-number v-model="uploadForm.patientAge" :min="0" :max="150" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="检查类型" required>
                <el-select v-model="uploadForm.reportType" style="width: 100%">
                  <el-option 
                    v-for="item in reportTypes" 
                    :key="item.id" 
                    :label="item.name" 
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="检查日期">
                <el-date-picker
                  v-model="uploadForm.appointmentDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="检查描述">
            <el-input 
              v-model="uploadForm.description" 
              type="textarea" 
              :rows="3" 
              placeholder="请输入检查描述或结论"
            />
          </el-form-item>
        </el-card>
        
        <el-card class="form-section">
          <template #header>
            <div class="form-section-title">上传附件</div>
          </template>
          <ImageUpload
            v-model="uploadForm.attachments"
            :max-count="5"
            :max-size="10"
            accept="image/*,.pdf,.doc,.docx"
            list-type="picture-card"
            placeholder="上传图片或文件"
            tip="支持图片、PDF、Word文档，单个文件不超过10MB，最多上传5个文件"
          />
        </el-card>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showUpload = false">取消</el-button>
          <el-button type="primary" @click="handleUploadReport">
            <el-icon><Upload /></el-icon>
            上传报告
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="showTemplateManage"
      title="异常提醒模板管理"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-table :data="abnormalTemplates" stripe>
        <el-table-column prop="name" label="模板名称" min-width="180" />
        <el-table-column prop="reportTypeName" label="适用检查类型" width="120" />
        <el-table-column prop="title" label="提醒标题" min-width="200" show-overflow-tooltip />
        <el-table-column label="状态" width="100" align="center">
          <template #default="scope">
            <el-switch
              v-model="scope.row.isActive"
              @change="toggleTemplateStatus(scope.row)"
              active-text="启用"
              inactive-text="禁用"
            />
          </template>
        </el-table-column>
        <el-table-column label="优先级" width="100" align="center">
          <template #default="scope">
            <el-tag 
              :type="scope.row.severity === 'high' ? 'danger' : 'warning'" 
              size="small"
            >
              {{ scope.row.severity === 'high' ? '高' : '中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="使用次数" width="100" align="center">
          <template #default="scope">
            <span>{{ scope.row.useCount || 0 }}</span>
          </template>
        </el-table-column>
      </el-table>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showTemplateManage = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.doctor-reports-container {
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
.table-card {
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

.report-no {
  font-weight: 600;
  color: #409eff;
}

.patient-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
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

.report-detail {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 10px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.report-no {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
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

.conclusion-card,
.suggestion-card {
  background: #fafafa;
}

.conclusion-text {
  font-size: 14px;
  color: #303133;
  line-height: 1.8;
}

.conclusion-text.is-abnormal {
  color: #f56c6c;
  font-weight: 600;
}

.suggestion-text {
  font-size: 14px;
  color: #606266;
  line-height: 1.8;
}

.is-abnormal {
  color: #f56c6c;
}

.attachments-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.attachment-name {
  font-size: 14px;
  color: #303133;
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

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .page-header {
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
}
</style>
