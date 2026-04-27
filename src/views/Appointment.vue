<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  CreditCard, 
  Document,
  ArrowRight,
  ArrowLeft,
  Check
} from '@element-plus/icons-vue'
import { 
  departments, 
  doctors, 
  timeSlots, 
  getDepartmentName, 
  generateOrderNo,
  generateAppointmentId,
  appointments
} from '../../utils/appointmentData'
import { getUserInfo } from '../../utils/auth'

const router = useRouter()

const loading = ref(false)
const currentStep = ref(1)
const activeTab = ref('department')

const appointmentForm = reactive({
  department: '',
  doctorId: null,
  appointmentDate: '',
  timeSlotId: null,
  patientName: '',
  patientPhone: '',
  patientIdCard: '',
  patientGender: '',
  patientAge: null,
  symptoms: ''
})

const searchForm = reactive({
  department: '',
  keyword: ''
})

const rules = {
  patientName: [
    { required: true, message: '请输入患者姓名', trigger: 'blur' }
  ],
  patientPhone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  patientIdCard: [
    { required: true, message: '请输入身份证号', trigger: 'blur' },
    { 
      pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/, 
      message: '请输入正确的身份证号', 
      trigger: 'blur' 
    }
  ],
  patientGender: [
    { required: true, message: '请选择性别', trigger: 'change' }
  ]
}

const appointmentFormRef = ref(null)

const filteredDoctors = computed(() => {
  let result = [...doctors]
  
  if (searchForm.department) {
    result = result.filter(d => d.department === searchForm.department)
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

const currentDoctor = computed(() => {
  return doctors.find(d => d.id === appointmentForm.doctorId) || null
})

const availableDates = computed(() => {
  const dates = []
  const today = new Date()
  
  for (let i = 0; i < 14; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    
    const dayOfWeek = date.getDay()
    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    
    dates.push({
      value: date.toISOString().slice(0, 10),
      label: `${date.getMonth() + 1}月${date.getDate()}日`,
      weekday: dayNames[dayOfWeek],
      dayOfWeek: dayOfWeek
    })
  }
  
  return dates
})

const availableTimeSlots = computed(() => {
  const doctor = currentDoctor.value
  if (!doctor) {
    return timeSlots
  }
  
  const selectedDate = appointmentForm.appointmentDate
  if (selectedDate) {
    const date = new Date(selectedDate)
    const dayOfWeek = date.getDay()
    if (!doctor.workingDays.includes(dayOfWeek)) {
      return []
    }
  }
  
  return timeSlots.filter(slot => doctor.availableSlots.includes(slot.id))
})

const morningSlots = computed(() => {
  return availableTimeSlots.value.filter(s => s.period === 'morning')
})

const afternoonSlots = computed(() => {
  return availableTimeSlots.value.filter(s => s.period === 'afternoon')
})

watch(() => appointmentForm.department, (newVal) => {
  if (newVal) {
    appointmentForm.doctorId = null
  }
})

watch(() => appointmentForm.doctorId, (newVal) => {
  if (newVal) {
    const doctor = doctors.find(d => d.id === newVal)
    if (doctor) {
      appointmentForm.department = doctor.department
    }
  }
  appointmentForm.appointmentDate = ''
  appointmentForm.timeSlotId = null
})

watch(() => appointmentForm.patientIdCard, (idCard) => {
  if (idCard && idCard.length >= 15) {
    if (idCard.length === 18) {
      const year = parseInt(idCard.slice(6, 10))
      const month = parseInt(idCard.slice(10, 12))
      const day = parseInt(idCard.slice(12, 14))
      const genderCode = parseInt(idCard.slice(16, 17))
      
      const today = new Date()
      const birthDate = new Date(year, month - 1, day)
      let age = today.getFullYear() - birthDate.getFullYear()
      const m = today.getMonth() - birthDate.getMonth()
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--
      }
      
      appointmentForm.patientAge = age
      appointmentForm.patientGender = genderCode % 2 === 1 ? '男' : '女'
    }
  }
})

const selectedDoctorDetail = ref(null)

const handleSelectDoctor = (doctor) => {
  appointmentForm.doctorId = doctor.id
  selectedDoctorDetail.value = doctor
}

const handleSelectDate = (date) => {
  appointmentForm.appointmentDate = date.value
}

const handleSelectTimeSlot = (slotId) => {
  appointmentForm.timeSlotId = slotId
}

const handleNextStep = () => {
  if (currentStep.value === 1) {
    if (!appointmentForm.doctorId) {
      ElMessage.warning('请先选择医生')
      return
    }
    currentStep.value = 2
  } else if (currentStep.value === 2) {
    if (!appointmentForm.appointmentDate) {
      ElMessage.warning('请选择挂号日期')
      return
    }
    if (!appointmentForm.timeSlotId) {
      ElMessage.warning('请选择时间段')
      return
    }
    currentStep.value = 3
  }
}

const handlePrevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

const handleSubmit = async () => {
  if (!appointmentFormRef.value) return
  
  await appointmentFormRef.value.validate((valid) => {
    if (valid) {
      ElMessageBox.confirm(
        '确认提交挂号信息吗？提交后不可修改。',
        '提交确认',
        {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        }
      ).then(() => {
        loading.value = true
        
        setTimeout(() => {
          const userInfo = getUserInfo()
          const newAppointment = {
            id: generateAppointmentId(),
            orderNo: generateOrderNo(),
            patientName: appointmentForm.patientName,
            patientPhone: appointmentForm.patientPhone,
            patientIdCard: appointmentForm.patientIdCard,
            patientGender: appointmentForm.patientGender,
            patientAge: appointmentForm.patientAge,
            department: appointmentForm.department,
            doctorId: appointmentForm.doctorId,
            doctorName: currentDoctor.value?.name || '',
            appointmentDate: appointmentForm.appointmentDate,
            timeSlotId: appointmentForm.timeSlotId,
            timeSlot: timeSlots.find(s => s.id === appointmentForm.timeSlotId)?.time || '',
            symptoms: appointmentForm.symptoms,
            status: 'pending',
            userId: userInfo?.id || 1,
            createTime: new Date().toLocaleString('zh-CN'),
            updateTime: new Date().toLocaleString('zh-CN')
          }
          
          appointments.push(newAppointment)
          
          loading.value = false
          ElMessage.success('挂号成功！')
          currentStep.value = 4
        }, 1000)
      }).catch(() => {})
    }
  })
}

const handleGoToMyAppointments = () => {
  router.push('/my-appointments')
}

const handleGoHome = () => {
  router.push('/dashboard')
}

const isDateAvailable = (date) => {
  if (!currentDoctor.value) return true
  return currentDoctor.value.workingDays.includes(date.dayOfWeek)
}

const getQuotaDisplay = () => {
  if (!currentDoctor.value) return ''
  const remaining = currentDoctor.value.maxQuota - currentDoctor.value.currentQuota
  return `已约 ${currentDoctor.value.currentQuota}/${currentDoctor.value.maxQuota}，剩余 ${remaining} 个名额`
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo) {
    appointmentForm.patientName = userInfo.realName || userInfo.username || ''
    appointmentForm.patientPhone = userInfo.phone || ''
    appointmentForm.patientIdCard = userInfo.idCard || ''
  }
})
</script>

