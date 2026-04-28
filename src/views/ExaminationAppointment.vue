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
  ArrowLeft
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

const availableTimeSlots = computed(() => {
  return timeSlots
})

const morningSlots = computed(() => {
  return availableTimeSlots.value.filter(slot => slot.period === 'morning')
})

const afternoonSlots = computed(() => {
  return availableTimeSlots.value.filter(slot => slot.period === 'afternoon')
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
  <div class="examination-appointment-container">
    <div class="header">
      <div class="header-left">
        <el-icon class="back-icon" @click="handleBack">
          <ArrowLeft />
        </el-icon>
        <span class="page-title">检查预约</span>
      </div>
      <div class="header-right">
        <span class="user-name">{{ currentUser.username }}</span>
      </div>
    </div>

    <div class="main-content">
      <el-card class="search-card">
        <template #header>
          <span class="card-title">选择检查项目</span>
        </template>
        <div class="search-section">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索检查项目..."
            prefix-icon="Search"
            clearable
            class="search-input"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <el-select
            v-model="selectedDepartment"
            placeholder="选择科室"
            clearable
            class="department-select"
          >
            <el-option
              v-for="dept in departments"
              :key="dept.id"
              :label="dept.name"
              :value="dept.value"
            />
          </el-select>
        </div>

        <div class="examination-list">
          <div
            v-for="exam in filteredExaminations"
            :key="exam.id"
            class="examination-item"
            :class="{ 'is-selected': selectedExamination?.id === exam.id }"
            @click="selectExamination(exam)"
          >
            <div class="exam-icon" :style="{ backgroundColor: selectedExamination?.id === exam.id ? '#409eff' : '#f0f9eb' }">
              <el-icon :size="24" :color="selectedExamination?.id === exam.id ? '#fff' : '#67c23a'">
                <Document />
              </el-icon>
            </div>
            <div class="exam-info">
              <div class="exam-name">{{ exam.name }}</div>
              <div class="exam-desc">{{ exam.description }}</div>
              <div class="exam-meta">
                <el-tag size="small" type="info">
                  <el-icon><Location /></el-icon>
                  {{ getDepartmentName(exam.department) }}
                </el-tag>
                <el-tag size="small" type="warning">
                  <el-icon><Clock /></el-icon>
                  平均等待约{{ exam.avgWaitTime }}分钟
                </el-tag>
              </div>
            </div>
            <div class="exam-select-indicator">
              <el-icon v-if="selectedExamination?.id === exam.id" :size="24" color="#409eff">
                <el-icon><Check /></el-icon>
              </el-icon>
            </div>
          </div>

          <div v-if="filteredExaminations.length === 0" class="empty-examinations">
            <el-empty description="未找到匹配的检查项目" />
          </div>
        </div>
      </el-card>

      <el-card class="selected-card" v-if="selectedExamination">
        <template #header>
          <span class="card-title">已选择项目</span>
        </template>
        <div class="selected-info">
          <div class="selected-item">
            <div class="selected-icon">
              <el-icon :size="28" color="#409eff">
                <Document />
              </el-icon>
            </div>
            <div class="selected-detail">
              <div class="selected-name">{{ selectedExamination.name }}</div>
              <div class="selected-desc">{{ selectedExamination.description }}</div>
              <div class="selected-meta">
                <span class="meta-item">
                  <el-icon><Location /></el-icon>
                  {{ getDepartmentName(selectedExamination.department) }}
                </span>
                <span class="meta-item">
                  <el-icon><Clock /></el-icon>
                  平均等待约{{ selectedExamination.avgWaitTime }}分钟
                </span>
              </div>
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="appointment-card">
        <template #header>
          <span class="card-title">预约信息</span>
        </template>

        <el-form :model="formData" label-width="120px" class="appointment-form">
          <el-form-item label="预约日期">
            <el-select v-model="appointmentDate" placeholder="请选择预约日期" style="width: 100%">
              <el-option
                v-for="date in dateOptions"
                :key="date.value"
                :label="date.label"
                :value="date.value"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="预约时段">
            <div class="time-slots-section">
              <div class="slot-group">
                <div class="slot-group-title">
                  <el-icon><Sunny /></el-icon>
                  上午
                </div>
                <div class="slot-list">
                  <div
                    v-for="slot in morningSlots"
                    :key="slot.id"
                    class="slot-item"
                    :class="{ 'is-selected': appointmentTime === slot.time, 'is-unavailable': !slot.available }"
                    @click="selectTimeSlot(slot)"
                  >
                    {{ slot.time }}
                    <el-tag v-if="!slot.available" size="mini" type="info" effect="plain">已满</el-tag>
                  </div>
                </div>
              </div>

              <div class="slot-group">
                <div class="slot-group-title">
                  <el-icon><Moon /></el-icon>
                  下午
                </div>
                <div class="slot-list">
                  <div
                    v-for="slot in afternoonSlots"
                    :key="slot.id"
                    class="slot-item"
                    :class="{ 'is-selected': appointmentTime === slot.time, 'is-unavailable': !slot.available }"
                    @click="selectTimeSlot(slot)"
                  >
                    {{ slot.time }}
                    <el-tag v-if="!slot.available" size="mini" type="info" effect="plain">已满</el-tag>
                  </div>
                </div>
              </div>
            </div>
          </el-form-item>

          <el-divider content-position="left">患者信息</el-divider>

          <el-form-item label="患者姓名">
            <el-input v-model="formData.patientName" placeholder="请输入患者姓名">
              <template #prefix>
                <el-icon><User /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item label="联系电话">
            <el-input v-model="formData.patientPhone" placeholder="请输入联系电话">
              <template #prefix>
                <el-icon><Phone /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item label="身份证号">
            <el-input v-model="formData.patientIdCard" placeholder="请输入身份证号（选填）" />
          </el-form-item>

          <el-form-item label="备注">
            <el-input
              v-model="formData.remark"
              type="textarea"
              :rows="3"
              placeholder="请输入备注信息（选填）"
            />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" size="large" @click="handleSubmit" :loading="loading">
              <el-icon><Check /></el-icon>
              确认预约
            </el-button>
            <el-button size="large" @click="handleBack">取消</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.examination-appointment-container {
  width: 100vw;
  height: 100vh;
  background: #f5f7fa;
  display: flex;
  flex-direction: column;
}

.header {
  height: 60px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-icon {
  font-size: 20px;
  color: #606266;
  cursor: pointer;
  transition: color 0.3s;
}

.back-icon:hover {
  color: #409eff;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-name {
  font-size: 14px;
  color: #606266;
}

.main-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.search-card,
.selected-card,
.appointment-card {
  margin-bottom: 24px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.search-section {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.search-input {
  flex: 1;
}

.department-select {
  width: 200px;
}

.examination-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.examination-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: #fafafa;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
}

.examination-item:hover {
  background: #f0f7ff;
}

.examination-item.is-selected {
  background: #ecf5ff;
  border-color: #409eff;
}

.exam-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.exam-info {
  flex: 1;
  min-width: 0;
}

.exam-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.exam-desc {
  font-size: 13px;
  color: #909399;
  margin-bottom: 8px;
}

.exam-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.exam-select-indicator {
  width: 32px;
  display: flex;
  justify-content: center;
}

.empty-examinations {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px;
}

.selected-card {
  background: linear-gradient(135deg, #ecf5ff 0%, #e6f7ff 100%);
  border: none;
}

.selected-info {
  display: flex;
  align-items: center;
}

.selected-item {
  display: flex;
  align-items: center;
  gap: 16px;
}

.selected-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.selected-detail {
  flex: 1;
}

.selected-name {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.selected-desc {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.selected-meta {
  display: flex;
  gap: 24px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #606266;
}

.time-slots-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.slot-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.slot-group-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #606266;
}

.slot-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.slot-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  background: #f5f7fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
  font-size: 14px;
  color: #606266;
}

.slot-item:hover:not(.is-unavailable) {
  background: #ecf5ff;
  border-color: #409eff;
  color: #409eff;
}

.slot-item.is-selected {
  background: #409eff;
  border-color: #409eff;
  color: #ffffff;
}

.slot-item.is-unavailable {
  background: #f4f4f5;
  color: #c0c4cc;
  cursor: not-allowed;
}

.appointment-form {
  max-width: 600px;
}

@media (max-width: 768px) {
  .main-content {
    padding: 16px;
  }

  .search-section {
    flex-direction: column;
  }

  .department-select {
    width: 100%;
  }

  .examination-list {
    grid-template-columns: 1fr;
  }

  .header {
    padding: 0 16px;
  }

  .slot-list {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  .slot-item {
    padding: 8px 12px;
    font-size: 12px;
  }
}
</style>