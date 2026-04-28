<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, 
  User, 
  Phone, 
  Calendar,
  Document,
  View,
  Refresh,
  ArrowRight,
  InfoFilled,
  Clock,
  Plus,
  Edit,
  Delete,
  Bell,
  ChatDotRound,
  Tag,
  MedicineBox,
  List,
  Warning,
  Close,
  Check,
  Star
} from '@element-plus/icons-vue'
import { 
  appointments, 
  doctors,
  getAppointmentStatusText,
  getAppointmentStatusType,
  getDoctorById
} from '../../../utils/appointmentData'
import {
  consultations,
  getConsultationsByDoctor,
  getMessagesByConsultation,
  getConsultationStatusText,
  getConsultationStatusType
} from '../../../utils/consultationData'
import {
  patientTags,
  patientTagAssignments,
  followUpTypes,
  followUpPlans,
  getTagsByPatient,
  getPatientTags,
  addPatientTag,
  removePatientTag,
  updatePatientTags,
  getFollowUpPlansByDoctor,
  getFollowUpPlansByPatient,
  addFollowUpPlan,
  updateFollowUpPlan,
  deleteFollowUpPlan,
  getFollowUpTypeText,
  getFrequencyText
} from '../../../utils/patientManagementData'
import { getUserInfo } from '../../../utils/auth'

const iconMap = {
  MedicineBox,
  List,
  Warning,
  Calendar,
  Bell
}

const loading = ref(false)
const detailVisible = ref(false)
const selectedPatient = ref(null)
const currentDoctorId = ref(null)
const activeDetailTab = ref('info')

const tagDialogVisible = ref(false)
const selectedTags = ref([])

const followUpDialogVisible = ref(false)
const isEditingFollowUp = ref(false)
const followUpForm = reactive({
  type: 'medication',
  title: '',
  description: '',
  reminderTime: '08:00',
  frequency: 'daily',
  startDate: '',
  endDate: '',
  interval: 1
})

const searchForm = reactive({
  keyword: '',
  status: '',
  tag: ''
})