<template>
  <div class="appointment-container">
    <div class="header">
      <div class="header-left">
        <h1 class="page-title">在线挂号</h1>
        <p class="page-desc">选择科室和医生，轻松完成挂号预约</p>
      </div>
      <div class="header-right">
        <el-button @click="handleGoHome">返回首页</el-button>
        <el-button type="primary" @click="handleGoToMyAppointments">
          我的挂号记录
        </el-button>
      </div>
    </div>
    
    <el-card class="steps-card">
      <el-steps :active="currentStep - 1" finish-status="success">
        <el-step title="选择医生" />
        <el-step title="选择时间" />
        <el-step title="确认信息" />
        <el-step title="完成" />
      </el-steps>
    </el-card>
    
    <div v-if="currentStep === 1" class="step-content">
      <el-card class="search-card">
        <el-form :model="searchForm" inline class="search-form">
          <el-form-item label="科室">
            <el-select 
              v-model="searchForm.department" 
              placeholder="请选择科室" 
              clearable
              style="width: 180px"
            >
              <el-option 
                v-for="dept in departments" 
                :key="dept.value" 
                :label="dept.name" 
                :value="dept.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="搜索">
            <el-input
              v-model="searchForm.keyword"
              placeholder="搜索医生姓名、职称"
              :prefix-icon="Search"
              clearable
              style="width: 250px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary">搜索</el-button>
          </el-form-item>
        </el-form>
      </el-card>
      
      <div class="doctors-list">
        <div 
          v-for="doctor in filteredDoctors" 
          :key="doctor.id"
          class="doctor-card"
          :class="{ 'is-selected': appointmentForm.doctorId === doctor.id }"
          @click="handleSelectDoctor(doctor)"
        >
          <div class="doctor-avatar">
            <el-avatar :size="80">
              <el-icon :size="40"><User /></el-icon>
            </el-avatar>
          </div>
          <div class="doctor-info">
            <div class="doctor-header">
              <span class="doctor-name">{{ doctor.name }}</span>
              <el-tag :type="doctor.status === 'active' ? 'success' : 'info'" size="small">
                {{ doctor.status === 'active' ? '可预约' : '暂停预约' }}
              </el-tag>
            </div>
            <div class="doctor-meta">
              <span class="doctor-title">{{ doctor.title }}</span>
              <span class="doctor-dept">{{ getDepartmentName(doctor.department) }}</span>
              <span v-if="doctor.position" class="doctor-position">{{ doctor.position }}</span>
            </div>
            <div class="doctor-intro">
              <span class="label">简介：</span>
              <span class="text">{{ doctor.introduction }}</span>
            </div>
            <div class="doctor-specialties">
              <span class="label">擅长：</span>
              <el-tag 
                v-for="(s, index) in doctor.specialties" 
                :key="index"
                size="small"
                type="info"
                class="specialty-tag"
              >
                {{ s }}
              </el-tag>
            </div>
            <div class="doctor-quota">
              <el-icon><Clock /></el-icon>
              <span>{{ getQuotaDisplay() }}</span>
            </div>
          </div>
          <div class="doctor-action">
            <el-icon v-if="appointmentForm.doctorId === doctor.id" :size="32" color="#409eff">
              <Check />
            </el-icon>
            <span v-else class="select-text">选择</span>
          </div>
        </div>
        
        <div v-if="filteredDoctors.length === 0" class="empty-data">
          <el-empty description="暂无符合条件的医生" />
        </div>
      </div>
      
      <div class="step-actions">
        <el-button :disabled="!appointmentForm.doctorId" type="primary" @click="handleNextStep">
          下一步
          <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
    </div>
    
    <div v-if="currentStep === 2" class="step-content">
      <el-card class="selected-doctor-card">
        <div class="selected-doctor">
          <el-avatar :size="60">
            <el-icon :size="32"><User /></el-icon>
          </el-avatar>
          <div class="info">
            <div class="name">{{ currentDoctor?.name }}</div>
            <div class="meta">
              <span>{{ currentDoctor?.title }}</span>
              <span class="divider">|</span>
              <span>{{ getDepartmentName(currentDoctor?.department) }}</span>
            </div>
          </div>
          <el-button type="primary" link @click="handlePrevStep">
            <el-icon><ArrowLeft /></el-icon>
            更换医生
          </el-button>
        </div>
      </el-card>
      
      <el-card class="date-select-card">
        <template #header>
          <div class="card-header">
            <el-icon><Calendar /></el-icon>
            <span>选择日期</span>
          </div>
        </template>
        <div class="date-list">
          <div 
            v-for="date in availableDates" 
            :key="date.value"
            class="date-item"
            :class="{ 
              'is-selected': appointmentForm.appointmentDate === date.value,
              'is-disabled': !isDateAvailable(date)
            }"
            @click="isDateAvailable(date) && handleSelectDate(date)"
          >
            <div class="date-label">{{ date.label }}</div>
            <div class="date-weekday">{{ date.weekday }}</div>
            <div v-if="!isDateAvailable(date)" class="date-status">休</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="time-select-card">
        <template #header>
          <div class="card-header">
            <el-icon><Clock /></el-icon>
            <span>选择时间段</span>
          </div>
        </template>
        
        <div v-if="availableTimeSlots.length === 0" class="empty-slots">
          <el-empty description="该医生当天暂无可预约时段" />
        </div>
        
        <div v-else>
          <div v-if="morningSlots.length > 0" class="time-section">
            <div class="section-title">上午</div>
            <div class="time-grid">
              <div 
                v-for="slot in morningSlots" 
                :key="slot.id"
                class="time-item"
                :class="{ 'is-selected': appointmentForm.timeSlotId === slot.id }"
                @click="handleSelectTimeSlot(slot.id)"
              >
                <span class="time">{{ slot.time }}</span>
              </div>
            </div>
          </div>
          
          <div v-if="afternoonSlots.length > 0" class="time-section">
            <div class="section-title">下午</div>
            <div class="time-grid">
              <div 
                v-for="slot in afternoonSlots" 
                :key="slot.id"
                class="time-item"
                :class="{ 'is-selected': appointmentForm.timeSlotId === slot.id }"
                @click="handleSelectTimeSlot(slot.id)"
              >
                <span class="time">{{ slot.time }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-card>
      
      <div class="step-actions">
        <el-button @click="handlePrevStep">
          <el-icon><ArrowLeft /></el-icon>
          上一步
        </el-button>
        <el-button 
          :disabled="!appointmentForm.appointmentDate || !appointmentForm.timeSlotId" 
          type="primary" 
          @click="handleNextStep"
        >
          下一步
          <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
    </div>
    
    <div v-if="currentStep === 3" class="step-content">
      <el-card class="summary-card">
        <template #header>
          <div class="card-header">
            <el-icon><Document /></el-icon>
            <span>预约信息确认</span>
          </div>
        </template>
        
        <div class="summary-section">
          <div class="section-title">就诊信息</div>
          <div class="summary-grid">
            <div class="summary-item">
              <span class="label">就诊医生</span>
              <span class="value">{{ currentDoctor?.name }}</span>
            </div>
            <div class="summary-item">
              <span class="label">医生职称</span>
              <span class="value">{{ currentDoctor?.title }}</span>
            </div>
            <div class="summary-item">
              <span class="label">所属科室</span>
              <span class="value">{{ getDepartmentName(currentDoctor?.department) }}</span>
            </div>
            <div class="summary-item">
              <span class="label">就诊日期</span>
              <span class="value">{{ appointmentForm.appointmentDate }}</span>
            </div>
            <div class="summary-item">
              <span class="label">就诊时段</span>
              <span class="value">{{ timeSlots.find(s => s.id === appointmentForm.timeSlotId)?.time }}</span>
            </div>
          </div>
        </div>
      </el-card>
      
      <el-card class="patient-info-card">
        <template #header>
          <div class="card-header">
            <el-icon><User /></el-icon>
            <span>患者信息</span>
          </div>
        </template>
        
        <el-form
          ref="appointmentFormRef"
          :model="appointmentForm"
          :rules="rules"
          label-width="100px"
          class="patient-form"
        >
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="患者姓名" prop="patientName">
                <el-input v-model="appointmentForm.patientName" placeholder="请输入患者姓名" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话" prop="patientPhone">
                <el-input v-model="appointmentForm.patientPhone" placeholder="请输入手机号" maxlength="11" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="身份证号" prop="patientIdCard">
                <el-input v-model="appointmentForm.patientIdCard" placeholder="请输入身份证号" maxlength="18" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="性别" prop="patientGender">
                <el-radio-group v-model="appointmentForm.patientGender">
                  <el-radio label="男">男</el-radio>
                  <el-radio label="女">女</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="年龄">
                <el-input-number 
                  v-model="appointmentForm.patientAge" 
                  :min="0" 
                  :max="150"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="症状描述">
            <el-input
              v-model="appointmentForm.symptoms"
              type="textarea"
              :rows="3"
              placeholder="请简要描述您的症状（选填）"
              maxlength="200"
              show-word-limit
            />
          </el-form-item>
        </el-form>
      </el-card>
      
      <div class="step-actions">
        <el-button @click="handlePrevStep">
          <el-icon><ArrowLeft /></el-icon>
          上一步
        </el-button>
        <el-button type="primary" :loading="loading" @click="handleSubmit">
          确认提交
        </el-button>
      </div>
    </div>
    
    <div v-if="currentStep === 4" class="step-content">
      <el-card class="success-card">
        <div class="success-content">
          <div class="success-icon">
            <el-icon :size="80" color="#67c23a">
              <Check />
            </el-icon>
          </div>
          <h2 class="success-title">挂号成功！</h2>
          <p class="success-desc">您的预约信息已提交，请按时就诊</p>
          
          <div class="success-info">
            <div class="info-row">
              <span class="label">就诊医生：</span>
              <span class="value">{{ currentDoctor?.name }} - {{ currentDoctor?.title }}</span>
            </div>
            <div class="info-row">
              <span class="label">就诊科室：</span>
              <span class="value">{{ getDepartmentName(currentDoctor?.department) }}</span>
            </div>
            <div class="info-row">
              <span class="label">就诊日期：</span>
              <span class="value">{{ appointmentForm.appointmentDate }}</span>
            </div>
            <div class="info-row">
              <span class="label">就诊时段：</span>
              <span class="value">{{ timeSlots.find(s => s.id === appointmentForm.timeSlotId)?.time }}</span>
            </div>
            <div class="info-row">
              <span class="label">患者姓名：</span>
              <span class="value">{{ appointmentForm.patientName }}</span>
            </div>
          </div>
        </div>
      </el-card>
      
      <div class="success-actions">
        <el-button type="primary" @click="handleGoToMyAppointments">
          查看我的挂号记录
        </el-button>
        <el-button @click="handleGoHome">返回首页</el-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.appointment-container {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 24px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.steps-card {
  margin-bottom: 24px;
  border-radius: 12px;
}

.step-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.search-card,
.selected-doctor-card,
.date-select-card,
.time-select-card,
.summary-card,
.patient-info-card {
  border-radius: 12px;
}

.search-form {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.doctors-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.doctor-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  gap: 20px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.doctor-card:hover {
  border-color: #409eff;
  box-shadow: 0 4px 20px rgba(64, 158, 255, 0.15);
}

.doctor-card.is-selected {
  border-color: #409eff;
  background: #ecf5ff;
}

.doctor-avatar {
  flex-shrink: 0;
}

.doctor-info {
  flex: 1;
  min-width: 0;
}

.doctor-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.doctor-name {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.doctor-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #606266;
}

.doctor-title {
  color: #e6a23c;
  font-weight: 500;
}

.doctor-intro,
.doctor-specialties,
.doctor-quota {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.doctor-intro .label,
.doctor-specialties .label {
  color: #606266;
  flex-shrink: 0;
}

.doctor-intro .text {
  flex: 1;
  line-height: 1.5;
}

.specialty-tag {
  margin-right: 6px;
}

.doctor-quota {
  color: #e6a23c;
  font-weight: 500;
}

.doctor-action {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 60px;
}

.select-text {
  font-size: 14px;
  color: #409eff;
  font-weight: 500;
}

.empty-data {
  padding: 40px;
}

.selected-doctor {
  display: flex;
  align-items: center;
  gap: 16px;
}

.selected-doctor .info {
  flex: 1;
}

.selected-doctor .name {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.selected-doctor .meta {
  font-size: 14px;
  color: #606266;
}

.selected-doctor .divider {
  color: #c0c4cc;
  margin: 0 8px;
}

.date-list {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 8px 0;
}

.date-item {
  flex-shrink: 0;
  width: 100px;
  padding: 16px 12px;
  background: #f5f7fa;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  position: relative;
}

.date-item:hover:not(.is-disabled) {
  border-color: #409eff;
  background: #ecf5ff;
}

.date-item.is-selected {
  border-color: #409eff;
  background: #409eff;
  color: #ffffff;
}

.date-item.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.date-label {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.date-weekday {
  font-size: 13px;
}

.date-status {
  position: absolute;
  top: 4px;
  right: 4px;
  font-size: 12px;
  color: #909399;
  background: #f4f4f5;
  padding: 2px 6px;
  border-radius: 4px;
}

.time-section {
  margin-bottom: 24px;
}

.time-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}

.time-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
}

.time-item {
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.time-item:hover {
  border-color: #409eff;
  background: #ecf5ff;
}

.time-item.is-selected {
  border-color: #409eff;
  background: #409eff;
  color: #ffffff;
}

.time {
  font-size: 14px;
  font-weight: 500;
}

.empty-slots {
  padding: 40px;
}

.summary-section {
  margin-bottom: 0;
}

.summary-section .section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-item .label {
  font-size: 13px;
  color: #909399;
}

.summary-item .value {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}

.patient-form {
  max-width: 600px;
}

.step-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
  padding: 16px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.04);
}

.success-card {
  border-radius: 12px;
}

.success-content {
  text-align: center;
  padding: 40px 20px;
}

.success-icon {
  margin-bottom: 20px;
}

.success-title {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 8px 0;
}

.success-desc {
  font-size: 14px;
  color: #909399;
  margin: 0 0 32px 0;
}

.success-info {
  background: #f5f7fa;
  border-radius: 12px;
  padding: 24px;
  max-width: 500px;
  margin: 0 auto;
  text-align: left;
}

.info-row {
  display: flex;
  padding: 12px 0;
  border-bottom: 1px solid #ebeef5;
}

.info-row:last-child {
  border-bottom: none;
}

.info-row .label {
  width: 100px;
  font-size: 14px;
  color: #909399;
  flex-shrink: 0;
}

.info-row .value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.success-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
}

@media (max-width: 768px) {
  .appointment-container {
    padding: 16px;
  }
  
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .header-right {
    width: 100%;
    display: flex;
    gap: 12px;
  }
  
  .header-right .el-button {
    flex: 1;
  }
  
  .doctor-card {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .doctor-header,
  .doctor-meta,
  .doctor-intro,
  .doctor-specialties,
  .doctor-quota {
    justify-content: center;
  }
  
  .doctor-action {
    width: 100%;
  }
  
  .summary-grid {
    grid-template-columns: 1fr;
  }
  
  .time-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .success-actions {
    flex-direction: column;
  }
  
  .success-actions .el-button {
    width: 100%;
  }
}
</style>
