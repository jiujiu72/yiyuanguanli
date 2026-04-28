<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Plus, 
  Search, 
  Minus,
  Document,
  User,
  Edit,
  Delete,
  ArrowLeft,
  Check,
  Close,
  Grid
} from '@element-plus/icons-vue'
import { getUserInfo } from '../../utils/auth'
import {
  medicines,
  searchMedicines,
  getMedicineById,
  generatePrescriptionId,
  generatePrescriptionNo,
  generateMedicineItemId,
  prescriptions,
  getPrescriptionById
} from '../../utils/prescriptionData'
import {
  getTemplatesByDoctor,
  searchTemplates,
  getTemplateById,
  incrementTemplateUseCount,
  getTemplateCategoryName,
  prescriptionTemplateCategories
} from '../../utils/prescriptionTemplateData'

const router = useRouter()
const route = useRoute()

const currentUser = computed(() => {
  return getUserInfo() || { username: '医生', id: 1, department: 'internal_medicine' }
})

const loading = ref(false)
const isEditMode = ref(false)
const editingPrescription = ref(null)

const formData = ref({
  patientName: '',
  patientGender: '男',
  patientAge: '',
  patientIdCard: '',
  patientPhone: '',
  diagnosis: '',
  remark: '',
  medicines: []
})

const medicineSearch = ref('')
const medicineDialogVisible = ref(false)
const selectedMedicine = ref(null)
const medicineQuantity = ref(1)
const medicineUsage = ref('口服')
const medicineDosage = ref('')
const medicineCourse = ref('')
const medicineRemark = ref('')

const templateDialogVisible = ref(false)
const templateSearch = ref('')
const templateCategoryFilter = ref('')
const selectedTemplate = ref(null)

const usageOptions = [
  '口服',
  '外用',
  '冲服',
  '含服',
  '肌肉注射',
  '静脉注射',
  '静脉滴注',
  '外用涂抹',
  '滴眼',
  '滴耳',
  '滴鼻'
]

const filteredMedicines = computed(() => {
  return searchMedicines(medicineSearch.value)
})

const totalAmount = computed(() => {
  return formData.value.medicines.reduce((sum, item) => sum + item.subtotal, 0)
})

const availableTemplates = computed(() => {
  const doctorId = currentUser.value?.id || 1
  let templates = getTemplatesByDoctor(doctorId, true)
  
  if (templateCategoryFilter.value) {
    templates = templates.filter(t => t.category === templateCategoryFilter.value)
  }
  
  if (templateSearch.value) {
    templates = searchTemplates(templateSearch.value, doctorId)
  }
  
  return templates
})

const openTemplateDialog = () => {
  templateSearch.value = ''
  templateCategoryFilter.value = ''
  selectedTemplate.value = null
  templateDialogVisible.value = true
}

const closeTemplateDialog = () => {
  templateDialogVisible.value = false
}

const selectTemplate = (template) => {
  selectedTemplate.value = selectedTemplate.value?.id === template.id ? null : template
}

const applyTemplate = () => {
  if (!selectedTemplate.value) {
    return
  }
  
  const template = selectedTemplate.value
  incrementTemplateUseCount(template.id)
  
  if (template.diagnosis) {
    formData.value.diagnosis = template.diagnosis
  }
  if (template.remark) {
    formData.value.remark = template.remark
  }
  
  const existingMedicines = [...formData.value.medicines]
  const templateMedicines = template.medicines.map(m => ({
    ...m,
    id: generateMedicineItemId()
  }))
  
  templateMedicines.forEach(newMed => {
    const exists = existingMedicines.some(m => m.medicineId === newMed.medicineId)
    if (!exists) {
      existingMedicines.push(newMed)
    }
  })
  
  formData.value.medicines = existingMedicines
  
  ElMessage.success(`已应用模板：${template.name}`)
  closeTemplateDialog()
}

const handleBack = () => {
  router.push('/doctor/prescriptions')
}

