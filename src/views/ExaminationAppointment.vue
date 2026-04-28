<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Calendar, 
  Clock, 
  Search, 
  Location,
  User,
  Phone,
  Document,
  ArrowLeft,
  Check,
  Sunny,
  Moon,
  ArrowRight
} from '@element-plus/icons-vue'
import { getUserInfo } from '../utils/auth'
import {
  examinationTypes,
  departments,
  getDepartmentName,
  generateQueueId,
  generateQueueNo,
  queueRecords
} from '../utils/queueData'

const router = useRouter()

const currentUser = computed(() => {
  return getUserInfo() || { username: '用户', phone: '' }
})

const loading = ref(false)
const searchKeyword = ref('')
const selectedDepartment = ref('')
const selectedExamination = ref(null)
const appointmentDate = ref('')
const appointmentTime = ref('')

const formData = ref({
  patientName: '',
  patientPhone: '',
  patientIdCard: '',
  remark: ''
})

const timeSlots = [
  { id: 1, time: '08:00-08:30', period: 'morning', available: true },
  { id: 2, time: '08:30-09:00', period: 'morning', available: true },
  { id: 3, time: '09:00-09:30', period: 'morning', available: false },
  { id: 4, time: '09:30-10:00', period: 'morning', available: true },
  { id: 5, time: '10:00-10:30', period: 'morning', available: true },
  { id: 6, time: '10:30-11:00', period: 'morning', available: false },
  { id: 7, time: '11:00-11:30', period: 'morning', available: true },
  { id: 8, time: '14:00-14:30', period: 'afternoon', available: true },
  { id: 9, time: '14:30-15:00', period: 'afternoon', available: true },
  { id: 10, time: '15:00-15:30', period: 'afternoon', available: false },
  { id: 11, time: '15:30-16:00', period: 'afternoon', available: true },
  { id: 12, time: '16:00-16:30', period: 'afternoon', available: true }
]

const filteredExaminations = computed(() => {
  let list = [...examinationTypes]
  
  if (selectedDepartment.value) {
    list = list.filter(item => item.department === selectedDepartment.value)
  }
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item => 
      item.name.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword)
    )
  }
  
  return list
})

const dateOptions = computed(() => {
  const dates = []
  const today = new Date()
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    const dateStr = date.toISOString().slice(0, 10)
    const weekDay = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()]
    const isToday = i === 0
    dates.push({
      value: dateStr,
      label: `${dateStr} ${isToday ? '(今天)' : ''} ${weekDay}`,
      isToday
    })
  }
  
  return dates
})

const morningSlots = computed(() => {
  return timeSlots.filter(slot => slot.period === 'morning')
})

const afternoonSlots = computed(() => {
  return timeSlots.filter(slot => slot.period === 'afternoon')
})

const selectExamination = (exam) => {
  selectedExamination.value = exam
}

const selectTimeSlot = (slot) => {
  if (!slot.available) {
    ElMessage.warning('该时段已约满，请选择其他时段')
    return
  }
  appointmentTime.value = slot.time
}

const handleBack = () => {
  router.push('/dashboard')
}