const statusOptions = [
  { label: '全部', value: '' },
  { label: '待就诊', value: 'pending' },
  { label: '已确认', value: 'confirmed' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const frequencyOptions = [
  { label: '一次性', value: 'once' },
  { label: '每天', value: 'daily' },
  { label: '每周', value: 'weekly' },
  { label: '每月', value: 'monthly' }
]

const currentDoctor = computed(() => {
  if (!currentDoctorId.value) return null
  return getDoctorById(currentDoctorId.value)
})

const doctorAppointments = computed(() => {
  return currentDoctorId.value 
    ? appointments.filter(a => a.doctorId === currentDoctorId.value)
    : []
})

const doctorConsultations = computed(() => {
  return currentDoctorId.value 
    ? getConsultationsByDoctor(currentDoctorId.value)
    : []
})

const doctorFollowUpPlans = computed(() => {
  return currentDoctorId.value 
    ? getFollowUpPlansByDoctor(currentDoctorId.value)
    : []
})

const uniquePatients = computed(() => {
  const patientMap = new Map()
  doctorAppointments.value.forEach(a => {
    if (!patientMap.has(a.patientName)) {
      patientMap.set(a.patientName, {
        patientName: a.patientName,
        patientGender: a.patientGender,
        patientAge: a.patientAge,
        patientPhone: a.patientPhone,
        tags: getPatientTags(a.patientName)
      })
    }
  })
  return Array.from(patientMap.values())
})

const patientList = computed(() => {
  let result = doctorAppointments.value
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(a => 
      a.patientName.toLowerCase().includes(keyword) ||
      a.patientPhone.includes(keyword) ||
      a.orderNo.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.status) {
    result = result.filter(a => a.status === searchForm.status)
  }
  
  if (searchForm.tag) {
    result = result.filter(a => {
      const patientTagsList = getPatientTags(a.patientName)
      return patientTagsList.includes(searchForm.tag)
    })
  }
  
  return result.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
})

const stats = computed(() => {
  const apps = doctorAppointments.value
  const uniquePatientCount = new Set(apps.map(a => a.patientName)).size
  
  const today = new Date().toISOString().slice(0, 10)
  
  return {
    total: uniquePatientCount,
    today: apps.filter(a => a.appointmentDate === today && a.status === 'completed').length,
    pending: apps.filter(a => a.status === 'pending' || a.status === 'confirmed').length,
    completed: apps.filter(a => a.status === 'completed').length,
    followUpActive: doctorFollowUpPlans.value.filter(p => p.status === 'active').length
  }
})

const selectedPatientHistory = computed(() => {
  if (!selectedPatient.value) return []
  return doctorAppointments.value
    .filter(a => a.patientName === selectedPatient.value.patientName)
    .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
})

const selectedPatientConsultations = computed(() => {
  if (!selectedPatient.value) return []
  return doctorConsultations.value
    .filter(c => c.patientName === selectedPatient.value.patientName)
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
})

const selectedPatientFollowUps = computed(() => {
  if (!selectedPatient.value) return []
  return getFollowUpPlansByPatient(selectedPatient.value.patientName)
})

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 300)
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.tag = ''
  handleSearch()
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

const handleViewDetail = (patient) => {
  selectedPatient.value = patient
  activeDetailTab.value = 'info'
  detailVisible.value = true
}

const openTagDialog = (patient) => {
  selectedPatient.value = patient
  selectedTags.value = [...getPatientTags(patient.patientName)]
  tagDialogVisible.value = true
}

const saveTags = () => {
  if (selectedPatient.value) {
    updatePatientTags(selectedPatient.value.patientName, selectedTags.value)
    ElMessage.success('标签保存成功')
    tagDialogVisible.value = false
  }
}

const openFollowUpDialog = (patient, plan = null) => {
  selectedPatient.value = patient
  isEditingFollowUp.value = !!plan
  
  if (plan) {
    followUpForm.type = plan.type
    followUpForm.title = plan.title
    followUpForm.description = plan.description
    followUpForm.reminderTime = plan.reminderTime
    followUpForm.frequency = plan.frequency
    followUpForm.startDate = plan.startDate
    followUpForm.endDate = plan.endDate
    followUpForm.interval = plan.interval || 1
  } else {
    followUpForm.type = 'medication'
    followUpForm.title = ''
    followUpForm.description = ''
    followUpForm.reminderTime = '08:00'
    followUpForm.frequency = 'daily'
    followUpForm.startDate = new Date().toISOString().slice(0, 10)
    followUpForm.endDate = ''
    followUpForm.interval = 1
  }
  
  followUpDialogVisible.value = true
}

const saveFollowUp = () => {
  if (!followUpForm.title) {
    ElMessage.warning('请输入随访计划标题')
    return
  }
  
  if (selectedPatient.value) {
    const planData = {
      patientName: selectedPatient.value.patientName,
      doctorId: currentDoctorId.value,
      ...followUpForm
    }
    
    if (isEditingFollowUp.value) {
      const existingPlan = selectedPatientFollowUps.value.find(p => p.title === followUpForm.title)
      if (existingPlan) {
        updateFollowUpPlan(existingPlan.id, planData)
      }
    } else {
      addFollowUpPlan(planData)
    }
    
    ElMessage.success('随访计划保存成功')
    followUpDialogVisible.value = false
  }
}

const handleDeleteFollowUp = (plan) => {
  ElMessageBox.confirm(
    `确定要删除随访计划 "${plan.title}" 吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    deleteFollowUpPlan(plan.id)
    ElMessage.success('随访计划已删除')
  }).catch(() => {})
}

const toggleFollowUpStatus = (plan) => {
  const newStatus = plan.status === 'active' ? 'inactive' : 'active'
  updateFollowUpPlan(plan.id, { status: newStatus })
  ElMessage.success(`随访计划已${newStatus === 'active' ? '启用' : '暂停'}`)
}

const getPatientHistory = (patientName) => {
  return doctorAppointments.value
    .filter(a => a.patientName === patientName)
    .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate))
}

const getLastVisitDate = (patientName) => {
  const history = getPatientHistory(patientName)
    .filter(a => a.status === 'completed')
  
  if (history.length === 0) return '暂无'
  return history[0].appointmentDate
}

const getVisitCount = (patientName) => {
  return getPatientHistory(patientName)
    .filter(a => a.status === 'completed').length
}

const getTagType = (tagValue) => {
  const tag = patientTags.find(t => t.value === tagValue)
  return tag ? tag.type : 'info'
}

const getTagName = (tagValue) => {
  const tag = patientTags.find(t => t.value === tagValue)
  return tag ? tag.name : tagValue
}

const getTagColor = (tagValue) => {
  const tag = patientTags.find(t => t.value === tagValue)
  return tag ? tag.color : '#909399'
}

const formatTime = (timeStr) => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="doctor-patients-container">
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">患者管理</h1>
        <p class="page-desc">管理您的就诊患者信息</p>
      </div>
      <div class="header-right">
        <el-button type="primary" :loading="loading" @click="handleRefresh">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);">
          <el-icon :size="24" color="#ffffff"><User /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">累计患者</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%);">
          <el-icon :size="24" color="#ffffff"><Clock /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.today }}</div>
          <div class="stat-label">今日接诊</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
          <el-icon :size="24" color="#ffffff"><Calendar /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.pending }}</div>
          <div class="stat-label">待就诊</div>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon" style="background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);">
          <el-icon :size="24" color="#ffffff"><Bell /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.followUpActive }}</div>
          <div class="stat-label">随访计划</div>
        </div>
      </div>
    </div>
    
    <el-card class="filter-card">
      <el-form :model="searchForm" inline class="filter-form">
        <el-form-item label="搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索患者姓名、手机号、订单号"
            :prefix-icon="Search"
            clearable
            style="width: 280px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        
        <el-form-item label="状态">
          <el-select 
            v-model="searchForm.status" 
            placeholder="选择状态" 
            clearable
            style="width: 140px"
          >
            <el-option 
              v-for="item in statusOptions" 
              :key="item.value" 
              :label="item.label" 
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="标签">
          <el-select 
            v-model="searchForm.tag" 
            placeholder="选择标签" 
            clearable
            style="width: 140px"
          >
            <el-option 
              v-for="tag in patientTags" 
              :key="tag.value" 
              :label="tag.name" 
              :value="tag.value"
            />
          </el-select>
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
    
    <el-card class="patient-list-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">患者列表</span>
          <span class="patient-count">共 {{ patientList.length }} 条记录</span>
        </div>
      </template>
      
      <div v-if="patientList.length > 0" class="patient-grid">
        <div 
          v-for="patient in patientList" 
          :key="patient.id"
          class="patient-card"
          @click="handleViewDetail(patient)"
        >
          <div class="patient-header">
            <el-avatar :size="56" class="patient-avatar">
              <el-icon :size="28"><User /></el-icon>
            </el-avatar>
            <div class="patient-basic">
              <div class="patient-name">
                {{ patient.patientName }}
                <el-tag 
                  :type="getAppointmentStatusType(patient.status)" 
                  size="small" 
                  effect="light"
                  class="status-tag"
                >
                  {{ getAppointmentStatusText(patient.status) }}
                </el-tag>
              </div>
              <div class="patient-meta">
                <span>{{ patient.patientGender }} / {{ patient.patientAge }}岁</span>
              </div>
              <div class="patient-tags" v-if="getPatientTags(patient.patientName).length > 0">
                <el-tag 
                  v-for="tagValue in getPatientTags(patient.patientName).slice(0, 3)" 
                  :key="tagValue"
                  :type="getTagType(tagValue)"
                  size="mini"
                  effect="light"
                  class="patient-tag"
                >
                  {{ getTagName(tagValue) }}
                </el-tag>
                <el-tag 
                  v-if="getPatientTags(patient.patientName).length > 3"
                  type="info"
                  size="mini"
                  effect="light"
                >
                  +{{ getPatientTags(patient.patientName).length - 3 }}
                </el-tag>
              </div>
            </div>
          </div>
          
          <div class="patient-info-section">
            <div class="info-item">
              <el-icon :size="14" color="#64748b"><Phone /></el-icon>
              <span>{{ patient.patientPhone }}</span>
            </div>
            <div class="info-item">
              <el-icon :size="14" color="#64748b"><Calendar /></el-icon>
              <span>预约：{{ patient.appointmentDate }} {{ patient.timeSlot }}</span>
            </div>
          </div>
          
          <div v-if="patient.symptoms" class="symptoms-preview">
            <div class="symptoms-label">
              <el-icon :size="12" color="#64748b"><InfoFilled /></el-icon>
              <span>主诉</span>
            </div>
            <div class="symptoms-text">{{ patient.symptoms }}</div>
          </div>
          
          <div class="patient-footer">
            <div class="visit-info">
              <span class="visit-count">就诊 {{ getVisitCount(patient.patientName) }} 次</span>
              <span class="last-visit">上次：{{ getLastVisitDate(patient.patientName) }}</span>
            </div>
            <div class="action-buttons">
              <el-button type="primary" link size="small" @click.stop="openTagDialog(patient)">
                <el-icon><Tag /></el-icon>
                标签
              </el-button>
              <el-button type="primary" link size="small" class="view-btn">
                <el-icon><View /></el-icon>
                详情
              </el-button>
            </div>
          </div>
        </div>
      </div>
      
      <div v-else class="empty-list">
        <el-empty description="暂无患者数据" />
      </div>
    </el-card>
    
    <el-dialog
      v-model="detailVisible"
      :title="`患者详情 - ${selectedPatient?.patientName}`"
      width="900px"
      :close-on-click-modal="false"
      class="patient-detail-dialog"
    >
      <div v-if="selectedPatient" class="detail-content">
        <div class="patient-info-header">
          <el-avatar :size="80" class="detail-avatar">
            <el-icon :size="40"><User /></el-icon>
          </el-avatar>
          <div class="detail-basic">
            <div class="detail-name">
              {{ selectedPatient.patientName }}
              <el-tag 
                :type="getAppointmentStatusType(selectedPatient.status)" 
                size="large" 
                effect="light"
              >
                {{ getAppointmentStatusText(selectedPatient.status) }}
              </el-tag>
            </div>
            <div class="detail-meta">
              <span>{{ selectedPatient.patientGender }} / {{ selectedPatient.patientAge }}岁</span>
              <span class="divider">|</span>
              <span>{{ selectedPatient.patientPhone }}</span>
            </div>
            <div class="detail-tags" v-if="getPatientTags(selectedPatient.patientName).length > 0">
              <el-tag 
                v-for="tagValue in getPatientTags(selectedPatient.patientName)" 
                :key="tagValue"
                :type="getTagType(tagValue)"
                effect="light"
                class="detail-tag"
              >
                {{ getTagName(tagValue) }}
              </el-tag>
              <el-button type="primary" link size="small" @click="openTagDialog(selectedPatient)">
                <el-icon><Edit /></el-icon>
                编辑标签
              </el-button>
            </div>
            <div class="detail-tags" v-else>
              <el-button type="primary" link size="small" @click="openTagDialog(selectedPatient)">
                <el-icon><Plus /></el-icon>
                添加标签
              </el-button>
            </div>
          </div>
        </div>
        
        <el-tabs v-model="activeDetailTab" class="detail-tabs">
          <el-tab-pane label="基本信息" name="info">
            <div class="detail-section">
              <div class="section-title">
                <el-icon :size="16" color="#3b82f6"><Document /></el-icon>
                <span>本次就诊信息</span>
              </div>
              
              <el-descriptions :column="2" border class="info-descriptions">
                <el-descriptions-item label="订单号">
                  {{ selectedPatient.orderNo }}
                </el-descriptions-item>
                <el-descriptions-item label="就诊科室">
                  {{ selectedPatient.department }}
                </el-descriptions-item>
                <el-descriptions-item label="预约日期">
                  {{ selectedPatient.appointmentDate }}
                </el-descriptions-item>
                <el-descriptions-item label="预约时段">
                  {{ selectedPatient.timeSlot }}
                </el-descriptions-item>
                <el-descriptions-item label="创建时间">
                  {{ selectedPatient.createTime }}
                </el-descriptions-item>
                <el-descriptions-item label="更新时间">
                  {{ selectedPatient.updateTime || '-' }}
                </el-descriptions-item>
              </el-descriptions>
              
              <div v-if="selectedPatient.symptoms" class="symptoms-section">
                <div class="symptoms-title">症状描述</div>
                <div class="symptoms-content">{{ selectedPatient.symptoms }}</div>
              </div>
            </div>
            
            <div class="detail-section">
              <div class="section-title">
                <el-icon :size="16" color="#10b981"><Clock /></el-icon>
                <span>历史就诊记录</span>
                <el-tag type="info" size="small" effect="light">
                  共 {{ getVisitCount(selectedPatient.patientName) }} 次就诊
                </el-tag>
              </div>
              
              <div v-if="selectedPatientHistory.length > 0" class="history-list">
                <div 
                  v-for="(record, index) in selectedPatientHistory.slice(0, 5)" 
                  :key="record.id"
                  class="history-item"
                  :class="{ 'is-current': record.id === selectedPatient.id }"
                >
                  <div class="history-number">
                    <span :class="{ 'current-number': record.id === selectedPatient.id }">
                      {{ selectedPatientHistory.length - index }}
                    </span>
                  </div>
                  <div class="history-content">
                    <div class="history-date">
                      {{ record.appointmentDate }} {{ record.timeSlot }}
                      <el-tag 
                        v-if="record.id === selectedPatient.id" 
                        type="primary" 
                        size="small" 
                        effect="light"
                      >
                        本次
                      </el-tag>
                    </div>
                    <div class="history-status">
                      <el-tag :type="getAppointmentStatusType(record.status)" size="small">
                        {{ getAppointmentStatusText(record.status) }}
                      </el-tag>
                    </div>
                  </div>
                  <el-icon :size="16" color="#cbd5e1"><ArrowRight /></el-icon>
                </div>
              </div>
              
              <div v-else class="empty-history">
                <el-empty description="暂无历史就诊记录" :image-size="60" />
              </div>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="随访计划" name="followUp">
            <div class="detail-section">
              <div class="section-title">
                <el-icon :size="16" color="#8b5cf6"><Bell /></el-icon>
                <span>随访计划列表</span>
                <el-button type="primary" size="small" @click="openFollowUpDialog(selectedPatient)">
                  <el-icon><Plus /></el-icon>
                  新建计划
                </el-button>
              </div>
              
              <div v-if="selectedPatientFollowUps.length > 0" class="follow-up-list">
                <div 
                  v-for="plan in selectedPatientFollowUps" 
                  :key="plan.id"
                  class="follow-up-card"
                >
                  <div class="follow-up-header">
                    <div class="follow-up-type-badge" :class="plan.type">
                      <el-icon><component :is="iconMap[followUpTypes.find(t => t.value === plan.type)?.icon] || iconMap.Bell" /></el-icon>
                      <span>{{ getFollowUpTypeText(plan.type) }}</span>
                    </div>
                    <el-tag :type="plan.status === 'active' ? 'success' : 'info'" size="small">
                      {{ plan.status === 'active' ? '进行中' : '已暂停' }}
                    </el-tag>
                  </div>
                  <div class="follow-up-title">{{ plan.title }}</div>
                  <div v-if="plan.description" class="follow-up-desc">{{ plan.description }}</div>
                  <div class="follow-up-meta">
                    <span class="meta-item">
                      <el-icon :size="12"><Calendar /></el-icon>
                      {{ plan.startDate }} ~ {{ plan.endDate || '长期' }}
                    </span>
                    <span class="meta-item">
                      <el-icon :size="12"><Clock /></el-icon>
                      {{ plan.reminderTime }} · {{ getFrequencyText(plan.frequency) }}
                    </span>
                  </div>
                  <div class="follow-up-actions">
                    <el-button 
                      size="small" 
                      :type="plan.status === 'active' ? 'warning' : 'success'"
                      @click="toggleFollowUpStatus(plan)"
                    >
                      {{ plan.status === 'active' ? '暂停' : '启用' }}
                    </el-button>
                    <el-button size="small" @click="openFollowUpDialog(selectedPatient, plan)">
                      编辑
                    </el-button>
                    <el-button size="small" type="danger" @click="handleDeleteFollowUp(plan)">
                      删除
                    </el-button>
                  </div>
                </div>
              </div>
              
              <div v-else class="empty-follow-up">
                <el-empty description="暂无随访计划" :image-size="60">
                  <el-button type="primary" @click="openFollowUpDialog(selectedPatient)">
                    <el-icon><Plus /></el-icon>
                    新建随访计划
                  </el-button>
                </el-empty>
              </div>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="沟通记录" name="communications">
            <div class="detail-section">
              <div class="section-title">
                <el-icon :size="16" color="#409eff"><ChatDotRound /></el-icon>
                <span>历史沟通记录</span>
              </div>
              
              <div v-if="selectedPatientConsultations.length > 0" class="consultation-list">
                <div 
                  v-for="consultation in selectedPatientConsultations" 
                  :key="consultation.id"
                  class="consultation-item"
                >
                  <div class="consultation-header">
                    <div class="consultation-type">
                      <el-tag :type="consultation.type === 'video' ? 'primary' : consultation.type === 'voice' ? 'success' : 'info'" size="small">
                        {{ consultation.type === 'text' ? '图文问诊' : consultation.type === 'video' ? '视频问诊' : '电话问诊' }}
                      </el-tag>
                      <el-tag :type="getConsultationStatusType(consultation.status)" size="small" effect="light">
                        {{ getConsultationStatusText(consultation.status) }}
                      </el-tag>
                    </div>
                    <div class="consultation-time">{{ consultation.createTime }}</div>
                  </div>
                  <div class="consultation-symptoms">
                    <span class="label">主诉：</span>
                    <span>{{ consultation.symptoms }}</span>
                  </div>
                  <div v-if="consultation.medicalHistory" class="consultation-history">
                    <span class="label">病史：</span>
                    <span>{{ consultation.medicalHistory }}</span>
                  </div>
                  <div v-if="getMessagesByConsultation(consultation.id).length > 0" class="consultation-messages">
                    <div class="messages-header">
                      <span class="label">沟通内容：</span>
                      <span class="message-count">{{ getMessagesByConsultation(consultation.id).length }} 条消息</span>
                    </div>
                    <div class="messages-preview">
                      <div 
                        v-for="(msg, idx) in getMessagesByConsultation(consultation.id).slice(0, 3)" 
                        :key="msg.id"
                        class="message-preview"
                        :class="{ 'is-doctor': msg.senderType === 'doctor' }"
                      >
                        <span class="sender">{{ msg.senderName }}：</span>
                        <span class="content">{{ msg.content.length > 80 ? msg.content.slice(0, 80) + '...' : msg.content }}</span>
                        <span class="time">{{ formatTime(msg.createTime) }}</span>
                      </div>
                      <div v-if="getMessagesByConsultation(consultation.id).length > 3" class="more-messages">
                        ... 还有 {{ getMessagesByConsultation(consultation.id).length - 3 }} 条消息
                      </div>
                    </div>
                  </div>
                  <div v-if="consultation.rating" class="consultation-rating">
                    <div class="rating-stars">
                      <el-icon 
                        v-for="i in 5" 
                        :key="i" 
                        :color="i <= consultation.rating ? '#f7ba2a' : '#c0c4cc'"
                      >
                        <Star />
                      </el-icon>
                    </div>
                    <div v-if="consultation.comment" class="rating-comment">
                      患者评价：{{ consultation.comment }}
                    </div>
                  </div>
                </div>
              </div>
              
              <div v-else class="empty-communications">
                <el-empty description="暂无沟通记录" :image-size="60" />
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="tagDialogVisible"
      title="编辑患者标签"
      width="500px"
    >
      <div class="tag-selector">
        <div class="tag-section-title">选择标签</div>
        <div class="tag-options">
          <el-checkbox-group v-model="selectedTags">
            <div class="tag-row">
              <el-checkbox 
                v-for="tag in patientTags" 
                :key="tag.value" 
                :label="tag.value"
                class="tag-checkbox"
              >
                <el-tag :type="getTagType(tag.value)" effect="light">
                  {{ tag.name }}
                </el-tag>
              </el-checkbox>
            </div>
          </el-checkbox-group>
        </div>
      </div>
      <template #footer>
        <el-button @click="tagDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTags">保存</el-button>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="followUpDialogVisible"
      :title="isEditingFollowUp ? '编辑随访计划' : '新建随访计划'"
      width="600px"
    >
      <el-form :model="followUpForm" label-width="100px">
        <el-form-item label="计划类型">
          <el-select v-model="followUpForm.type" style="width: 100%">
            <el-option 
              v-for="type in followUpTypes" 
              :key="type.value" 
              :label="type.name" 
              :value="type.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="计划标题">
          <el-input v-model="followUpForm.title" placeholder="请输入计划标题" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input 
            v-model="followUpForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入计划描述"
          />
        </el-form-item>
        <el-form-item label="提醒时间">
          <el-time-select
            v-model="followUpForm.reminderTime"
            :picker-options="{
              start: '00:00',
              step: '00:30',
              end: '23:30'
            }"
            placeholder="选择提醒时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="提醒频率">
          <el-select v-model="followUpForm.frequency" style="width: 100%">
            <el-option 
              v-for="freq in frequencyOptions" 
              :key="freq.value" 
              :label="freq.label" 
              :value="freq.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker
            v-model="followUpForm.startDate"
            type="date"
            placeholder="选择开始日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束日期">
          <el-date-picker
            v-model="followUpForm.endDate"
            type="date"
            placeholder="选择结束日期（可选）"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="followUpDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveFollowUp">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.doctor-patients-container {
  min-height: 100%;
}

.page-header {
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
  color: #1e293b;
  margin: 0 0 6px 0;
}

.page-desc {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid #f1f5f9;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
  line-height: 1.2;
}

.stat-label {
  font-size: 13px;
  color: #64748b;
  margin-top: 4px;
}

.filter-card {
  border-radius: 16px;
  border: 1px solid #f1f5f9;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  margin-bottom: 24px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
}

.patient-list-card {
  border-radius: 16px;
  border: 1px solid #f1f5f9;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.patient-count {
  font-size: 13px;
  color: #64748b;
}

.patient-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.patient-card {
  background: #ffffff;
  border-radius: 14px;
  padding: 20px;
  border: 1px solid #f1f5f9;
  cursor: pointer;
  transition: all 0.3s ease;
}

.patient-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  border-color: #e2e8f0;
  transform: translateY(-2px);
}

.patient-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 16px;
}

.patient-avatar {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  flex-shrink: 0;
}

.patient-basic {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.patient-name {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 700;
  color: #1e293b;
}

.status-tag {
  font-size: 12px;
}

.patient-meta {
  font-size: 13px;
  color: #64748b;
}

.patient-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.patient-tag {
  margin: 0;
}

.patient-info-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 10px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #475569;
}

.symptoms-preview {
  margin-bottom: 16px;
  padding: 12px;
  background: #fef3c7;
  border-radius: 10px;
  border: 1px solid #fde68a;
}

.symptoms-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: #92400e;
  margin-bottom: 6px;
}

.symptoms-text {
  font-size: 13px;
  color: #78350f;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.patient-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
}

.visit-info {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #64748b;
}

.visit-count {
  color: #3b82f6;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.view-btn {
  font-size: 13px;
  padding: 6px 12px;
}

.empty-list {
  padding: 60px 20px;
}

.patient-detail-dialog :deep(.el-dialog__body) {
  padding: 0 24px 24px 24px;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.patient-info-header {
  display: flex;
  align-items: flex-start;
  gap: 24px;
  padding: 20px 0;
  border-bottom: 1px solid #f1f5f9;
  margin-bottom: 16px;
}

.detail-avatar {
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  flex-shrink: 0;
}

.detail-basic {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-name {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 24px;
  font-weight: 700;
  color: #1e293b;
}

.detail-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 14px;
  color: #64748b;
}

.detail-meta .divider {
  color: #cbd5e1;
}

.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.detail-tag {
  margin: 0;
}

.detail-tabs {
  margin-top: 16px;
}

.detail-section {
  padding: 8px 0;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 16px;
}

.section-title .el-tag {
  margin-left: auto;
}

.section-title .el-button {
  margin-left: auto;
}

.info-descriptions {
  margin-bottom: 16px;
}

.symptoms-section {
  padding: 16px;
  background: #f8fafc;
  border-radius: 10px;
}

.symptoms-title {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 8px;
}

.symptoms-content {
  font-size: 14px;
  color: #1e293b;
  line-height: 1.6;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  background: #f8fafc;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.history-item:hover {
  background: #f1f5f9;
}

.history-item.is-current {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%);
  border: 1px solid rgba(59, 130, 246, 0.2);
}

.history-number {
  width: 40px;
  height: 40px;
  background: #e2e8f0;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.history-number span {
  font-size: 16px;
  font-weight: 700;
  color: #475569;
}

.history-number .current-number {
  color: #3b82f6;
}

.history-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.history-date {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #1e293b;
}

.history-status {
  font-size: 12px;
}

.empty-history,
.empty-follow-up,
.empty-communications {
  padding: 30px 20px;
}

.follow-up-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.follow-up-card {
  background: #f8fafc;
  border-radius: 12px;
  padding: 16px;
  border: 1px solid #f1f5f9;
}

.follow-up-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.follow-up-type-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
}

.follow-up-type-badge.medication {
  background: #ecfdf5;
  color: #059669;
}

.follow-up-type-badge.checkup {
  background: #eff6ff;
  color: #3b82f6;
}

.follow-up-type-badge.lifestyle {
  background: #fef3c7;
  color: #d97706;
}

.follow-up-type-badge.regular {
  background: #f5f3ff;
  color: #8b5cf6;
}

.follow-up-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 8px;
}

.follow-up-desc {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 12px;
  line-height: 1.5;
}

.follow-up-meta {
  display: flex;
  gap: 20px;
  margin-bottom: 12px;
  font-size: 13px;
  color: #64748b;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.follow-up-actions {
  display: flex;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #e2e8f0;
}

.consultation-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.consultation-item {
  background: #f8fafc;
  border-radius: 12px;
  padding: 16px;
  border: 1px solid #f1f5f9;
}

.consultation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.consultation-type {
  display: flex;
  gap: 8px;
}

.consultation-time {
  font-size: 13px;
  color: #64748b;
}

.consultation-symptoms,
.consultation-history {
  font-size: 14px;
  margin-bottom: 8px;
  color: #475569;
}

.consultation-symptoms .label,
.consultation-history .label,
.messages-header .label {
  color: #64748b;
  font-weight: 500;
}

.consultation-messages {
  margin: 12px 0;
  padding: 12px;
  background: #ffffff;
  border-radius: 8px;
}

.messages-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 13px;
}

.message-count {
  color: #64748b;
}

.messages-preview {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.message-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  font-size: 13px;
  padding: 8px;
  background: #f8fafc;
  border-radius: 6px;
}

.message-preview.is-doctor {
  background: #eff6ff;
}

.message-preview .sender {
  font-weight: 500;
  color: #3b82f6;
}

.message-preview.is-doctor .sender {
  color: #10b981;
}

.message-preview .content {
  color: #475569;
  flex: 1;
}

.message-preview .time {
  color: #94a3b8;
  font-size: 12px;
}

.more-messages {
  font-size: 13px;
  color: #64748b;
  text-align: center;
  padding: 8px;
}

.consultation-rating {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e2e8f0;
}

.rating-stars {
  margin-bottom: 8px;
}

.rating-comment {
  font-size: 13px;
  color: #64748b;
  font-style: italic;
}

.tag-selector {
  padding: 16px 0;
}

.tag-section-title {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 16px;
}

.tag-options {
  max-height: 300px;
  overflow-y: auto;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.tag-checkbox {
  margin: 0;
  padding: 8px 12px;
  background: #f8fafc;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.tag-checkbox:hover {
  background: #f1f5f9;
}

.tag-checkbox :deep(.el-checkbox__label) {
  padding-left: 8px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .patient-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  
  .stat-card {
    padding: 16px;
  }
  
  .filter-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-form :deep(.el-form-item) {
    margin-right: 0;
  }
  
  .patient-header {
    flex-wrap: wrap;
  }
  
  .patient-info-section {
    flex-direction: column;
  }
  
  .patient-footer {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .action-buttons {
    width: 100%;
  }
  
  .action-buttons .el-button {
    flex: 1;
  }
}
</style>