const openMedicineDialog = () => {
  medicineSearch.value = ''
  selectedMedicine.value = null
  medicineQuantity.value = 1
  medicineUsage.value = '口服'
  medicineDosage.value = ''
  medicineCourse.value = ''
  medicineRemark.value = ''
  medicineDialogVisible.value = true
}

const closeMedicineDialog = () => {
  medicineDialogVisible.value = false
}

const selectMedicine = (medicine) => {
  selectedMedicine.value = medicine
  medicineDosage.value = medicine.dosage || ''
}

const addMedicine = () => {
  if (!selectedMedicine.value) {
    ElMessage.warning('请选择药品')
    return
  }
  if (medicineQuantity.value < 1) {
    ElMessage.warning('请输入有效的药品数量')
    return
  }

  const existingIndex = formData.value.medicines.findIndex(
    item => item.medicineId === selectedMedicine.value.id
  )

  if (existingIndex >= 0) {
    ElMessage.warning('该药品已在处方中')
    return
  }

  const medicineItem = {
    id: generateMedicineItemId(),
    medicineId: selectedMedicine.value.id,
    medicineName: selectedMedicine.value.name,
    specification: selectedMedicine.value.specification,
    unit: selectedMedicine.value.unit,
    quantity: medicineQuantity.value,
    price: selectedMedicine.value.price,
    subtotal: selectedMedicine.value.price * medicineQuantity.value,
    usage: medicineUsage.value,
    dosage: medicineDosage.value,
    course: medicineCourse.value,
    remark: medicineRemark.value
  }

  formData.value.medicines.push(medicineItem)
  closeMedicineDialog()
  ElMessage.success('药品已添加')
}

const removeMedicine = (index) => {
  formData.value.medicines.splice(index, 1)
  ElMessage.info('药品已移除')
}

const updateMedicineQuantity = (index, delta) => {
  const medicine = formData.value.medicines[index]
  const newQuantity = medicine.quantity + delta
  if (newQuantity < 1) {
    ElMessage.warning('药品数量不能少于1')
    return
  }
  medicine.quantity = newQuantity
  medicine.subtotal = medicine.price * newQuantity
}

const savePrescription = async () => {
  if (!formData.value.patientName) {
    ElMessage.warning('请输入患者姓名')
    return
  }
  if (!formData.value.patientAge) {
    ElMessage.warning('请输入患者年龄')
    return
  }
  if (!formData.value.diagnosis) {
    ElMessage.warning('请输入诊断信息')
    return
  }
  if (formData.value.medicines.length === 0) {
    ElMessage.warning('请至少添加一种药品')
    return
  }

  loading.value = true

  try {
    if (isEditMode.value && editingPrescription.value) {
      const index = prescriptions.findIndex(p => p.id === editingPrescription.value.id)
      if (index >= 0) {
        prescriptions[index] = {
          ...prescriptions[index],
          patientName: formData.value.patientName,
          patientGender: formData.value.patientGender,
          patientAge: parseInt(formData.value.patientAge),
          patientIdCard: formData.value.patientIdCard,
          diagnosis: formData.value.diagnosis,
          remark: formData.value.remark,
          medicines: formData.value.medicines,
          totalAmount: totalAmount.value,
          updateTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
        }
      }
      ElMessage.success('处方已保存')
    } else {
      const newPrescription = {
        id: generatePrescriptionId(),
        prescriptionNo: generatePrescriptionNo(),
        patientId: null,
        patientName: formData.value.patientName,
        patientGender: formData.value.patientGender,
        patientAge: parseInt(formData.value.patientAge),
        patientIdCard: formData.value.patientIdCard,
        doctorId: currentUser.value.id || 1,
        doctorName: currentUser.value.username,
        department: currentUser.value.department || 'internal_medicine',
        departmentName: getDepartmentName(currentUser.value.department || 'internal_medicine'),
        diagnosis: formData.value.diagnosis,
        remark: formData.value.remark,
        status: 'pending_review',
        totalAmount: totalAmount.value,
        createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
        updateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
        dispenseTime: null,
        dispenseBy: null,
        medicines: formData.value.medicines
      }

      prescriptions.push(newPrescription)
      ElMessage.success('处方已保存')
    }

    setTimeout(() => {
      loading.value = false
      router.push('/doctor/prescriptions')
    }, 500)
  } catch (error) {
    loading.value = false
    console.error(error)
    ElMessage.error('保存失败，请稍后重试')
  }
}

