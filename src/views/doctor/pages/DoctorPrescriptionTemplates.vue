<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, 
  Refresh,
  Plus,
  Minus,
  Edit,
  View,
  Delete,
  Document,
  User,
  List,
  Upload,
  Star,
  Filter
} from '@element-plus/icons-vue'
import { getUserInfo } from '../../../utils/auth'
import {
  prescriptionTemplates,
  prescriptionTemplateCategories,
  getTemplatesByDoctor,
  getTemplatesByCategory,
  getPublicTemplates,
  getTemplateById,
  searchTemplates,
  getTemplateCategoryName,
  incrementTemplateUseCount,
  generateTemplateId,
  generateTemplateNo,
  prescriptionTemplates as templatesData
} from '../../../utils/prescriptionTemplateData'
import {
  medicines,
  searchMedicines,
  getMedicineById,
  generateMedicineItemId
} from '../../../utils/prescriptionData'
import ImageUpload from '../../../components/ImageUpload.vue'

const router = useRouter()

const currentDoctorId = ref(null)
const loading = ref(false)
const showDetail = ref(false)
const showForm = ref(false)
const showMedicineDialog = ref(false)
const selectedTemplate = ref(null)
const editingTemplate = ref(null)
const activeTab = ref('my')

const searchForm = reactive({
  category: '',
  keyword: '',
  isPublic: null
})

const templateForm = reactive({
  name: '',
  category: 'cold_fever',
  description: '',
  diagnosis: '',
  remark: '',
  isPublic: false,
  medicines: [],
  medicineImages: []
})

const medicineSearch = ref('')
const selectedMedicine = ref(null)
const medicineQuantity = ref(1)
const medicineUsage = ref('口服')
const medicineDosage = ref('')
const medicineCourse = ref('')
const medicineRemark = ref('')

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

const filteredTemplates = computed(() => {
  let result = []
  
  if (activeTab.value === 'my') {
    result = currentDoctorId.value 
      ? getTemplatesByDoctor(currentDoctorId.value, false)
      : []
  } else if (activeTab.value === 'public') {
    result = getPublicTemplates()
  } else {
    result = currentDoctorId.value 
      ? getTemplatesByDoctor(currentDoctorId.value, true)
      : getPublicTemplates()
  }
  
  if (searchForm.category) {
    result = result.filter(t => t.category === searchForm.category)
  }
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(t => 
      t.name.toLowerCase().includes(keyword) ||
      t.description.toLowerCase().includes(keyword) ||
      t.diagnosis.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.isPublic === true) {
    result = result.filter(t => t.isPublic)
  } else if (searchForm.isPublic === false) {
    result = result.filter(t => !t.isPublic)
  }
  
  return result.sort((a, b) => b.useCount - a.useCount)
})

const filteredMedicines = computed(() => {
  return searchMedicines(medicineSearch.value)
})

const totalAmount = computed(() => {
  return templateForm.medicines.reduce((sum, item) => sum + item.subtotal, 0)
})

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 300)
}

const handleReset = () => {
  searchForm.category = ''
  searchForm.keyword = ''
  searchForm.isPublic = null
  handleSearch()
}

const handleRefresh = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

const openTemplateDetail = (template) => {
  selectedTemplate.value = template
  showDetail.value = true
}

const openTemplateForm = (template = null) => {
  editingTemplate.value = template
  if (template) {
    templateForm.name = template.name
    templateForm.category = template.category
    templateForm.description = template.description
    templateForm.diagnosis = template.diagnosis
    templateForm.remark = template.remark
    templateForm.isPublic = template.isPublic
    templateForm.medicines = [...template.medicines]
    templateForm.medicineImages = template.medicineImages || []
  } else {
    resetForm()
  }
  showForm.value = true
}

const resetForm = () => {
  templateForm.name = ''
  templateForm.category = 'cold_fever'
  templateForm.description = ''
  templateForm.diagnosis = ''
  templateForm.remark = ''
  templateForm.isPublic = false
  templateForm.medicines = []
  templateForm.medicineImages = []
}