const handleSubmit = async () => {
  if (!selectedExamination.value) {
    ElMessage.warning('请选择检查项目')
    return
  }
  if (!appointmentDate.value) {
    ElMessage.warning('请选择预约日期')
    return
  }
  if (!appointmentTime.value) {
    ElMessage.warning('请选择预约时段')
    return
  }
  if (!formData.value.patientName) {
    ElMessage.warning('请输入患者姓名')
    return
  }
  if (!formData.value.patientPhone) {
    ElMessage.warning('请输入联系电话')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确认预约以下检查：\n\n检查项目：${selectedExamination.value.name}\n预约日期：${appointmentDate.value}\n预约时段：${appointmentTime.value}\n\n是否确认提交？`,
      '确认预约',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }
    )

    loading.value = true

    const newQueueRecord = {
      id: generateQueueId(),
      queueNo: generateQueueNo(selectedExamination.value.name),
      patientName: formData.value.patientName,
      patientId: currentUser.value.id || 1,
      patientPhone: formData.value.patientPhone,
      examinationTypeId: selectedExamination.value.id,
      examinationName: selectedExamination.value.name,
      department: selectedExamination.value.department,
      appointmentDate: appointmentDate.value,
      appointmentTime: appointmentTime.value,
      actualTime: null,
      currentPosition: 5,
      waitingCount: 4,
      estimatedWaitTime: selectedExamination.value.avgWaitTime * 1.5,
      status: 'waiting',
      roomNo: `${selectedExamination.value.name.split('检查')[0]}-${Math.floor(Math.random() * 3) + 1}室`,
      doctorName: '待分配',
      createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      updateTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    }

    queueRecords.push(newQueueRecord)

    loading.value = false
    ElMessage.success('预约成功！')
    
    router.push({
      path: '/queue-status',
      query: { id: newQueueRecord.id }
    })
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
      ElMessage.error('预约失败，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (currentUser.value) {
    formData.value.patientName = currentUser.value.username || ''
    formData.value.patientPhone = currentUser.value.phone || ''
  }
})
</script>

<template>
  <div class="appointment-container">
    <header class="appointment-header">
      <div class="header-left">
        <button class="back-btn" @click="handleBack">
          <el-icon :size="20">
            <ArrowLeft />
          </el-icon>
        </button>
        <div class="header-title">
          <h1 class="page-title">检查预约</h1>
          <p class="page-subtitle">选择检查项目，便捷预约</p>
        </div>
      </div>
    </header>

    <main class="appointment-main">
      <section class="section">
        <div class="section-header">
          <span class="section-dot" style="background: #3b82f6;"></span>
          <span class="section-title">选择检查项目</span>
        </div>
        
        <div class="search-wrapper">
          <div class="search-input-wrapper">
            <el-icon class="search-icon"><Search /></el-icon>
            <input
              v-model="searchKeyword"
              placeholder="搜索检查项目..."
              class="search-input-field"
            />
          </div>
          <el-select
            v-model="selectedDepartment"
            placeholder="选择科室"
            clearable
            class="dept-select"
          >
            <el-option
              v-for="dept in departments"
              :key="dept.id"
              :label="dept.name"
              :value="dept.value"
            />
          </el-select>
        </div>

        <div class="exam-grid">
          <div
            v-for="exam in filteredExaminations"
            :key="exam.id"
            class="exam-card"
            :class="{ 'is-selected': selectedExamination?.id === exam.id }"
            @click="selectExamination(exam)"
          >
            <div class="exam-icon-wrapper" :style="{ backgroundColor: selectedExamination?.id === exam.id ? '#eff6ff' : '#f8fafc' }">
              <el-icon :size="28" :color="selectedExamination?.id === exam.id ? '#3b82f6' : '#64748b'">
                <Document />
              </el-icon>
            </div>
            <div class="exam-content">
              <h3 class="exam-name">{{ exam.name }}</h3>
              <p class="exam-desc">{{ exam.description }}</p>
              <div class="exam-tags">
                <span class="exam-tag">
                  <el-icon :size="12"><Location /></el-icon>
                  {{ getDepartmentName(exam.department) }}
                </span>
                <span class="exam-tag">
                  <el-icon :size="12"><Clock /></el-icon>
                  约{{ exam.avgWaitTime }}分钟
                </span>
              </div>
            </div>
            <div class="exam-check" v-if="selectedExamination?.id === exam.id">
              <el-icon :size="20" color="#3b82f6"><Check /></el-icon>
            </div>
          </div>

          <div v-if="filteredExaminations.length === 0" class="empty-state">
            <el-empty description="未找到匹配的检查项目" />
          </div>
        </div>
      </section>

      <section class="section" v-if="selectedExamination">
        <div class="section-header">
          <span class="section-dot" style="background: #8b5cf6;"></span>
          <span class="section-title">预约信息</span>
        </div>

        <div class="info-card">
          <div class="info-summary">
            <div class="info-icon" style="background: #eff6ff;">
              <el-icon :size="24" color="#3b82f6"><Document /></el-icon>
            </div>
            <div class="info-detail">
              <h3 class="info-title">{{ selectedExamination.name }}</h3>
              <p class="info-desc">{{ selectedExamination.description }}</p>
              <div class="info-meta">
                <span class="meta-item">
                  <el-icon :size="14"><Location /></el-icon>
                  {{ getDepartmentName(selectedExamination.department) }}
                </span>
                <span class="meta-item">
                  <el-icon :size="14"><Clock /></el-icon>
                  平均等待约{{ selectedExamination.avgWaitTime }}分钟
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="form-section">
          <div class="form-group">
            <label class="form-label">预约日期</label>
            <el-select v-model="appointmentDate" placeholder="请选择预约日期" class="form-select">
              <el-option
                v-for="date in dateOptions"
                :key="date.value"
                :label="date.label"
                :value="date.value"
              />
            </el-select>
          </div>

          <div class="form-group">
            <label class="form-label">预约时段</label>
            
            <div class="time-section">
              <div class="time-group">
                <div class="time-group-header">
                  <el-icon :size="16" color="#f59e0b"><Sunny /></el-icon>
                  <span>上午</span>
                </div>
                <div class="time-grid">
                  <div
                    v-for="slot in morningSlots"
                    :key="slot.id"
                    class="time-item"
                    :class="{ 
                      'is-selected': appointmentTime === slot.time,
                      'is-disabled': !slot.available 
                    }"
                    @click="selectTimeSlot(slot)"
                  >
                    <span class="time-text">{{ slot.time }}</span>
                    <span v-if="!slot.available" class="time-badge">已满</span>
                  </div>
                </div>
              </div>

              <div class="time-group">
                <div class="time-group-header">
                  <el-icon :size="16" color="#6366f1"><Moon /></el-icon>
                  <span>下午</span>
                </div>
                <div class="time-grid">
                  <div
                    v-for="slot in afternoonSlots"
                    :key="slot.id"
                    class="time-item"
                    :class="{ 
                      'is-selected': appointmentTime === slot.time,
                      'is-disabled': !slot.available 
                    }"
                    @click="selectTimeSlot(slot)"
                  >
                    <span class="time-text">{{ slot.time }}</span>
                    <span v-if="!slot.available" class="time-badge">已满</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="form-divider">
            <span class="divider-text">患者信息</span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label">患者姓名</label>
              <div class="input-wrapper">
                <el-icon class="input-icon"><User /></el-icon>
                <input
                  v-model="formData.patientName"
                  placeholder="请输入患者姓名"
                  class="input-field"
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">联系电话</label>
              <div class="input-wrapper">
                <el-icon class="input-icon"><Phone /></el-icon>
                <input
                  v-model="formData.patientPhone"
                  placeholder="请输入联系电话"
                  class="input-field"
                />
              </div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">身份证号 <span class="optional">（选填）</span></label>
            <div class="input-wrapper">
              <input
                v-model="formData.patientIdCard"
                placeholder="请输入身份证号"
                class="input-field"
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">备注 <span class="optional">（选填）</span></label>
            <textarea
              v-model="formData.remark"
              placeholder="请输入备注信息"
              class="textarea-field"
              rows="3"
            ></textarea>
          </div>

          <div class="form-actions">
            <button class="btn-secondary" @click="handleBack">
              取消
            </button>
            <button class="btn-primary" @click="handleSubmit" :disabled="loading">
              <span v-if="loading">提交中...</span>
              <template v-else>
                <span>确认预约</span>
                <el-icon><ArrowRight /></el-icon>
              </template>
            </button>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.appointment-container {
  width: 100vw;
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
}

/* ===== Header ===== */
.appointment-header {
  height: 72px;
  background: #ffffff;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: #f8fafc;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #64748b;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: #eff6ff;
  color: #3b82f6;
}

.header-title {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.page-subtitle {
  font-size: 12px;
  color: #94a3b8;
  margin: 0;
}

/* ===== Main ===== */
.appointment-main {
  flex: 1;
  padding: 24px;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.section {
  margin-bottom: 32px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.section-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

/* ===== Search ===== */
.search-wrapper {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}

.search-input-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0 16px;
  transition: all 0.2s ease;
}

.search-input-wrapper:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.search-icon {
  color: #94a3b8;
}

.search-input-field {
  flex: 1;
  padding: 12px 12px;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #1e293b;
  outline: none;
}

.search-input-field::placeholder {
  color: #94a3b8;
}

.dept-select {
  width: 200px;
}

:deep(.dept-select .el-input__wrapper) {
  padding: 6px 16px;
  border-radius: 12px;
  box-shadow: 0 0 0 1px #e2e8f0 inset;
}

:deep(.dept-select:hover .el-input__wrapper) {
  box-shadow: 0 0 0 1px #cbd5e1 inset;
}

:deep(.dept-select.is-focus .el-input__wrapper) {
  box-shadow: 0 0 0 1px #3b82f6 inset;
}

/* ===== Exam Grid ===== */
.exam-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.exam-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.exam-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
  border-color: #e2e8f0;
}

.exam-card.is-selected {
  background: #eff6ff;
  border-color: #3b82f6;
}

.exam-icon-wrapper {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.exam-content {
  flex: 1;
  min-width: 0;
}

.exam-name {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 4px 0;
}

.exam-desc {
  font-size: 13px;
  color: #64748b;
  margin: 0 0 8px 0;
  line-height: 1.5;
}

.exam-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.exam-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: #f8fafc;
  border-radius: 6px;
  font-size: 12px;
  color: #64748b;
}

.exam-check {
  flex-shrink: 0;
}

.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px;
  background: #ffffff;
  border-radius: 16px;
}

/* ===== Info Card ===== */
.info-card {
  background: linear-gradient(135deg, #eff6ff 0%, #f0f9ff 100%);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
}

.info-summary {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.info-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.info-detail {
  flex: 1;
}

.info-title {
  font-size: 17px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 4px 0;
}

.info-desc {
  font-size: 14px;
  color: #64748b;
  margin: 0 0 10px 0;
}

.info-meta {
  display: flex;
  gap: 20px;
}

.meta-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #64748b;
}

/* ===== Form ===== */
.form-section {
  background: #ffffff;
  border-radius: 16px;
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #334155;
  margin-bottom: 8px;
}

.optional {
  font-weight: 400;
  color: #94a3b8;
}

.form-select {
  width: 100%;
}

:deep(.form-select .el-input__wrapper) {
  padding: 8px 16px;
  border-radius: 12px;
  box-shadow: 0 0 0 1px #e2e8f0 inset;
}

:deep(.form-select:hover .el-input__wrapper) {
  box-shadow: 0 0 0 1px #cbd5e1 inset;
}

:deep(.form-select.is-focus .el-input__wrapper) {
  box-shadow: 0 0 0 1px #3b82f6 inset;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 0 14px;
  transition: all 0.2s ease;
}

.input-wrapper:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.input-icon {
  color: #94a3b8;
}

.input-field {
  flex: 1;
  padding: 12px 12px;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #1e293b;
  outline: none;
}

.input-field::placeholder {
  color: #94a3b8;
}

.textarea-field {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  font-size: 14px;
  color: #1e293b;
  outline: none;
  resize: vertical;
  min-height: 80px;
  box-sizing: border-box;
  font-family: inherit;
  transition: all 0.2s ease;
}

.textarea-field:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.textarea-field::placeholder {
  color: #94a3b8;
}

/* ===== Time Selection ===== */
.time-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.time-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.time-group-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
}

.time-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.time-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 16px;
  background: #f8fafc;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
}

.time-item:hover:not(.is-disabled) {
  background: #eff6ff;
  border-color: #bfdbfe;
}

.time-item.is-selected {
  background: #3b82f6;
  border-color: #3b82f6;
}

.time-item.is-disabled {
  background: #f1f5f9;
  cursor: not-allowed;
  opacity: 0.6;
}

.time-text {
  font-size: 14px;
  color: #475569;
}

.time-item.is-selected .time-text {
  color: #ffffff;
}

.time-badge {
  font-size: 11px;
  color: #94a3b8;
  background: #e2e8f0;
  padding: 2px 8px;
  border-radius: 4px;
}

.time-item.is-selected .time-badge {
  display: none;
}

/* ===== Divider ===== */
.form-divider {
  display: flex;
  align-items: center;
  margin: 24px 0;
}

.form-divider::before,
.form-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #f1f5f9;
}

.divider-text {
  padding: 0 16px;
  font-size: 13px;
  font-weight: 500;
  color: #94a3b8;
}

/* ===== Actions ===== */
.form-actions {
  display: flex;
  gap: 16px;
  margin-top: 8px;
  padding-top: 20px;
  border-top: 1px solid #f1f5f9;
}

.btn-secondary {
  flex: 1;
  padding: 14px 24px;
  font-size: 15px;
  font-weight: 500;
  color: #475569;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

.btn-primary {
  flex: 1;
  padding: 14px 24px;
  font-size: 15px;
  font-weight: 500;
  color: #ffffff;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(59, 130, 246, 0.3);
}

.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* ===== Responsive ===== */
@media (max-width: 992px) {
  .exam-grid {
    grid-template-columns: 1fr;
  }

  .time-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .appointment-header {
    padding: 16px 20px;
    height: auto;
  }

  .appointment-main {
    padding: 16px;
  }

  .search-wrapper {
    flex-direction: column;
  }

  .dept-select {
    width: 100%;
  }

  .exam-grid {
    grid-template-columns: 1fr;
  }

  .exam-card {
    padding: 16px;
  }

  .exam-icon-wrapper {
    width: 44px;
    height: 44px;
  }

  .form-section {
    padding: 20px;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .time-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  .time-item {
    padding: 8px 12px;
  }

  .time-text {
    font-size: 13px;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .btn-secondary,
  .btn-primary {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .time-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>