const submitForReview = async () => {
  if (!formData.value.patientName) {
    ElMessage.warning('请输入患者姓名')
    return
  }
  if (!formData.value.patientAge) {
    ElMessage.warning('请输入患者年龄')
    return
  }
  if (!formData.value.diagnosis) {
    ElMessage.warning('请输入诊断信息')
    return
  }
  if (formData.value.medicines.length === 0) {
    ElMessage.warning('请至少添加一种药品')
    return
  }

  try {
    await ElMessageBox.confirm(
      '确认提交处方进行审核？提交后将无法修改。',
      '确认提交',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    loading.value = true

    const newPrescription = {
      id: generatePrescriptionId(),
      prescriptionNo: generatePrescriptionNo(),
      patientId: null,
      patientName: formData.value.patientName,
      patientGender: formData.value.patientGender,
      patientAge: parseInt(formData.value.patientAge),
      patientIdCard: formData.value.patientIdCard,
      doctorId: currentUser.value.id || 1,
      doctorName: currentUser.value.username,
      department: currentUser.value.department || 'internal_medicine',
      departmentName: getDepartmentName(currentUser.value.department || 'internal_medicine'),
      diagnosis: formData.value.diagnosis,
      remark: formData.value.remark,
      status: 'reviewed',
      totalAmount: totalAmount.value,
      createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      updateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      dispenseTime: null,
      dispenseBy: null,
      medicines: formData.value.medicines
    }

    prescriptions.push(newPrescription)

    setTimeout(() => {
      loading.value = false
      ElMessage.success('处方已提交审核')
      router.push('/doctor/prescriptions')
    }, 500)
  } catch (error) {
    loading.value = false
    if (error !== 'cancel') {
      console.error(error)
      ElMessage.error('提交失败，请稍后重试')
    }
  }
}

const getDepartmentName = (value) => {
  const deptMap = {
    'internal_medicine': '内科',
    'surgery': '外科',
    'pediatrics': '儿科',
    'obstetrics_gynecology': '妇产科',
    'orthopedics': '骨科',
    'ophthalmology': '眼科',
    'ent': '耳鼻喉科',
    'dermatology': '皮肤科',
    'dentistry': '口腔科',
    'chinese_medicine': '中医科'
  }
  return deptMap[value] || value
}

const resetForm = () => {
  formData.value = {
    patientName: '',
    patientGender: '男',
    patientAge: '',
    patientIdCard: '',
    patientPhone: '',
    diagnosis: '',
    remark: '',
    medicines: []
  }
}

onMounted(() => {
  const prescriptionId = route.query.id
  if (prescriptionId) {
    const prescription = getPrescriptionById(parseInt(prescriptionId))
    if (prescription && prescription.status === 'pending_review') {
      isEditMode.value = true
      editingPrescription.value = prescription
      formData.value = {
        patientName: prescription.patientName,
        patientGender: prescription.patientGender,
        patientAge: prescription.patientAge.toString(),
        patientIdCard: prescription.patientIdCard || '',
        patientPhone: '',
        diagnosis: prescription.diagnosis,
        remark: prescription.remark || '',
        medicines: [...prescription.medicines]
      }
    }
  }
})
</script>

<template>
  <div class="prescription-create-container">
    <div class="page-header">
      <div class="header-left">
        <el-icon class="back-icon" @click="handleBack">
          <ArrowLeft />
        </el-icon>
        <h2 class="page-title">{{ isEditMode ? '修改处方' : '开具新处方' }}</h2>
      </div>
      <div class="header-right">
        <el-button @click="handleBack">
          <el-icon><Close /></el-icon>
          取消
        </el-button>
        <el-button type="warning" @click="openTemplateDialog">
          <el-icon><Grid /></el-icon>
          使用模板
        </el-button>
        <el-button type="primary" @click="savePrescription" :loading="loading">
          <el-icon><Document /></el-icon>
          保存草稿
        </el-button>
        <el-button type="success" @click="submitForReview" :loading="loading">
          <el-icon><Check /></el-icon>
          提交审核
        </el-button>
      </div>
    </div>

    <el-card class="section-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">患者信息</span>
          <el-tag type="info" effect="light">必填</el-tag>
        </div>
      </template>

      <el-form :model="formData" label-width="100px" class="patient-form">
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="患者姓名" required>
              <el-input v-model="formData.patientName" placeholder="请输入患者姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="性别">
              <el-radio-group v-model="formData.patientGender">
                <el-radio label="男">男</el-radio>
                <el-radio label="女">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="年龄" required>
              <el-input-number 
                v-model="formData.patientAge" 
                :min="0" 
                :max="150"
                placeholder="请输入年龄"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="身份证号">
              <el-input v-model="formData.patientIdCard" placeholder="请输入身份证号（选填）" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="formData.patientPhone" placeholder="请输入联系电话（选填）" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <el-card class="section-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">诊断信息</span>
          <el-tag type="info" effect="light">必填</el-tag>
        </div>
      </template>

      <el-form :model="formData" label-width="100px">
        <el-form-item label="诊断" required>
          <el-input
            v-model="formData.diagnosis"
            type="textarea"
            :rows="3"
            placeholder="请输入诊断结果"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息（选填）"
          />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="section-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">药品清单</span>
          <el-tag type="info" effect="light">至少添加一种药品</el-tag>
          <el-button type="primary" size="small" @click="openMedicineDialog">
            <el-icon><Plus /></el-icon>
            添加药品
          </el-button>
        </div>
      </template>

      <el-table 
        :data="formData.medicines" 
        style="width: 100%"
        class="medicine-table"
        :empty-text="'请添加药品'"
      >
        <el-table-column prop="medicineName" label="药品名称" min-width="150">
          <template #default="scope">
            <div class="medicine-name-cell">
              <span class="medicine-name">{{ scope.row.medicineName }}</span>
              <span class="medicine-spec">{{ scope.row.specification }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="数量" width="150">
          <template #default="scope">
            <div class="quantity-control">
              <el-button 
                size="small" 
                :icon="Minus"
                @click="updateMedicineQuantity(scope.$index, -1)"
              />
              <span class="quantity-value">{{ scope.row.quantity }} {{ scope.row.unit }}</span>
              <el-button 
                size="small" 
                :icon="Plus"
                @click="updateMedicineQuantity(scope.$index, 1)"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="usage" label="用法" width="100" />
        <el-table-column prop="dosage" label="用量" min-width="120" show-overflow-tooltip />
        <el-table-column prop="course" label="疗程" width="100" show-overflow-tooltip />
        <el-table-column label="单价" width="100">
          <template #default="scope">
            <span class="price">¥{{ scope.row.price.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="小计" width="100">
          <template #default="scope">
            <span class="subtotal">¥{{ scope.row.subtotal.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="scope">
            <el-button type="danger" link @click="removeMedicine(scope.$index)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="total-section" v-if="formData.medicines.length > 0">
        <div class="total-info">
          <span class="total-label">处方总金额：</span>
          <span class="total-amount">¥{{ totalAmount.toFixed(2) }}</span>
        </div>
      </div>
    </el-card>

    <el-dialog 
      v-model="medicineDialogVisible" 
      title="选择药品" 
      width="800px"
      :close-on-click-modal="false"
    >
      <div class="medicine-dialog-content">
        <div class="search-section">
          <el-input
            v-model="medicineSearch"
            placeholder="搜索药品名称、规格、厂家..."
            prefix-icon="Search"
            clearable
            style="width: 100%; max-width: 400px"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>

        <div class="medicine-list">
          <div
            v-for="medicine in filteredMedicines"
            :key="medicine.id"
            class="medicine-item"
            :class="{ 'is-selected': selectedMedicine?.id === medicine.id }"
            @click="selectMedicine(medicine)"
          >
            <div class="medicine-info">
              <div class="medicine-title">{{ medicine.name }}</div>
              <div class="medicine-meta">
                <el-tag size="small" type="info">{{ medicine.specification }}</el-tag>
                <span class="manufacturer">{{ medicine.manufacturer }}</span>
              </div>
              <div class="medicine-price">
                <span class="price-label">单价：</span>
                <span class="price-value">¥{{ medicine.price.toFixed(2) }}/{{ medicine.unit }}</span>
              </div>
            </div>
            <div class="medicine-selector">
              <el-radio :model-value="selectedMedicine?.id === medicine.id" />
            </div>
          </div>

          <div v-if="filteredMedicines.length === 0" class="empty-medicines">
            <el-empty description="未找到匹配的药品" />
          </div>
        </div>

        <el-divider v-if="selectedMedicine" />

        <div v-if="selectedMedicine" class="medicine-detail-section">
          <h4 class="detail-title">药品信息</h4>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="药品名称">{{ selectedMedicine.name }}</el-descriptions-item>
            <el-descriptions-item label="规格">{{ selectedMedicine.specification }}</el-descriptions-item>
            <el-descriptions-item label="生产厂家">{{ selectedMedicine.manufacturer }}</el-descriptions-item>
            <el-descriptions-item label="单价">¥{{ selectedMedicine.price.toFixed(2) }}/{{ selectedMedicine.unit }}</el-descriptions-item>
          </el-descriptions>

          <el-form label-width="100px" class="detail-form" style="margin-top: 16px">
            <el-row :gutter="24">
              <el-col :span="8">
                <el-form-item label="数量">
                  <el-input-number 
                    v-model="medicineQuantity" 
                    :min="1" 
                    :max="100"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="用法">
                  <el-select v-model="medicineUsage" placeholder="请选择用法" style="width: 100%">
                    <el-option
                      v-for="usage in usageOptions"
                      :key="usage"
                      :label="usage"
                      :value="usage"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="疗程">
                  <el-input v-model="medicineCourse" placeholder="如：7天" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="24">
              <el-col :span="12">
                <el-form-item label="用量">
                  <el-input 
                    v-model="medicineDosage" 
                    placeholder="如：一次1粒，一日3次"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="备注">
                  <el-input v-model="medicineRemark" placeholder="如：饭后服用" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </div>

      <template #footer>
        <el-button @click="closeMedicineDialog">取消</el-button>
        <el-button type="primary" @click="addMedicine" :disabled="!selectedMedicine">
          <el-icon><Plus /></el-icon>
          添加到处方
        </el-button>
      </template>
    </el-dialog>

    <el-dialog 
      v-model="templateDialogVisible" 
      title="选择处方模板" 
      width="800px"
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
              v-for="cat in prescriptionTemplateCategories"
              :key="cat.value"
              :label="cat.name"
              :value="cat.value"
            />
          </el-select>
          <el-input
            v-model="templateSearch"
            placeholder="搜索模板名称、诊断..."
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
              <div class="template-diagnosis">
                <span class="label">诊断：</span>
                <span>{{ template.diagnosis }}</span>
              </div>
              <div class="template-medicines">
                <span class="label">药品：</span>
                <span>{{ template.medicines.length }} 种</span>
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
          <h4 class="detail-title">模板详情</h4>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="模板名称">{{ selectedTemplate.name }}</el-descriptions-item>
            <el-descriptions-item label="分类">{{ selectedTemplate.categoryName }}</el-descriptions-item>
            <el-descriptions-item label="医生">{{ selectedTemplate.doctorName }}</el-descriptions-item>
            <el-descriptions-item label="使用次数">{{ selectedTemplate.useCount }}</el-descriptions-item>
          </el-descriptions>
          
          <div class="template-desc" style="margin-top: 16px">
            <span class="label">描述：</span>
            <span>{{ selectedTemplate.description }}</span>
          </div>
          
          <div class="template-remark" style="margin-top: 8px">
            <span class="label">备注：</span>
            <span>{{ selectedTemplate.remark }}</span>
          </div>

          <h4 class="detail-title" style="margin-top: 20px">药品清单</h4>
          <el-table :data="selectedTemplate.medicines" size="small" border>
            <el-table-column prop="medicineName" label="药品名称" min-width="150" />
            <el-table-column prop="specification" label="规格" width="120" />
            <el-table-column prop="quantity" label="数量" width="80">
              <template #default="scope">
                {{ scope.row.quantity }} {{ scope.row.unit }}
              </template>
            </el-table-column>
            <el-table-column prop="usage" label="用法" width="80" />
            <el-table-column prop="dosage" label="用量" min-width="150" show-overflow-tooltip />
            <el-table-column prop="course" label="疗程" width="80" />
          </el-table>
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
.prescription-create-container {
  width: 100%;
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
  font-size: 20px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.header-right {
  display: flex;
  gap: 12px;
}

.section-card {
  margin-bottom: 24px;
  border-radius: 12px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  flex: 1;
}

.patient-form {
  max-width: 800px;
}

.medicine-table {
  margin-top: 16px;
}

.medicine-name-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.medicine-name {
  font-weight: 600;
  color: #303133;
}

.medicine-spec {
  font-size: 12px;
  color: #909399;
}

.quantity-control {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.quantity-value {
  font-weight: 600;
  color: #409eff;
  min-width: 60px;
  text-align: center;
}

.price,
.subtotal {
  font-weight: 600;
  color: #f56c6c;
}

.total-section {
  display: flex;
  justify-content: flex-end;
  padding-top: 20px;
  margin-top: 20px;
  border-top: 1px solid #ebeef5;
}

.total-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.total-label {
  font-size: 16px;
  color: #606266;
}

.total-amount {
  font-size: 24px;
  font-weight: 700;
  color: #f56c6c;
}

.medicine-dialog-content {
  max-height: 600px;
  overflow-y: auto;
}

.search-section {
  margin-bottom: 16px;
}

.medicine-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 300px;
  overflow-y: auto;
}

.medicine-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  border: 2px solid transparent;
}

.medicine-item:hover {
  background: #f0f7ff;
}

.medicine-item.is-selected {
  background: #ecf5ff;
  border-color: #409eff;
}

.medicine-info {
  flex: 1;
}

.medicine-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.medicine-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.manufacturer {
  font-size: 13px;
  color: #909399;
}

.medicine-price {
  display: flex;
  align-items: center;
  gap: 4px;
}

.price-label {
  font-size: 13px;
  color: #909399;
}

.price-value {
  font-size: 16px;
  font-weight: 600;
  color: #f56c6c;
}

.empty-medicines {
  padding: 40px;
}

.detail-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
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
  max-height: 350px;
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

.template-diagnosis,
.template-medicines {
  font-size: 13px;
  color: #606266;
  margin-bottom: 4px;
}

.template-diagnosis .label,
.template-medicines .label,
.template-desc .label,
.template-remark .label {
  color: #909399;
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

.template-desc,
.template-remark {
  font-size: 13px;
  color: #606266;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .header-right {
    width: 100%;
    flex-wrap: wrap;
  }

  .header-right .el-button {
    flex: 1;
    min-width: auto;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .card-header .el-button {
    width: 100%;
  }

  .total-section {
    justify-content: center;
  }
}
</style>