const handleSaveTemplate = () => {
  if (!templateForm.name) {
    ElMessage.warning('请输入模板名称')
    return
  }
  if (!templateForm.category) {
    ElMessage.warning('请选择模板分类')
    return
  }
  if (!templateForm.diagnosis) {
    ElMessage.warning('请输入诊断信息')
    return
  }
  if (templateForm.medicines.length === 0) {
    ElMessage.warning('请至少添加一种药品')
    return
  }
  
  const userInfo = getUserInfo()
  
  if (editingTemplate.value) {
    const index = templatesData.findIndex(t => t.id === editingTemplate.value.id)
    if (index !== -1) {
      templatesData[index] = {
        ...templatesData[index],
        ...templateForm,
        categoryName: getTemplateCategoryName(templateForm.category),
        updateTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
      }
    }
    ElMessage.success('模板已保存')
  } else {
    const newTemplate = {
      id: generateTemplateId(),
      templateNo: generateTemplateNo(),
      ...templateForm,
      doctorId: currentDoctorId.value,
      doctorName: userInfo?.username || '医生',
      department: userInfo?.department || 'internal_medicine',
      departmentName: '内科',
      categoryName: getTemplateCategoryName(templateForm.category),
      useCount: 0,
      createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      updateTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
    }
    templatesData.unshift(newTemplate)
    ElMessage.success('模板已创建')
  }
  
  showForm.value = false
  editingTemplate.value = null
}

const handleDeleteTemplate = async (template) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除模板 "${template.name}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const index = templatesData.findIndex(t => t.id === template.id)
    if (index !== -1) {
      templatesData.splice(index, 1)
    }
    
    ElMessage.success('模板已删除')
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const handleUseTemplate = (template) => {
  incrementTemplateUseCount(template.id)
  
  router.push({
    path: '/doctor/prescription-create',
    query: { 
      templateId: template.id,
      useTemplate: 'true'
    }
  })
  
  ElMessage.success('已加载模板，正在跳转到处方开具页面')
}

const handleCopyTemplate = async (template) => {
  const userInfo = getUserInfo()
  
  const newTemplate = {
    id: generateTemplateId(),
    templateNo: generateTemplateNo(),
    name: `${template.name} (副本)`,
    category: template.category,
    categoryName: template.categoryName,
    doctorId: currentDoctorId.value,
    doctorName: userInfo?.username || '医生',
    department: userInfo?.department || 'internal_medicine',
    departmentName: '内科',
    description: template.description,
    diagnosis: template.diagnosis,
    remark: template.remark,
    isPublic: false,
    useCount: 0,
    createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    updateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    medicines: [...template.medicines],
    medicineImages: template.medicineImages || []
  }
  
  templatesData.unshift(newTemplate)
  
  ElMessage.success('模板已复制')
}

const openMedicineDialog = () => {
  medicineSearch.value = ''
  selectedMedicine.value = null
  medicineQuantity.value = 1
  medicineUsage.value = '口服'
  medicineDosage.value = ''
  medicineCourse.value = ''
  medicineRemark.value = ''
  showMedicineDialog.value = true
}

const closeMedicineDialog = () => {
  showMedicineDialog.value = false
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
  
  const existingIndex = templateForm.medicines.findIndex(
    item => item.medicineId === selectedMedicine.value.id
  )
  
  if (existingIndex >= 0) {
    ElMessage.warning('该药品已在模板中')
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
  
  templateForm.medicines.push(medicineItem)
  closeMedicineDialog()
  ElMessage.success('药品已添加')
}

const removeMedicine = (index) => {
  templateForm.medicines.splice(index, 1)
  ElMessage.info('药品已移除')
}

const updateMedicineQuantity = (index, delta) => {
  const medicine = templateForm.medicines[index]
  const newQuantity = medicine.quantity + delta
  if (newQuantity < 1) {
    ElMessage.warning('药品数量不能少于1')
    return
  }
  medicine.quantity = newQuantity
  medicine.subtotal = medicine.price * newQuantity
}

const getMedicineSummary = (medicines) => {
  if (!medicines || medicines.length === 0) return '无药品'
  const names = medicines.slice(0, 3).map(m => m.medicineName)
  if (medicines.length > 3) {
    names.push(`...等${medicines.length}种药品`)
  }
  return names.join('、')
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="prescription-templates-container">
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">处方模板管理</h2>
        <el-tag type="info" effect="light">常用药品组合快速录入</el-tag>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="openTemplateForm()">
          <el-icon><Plus /></el-icon>
          新建模板
        </el-button>
        <el-button @click="handleRefresh" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <el-card class="filter-card">
      <el-tabs v-model="activeTab" class="template-tabs">
        <el-tab-pane label="我的模板" name="my" />
        <el-tab-pane label="公共模板" name="public" />
        <el-tab-pane label="全部模板" name="all" />
      </el-tabs>
      
      <el-form :model="searchForm" inline class="filter-form">
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="全部分类" clearable style="width: 140px">
            <el-option 
              v-for="item in prescriptionTemplateCategories" 
              :key="item.id" 
              :label="item.name" 
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="模板名称、描述、诊断"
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
      <el-table
        :data="filteredTemplates"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="name" label="模板名称" min-width="180">
          <template #default="scope">
            <div class="template-name-cell">
              <span class="template-name">{{ scope.row.name }}</span>
              <el-tag v-if="scope.row.isPublic" type="success" size="small" effect="light" style="margin-left: 8px">
                公共
              </el-tag>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="categoryName" label="分类" width="120" />
        
        <el-table-column label="药品" min-width="200" show-overflow-tooltip>
          <template #default="scope">
            <span class="medicine-summary">
              {{ getMedicineSummary(scope.row.medicines) }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="diagnosis" label="诊断" min-width="150" show-overflow-tooltip />
        
        <el-table-column label="金额" width="100">
          <template #default="scope">
            <span class="amount">
              ¥{{ scope.row.medicines.reduce((sum, m) => sum + m.subtotal, 0).toFixed(2) }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column label="使用次数" width="100" align="center">
          <template #default="scope">
            <el-tag type="info" size="small">
              {{ scope.row.useCount }} 次
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="createTime" label="创建时间" width="160">
          <template #default="scope">
            {{ scope.row.createTime?.split(' ')[0] }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="scope">
            <el-button type="primary" link size="small" @click="openTemplateDetail(scope.row)">
              <el-icon><View /></el-icon>
              查看
            </el-button>
            <el-button 
              v-if="activeTab !== 'public' || scope.row.doctorId === currentDoctorId"
              type="primary" 
              link 
              size="small" 
              @click="openTemplateForm(scope.row)"
            >
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button 
              type="success" 
              link 
              size="small" 
              @click="handleUseTemplate(scope.row)"
            >
              <el-icon><Plus /></el-icon>
              使用
            </el-button>
            <el-button 
              v-if="activeTab === 'public' && scope.row.doctorId !== currentDoctorId"
              type="warning" 
              link 
              size="small" 
              @click="handleCopyTemplate(scope.row)"
            >
              <el-icon><Document /></el-icon>
              复制
            </el-button>
            <el-button 
              v-if="activeTab !== 'public' || scope.row.doctorId === currentDoctorId"
              type="danger" 
              link 
              size="small" 
              @click="handleDeleteTemplate(scope.row)"
            >
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-empty v-if="filteredTemplates.length === 0" description="暂无处方模板">
        <el-button type="primary" @click="openTemplateForm()">
          <el-icon><Plus /></el-icon>
          新建模板
        </el-button>
      </el-empty>
    </el-card>
    
    <el-dialog
      v-model="showDetail"
      title="处方模板详情"
      width="800px"
      top="5vh"
      :close-on-click-modal="false"
    >
      <div v-if="selectedTemplate" class="template-detail">
        <div class="detail-header">
          <div class="header-left">
            <div class="template-name">{{ selectedTemplate.name }}</div>
            <el-tag v-if="selectedTemplate.isPublic" type="success" size="large" effect="light">
              公共模板
            </el-tag>
            <el-tag v-else type="info" size="large" effect="light">
              私有模板
            </el-tag>
          </div>
          <div class="header-right">
            <el-tag type="primary" size="large">
              {{ selectedTemplate.categoryName }}
            </el-tag>
          </div>
        </div>
        
        <el-divider />
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            基本信息
          </div>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="模板名称">
              {{ selectedTemplate.name }}
            </el-descriptions-item>
            <el-descriptions-item label="分类">
              {{ selectedTemplate.categoryName }}
            </el-descriptions-item>
            <el-descriptions-item label="诊断">
              {{ selectedTemplate.diagnosis }}
            </el-descriptions-item>
            <el-descriptions-item label="使用次数">
              {{ selectedTemplate.useCount }} 次
            </el-descriptions-item>
            <el-descriptions-item label="创建时间" :span="2">
              {{ selectedTemplate.createTime }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div v-if="selectedTemplate.description" class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            模板描述
          </div>
          <el-card class="description-card">
            <div class="description-text">{{ selectedTemplate.description }}</div>
          </el-card>
        </div>
        
        <div 
          v-if="selectedTemplate.medicines && selectedTemplate.medicines.length > 0" 
          class="detail-section"
        >
          <div class="section-title">
            <el-icon><List /></el-icon>
            药品清单
          </div>
          
          <el-table :data="selectedTemplate.medicines" size="small" border>
            <el-table-column prop="medicineName" label="药品名称" min-width="150">
              <template #default="scope">
                <div class="medicine-name-cell">
                  <span class="medicine-name">{{ scope.row.medicineName }}</span>
                  <span class="medicine-spec">{{ scope.row.specification }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="80">
              <template #default="scope">
                {{ scope.row.quantity }} {{ scope.row.unit }}
              </template>
            </el-table-column>
            <el-table-column prop="usage" label="用法" width="80" />
            <el-table-column prop="dosage" label="用量" min-width="120" show-overflow-tooltip />
            <el-table-column prop="course" label="疗程" width="80" show-overflow-tooltip />
            <el-table-column label="单价" width="80">
              <template #default="scope">
                <span class="price">¥{{ scope.row.price.toFixed(2) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="小计" width="80">
              <template #default="scope">
                <span class="subtotal">¥{{ scope.row.subtotal.toFixed(2) }}</span>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="total-section">
            <div class="total-info">
              <span class="total-label">模板总金额：</span>
              <span class="total-amount">
                ¥{{ selectedTemplate.medicines.reduce((sum, m) => sum + m.subtotal, 0).toFixed(2) }}
              </span>
            </div>
          </div>
        </div>
        
        <div 
          v-if="selectedTemplate.medicineImages && selectedTemplate.medicineImages.length > 0" 
          class="detail-section"
        >
          <div class="section-title">
            <el-icon><Upload /></el-icon>
            药品图片
          </div>
          <div class="medicine-images-grid">
            <div 
              v-for="(img, index) in selectedTemplate.medicineImages" 
              :key="index"
              class="medicine-image-item"
            >
              <img :src="img.url" :alt="img.name" class="medicine-image" />
              <div class="image-name">{{ img.name }}</div>
            </div>
          </div>
        </div>
        
        <div v-if="selectedTemplate.remark" class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            备注说明
          </div>
          <el-card class="remark-card">
            <div class="remark-text">{{ selectedTemplate.remark }}</div>
          </el-card>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button type="success" @click="handleUseTemplate(selectedTemplate); showDetail = false;">
            <el-icon><Plus /></el-icon>
            使用此模板
          </el-button>
          <el-button 
            v-if="activeTab !== 'public' || selectedTemplate?.doctorId === currentDoctorId"
            type="primary"
            @click="openTemplateForm(selectedTemplate); showDetail = false;"
          >
            <el-icon><Edit /></el-icon>
            编辑模板
          </el-button>
          <el-button @click="showDetail = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="showForm"
      :title="editingTemplate ? '编辑处方模板' : '新建处方模板'"
      width="900px"
      top="5vh"
      :close-on-click-modal="false"
    >
      <el-form :model="templateForm" label-width="100px">
        <el-card class="form-section">
          <template #header>
            <div class="form-section-title">基本信息</div>
          </template>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="模板名称" required>
                <el-input v-model="templateForm.name" placeholder="请输入模板名称" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="模板分类" required>
                <el-select v-model="templateForm.category" style="width: 100%">
                  <el-option 
                    v-for="item in prescriptionTemplateCategories" 
                    :key="item.id" 
                    :label="item.name" 
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="诊断信息" required>
            <el-input v-model="templateForm.diagnosis" placeholder="请输入诊断信息" />
          </el-form-item>
          <el-form-item label="模板描述">
            <el-input 
              v-model="templateForm.description" 
              type="textarea" 
              :rows="2" 
              placeholder="请输入模板描述（选填）"
            />
          </el-form-item>
          <el-form-item label="备注说明">
            <el-input 
              v-model="templateForm.remark" 
              type="textarea" 
              :rows="2" 
              placeholder="请输入备注说明（选填）"
            />
          </el-form-item>
          <el-form-item label="设为公共">
            <el-switch 
              v-model="templateForm.isPublic" 
              active-text="是" 
              inactive-text="否"
            />
            <span class="form-tip" style="margin-left: 12px; color: #909399; font-size: 12px">
              设为公共后，其他医生也可以查看和使用此模板
            </span>
          </el-form-item>
        </el-card>
        
        <el-card class="form-section">
          <template #header>
            <div class="form-section-title" style="display: flex; justify-content: space-between; align-items: center;">
              <span>药品清单</span>
              <el-button type="primary" size="small" @click="openMedicineDialog">
                <el-icon><Plus /></el-icon>
                添加药品
              </el-button>
            </div>
          </template>
          
          <el-table 
            :data="templateForm.medicines" 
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
            <el-table-column label="数量" width="120">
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
            <el-table-column prop="usage" label="用法" width="80" />
            <el-table-column prop="dosage" label="用量" min-width="100" show-overflow-tooltip />
            <el-table-column prop="course" label="疗程" width="80" show-overflow-tooltip />
            <el-table-column label="单价" width="80">
              <template #default="scope">
                <span class="price">¥{{ scope.row.price.toFixed(2) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="小计" width="80">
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
          
          <div class="total-section" v-if="templateForm.medicines.length > 0">
            <div class="total-info">
              <span class="total-label">药品总金额：</span>
              <span class="total-amount">¥{{ totalAmount.toFixed(2) }}</span>
            </div>
          </div>
        </el-card>
        
        <el-card class="form-section">
          <template #header>
            <div class="form-section-title">药品图片（可选）</div>
          </template>
          <ImageUpload
            v-model="templateForm.medicineImages"
            :max-count="9"
            :max-size="10"
            accept="image/*"
            list-type="picture-card"
            placeholder="上传药品图片"
            tip="支持上传药品说明书、药品包装等图片，方便快速识别和使用"
          />
        </el-card>
      </el-form>
      
      <el-dialog 
        v-model="showMedicineDialog" 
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
          <span class="dialog-footer">
            <el-button @click="closeMedicineDialog">取消</el-button>
            <el-button type="primary" @click="addMedicine" :disabled="!selectedMedicine">
              <el-icon><Plus /></el-icon>
              添加到模板
            </el-button>
          </span>
        </template>
      </el-dialog>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showForm = false">取消</el-button>
          <el-button type="primary" @click="handleSaveTemplate">
            {{ editingTemplate ? '保存修改' : '创建模板' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.prescription-templates-container {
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

.filter-card,
.table-card {
  border-radius: 12px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.template-tabs {
  margin-bottom: 16px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.template-name-cell {
  display: flex;
  align-items: center;
}

.template-name {
  font-weight: 600;
  color: #303133;
}

.medicine-summary {
  color: #606266;
  font-size: 13px;
}

.amount {
  font-weight: 600;
  color: #f56c6c;
}

.template-detail {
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

.template-name {
  font-size: 18px;
  font-weight: 700;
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

.description-card,
.remark-card {
  background: #fafafa;
}

.description-text,
.remark-text {
  font-size: 14px;
  color: #606266;
  line-height: 1.8;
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

.medicine-images-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.medicine-image-item {
  width: 120px;
  text-align: center;
}

.medicine-image {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.image-name {
  font-size: 12px;
  color: #606266;
  margin-top: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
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
  
  .filter-form {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
