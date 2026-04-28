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
  Delete,
  Document,
  User,
  Upload,
  Filter,
  DocumentChecked
} from '@element-plus/icons-vue'
import { getUserInfo } from '../../../utils/auth'
import {
  medicalRecordTemplates,
  medicalRecordTemplateCategories,
  quickInputSnippets,
  getRecordTemplatesByDoctor,
  getRecordTemplatesByCategory,
  getPublicRecordTemplates,
  getRecordTemplateById,
  searchRecordTemplates,
  getRecordTemplateCategoryName,
  incrementRecordTemplateUseCount,
  fillTemplateWithQuickInput,
  generateRecordTemplateId,
  generateRecordTemplateNo,
  medicalRecordTemplates as templatesData
} from '../../../utils/medicalRecordTemplateData'
import ImageUpload from '../../../components/ImageUpload.vue'

const router = useRouter()

const currentDoctorId = ref(null)
const loading = ref(false)
const showDetail = ref(false)
const showForm = ref(false)
const showQuickInput = ref(false)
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
  category: 'internal_medicine_common',
  description: '',
  isPublic: false,
  content: {
    chiefComplaint: '',
    presentIllness: '',
    pastHistory: '',
    personalHistory: '',
    familyHistory: '',
    physicalExamination: '',
    auxiliaryExamination: '',
    preliminaryDiagnosis: '',
    treatmentPlan: ''
  },
  quickInputFields: [],
  templateImages: []
})

const quickInputForm = reactive({
  key: '',
  label: '',
  type: 'text',
  placeholder: '',
  defaultValue: '',
  options: []
})

const filteredTemplates = computed(() => {
  let result = []
  
  if (activeTab.value === 'my') {
    result = currentDoctorId.value 
      ? getRecordTemplatesByDoctor(currentDoctorId.value, false)
      : []
  } else if (activeTab.value === 'public') {
    result = getPublicRecordTemplates()
  } else {
    result = currentDoctorId.value 
      ? getRecordTemplatesByDoctor(currentDoctorId.value, true)
      : getPublicRecordTemplates()
  }
  
  if (searchForm.category) {
    result = result.filter(t => t.category === searchForm.category)
  }
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    result = result.filter(t => 
      t.name.toLowerCase().includes(keyword) ||
      t.description.toLowerCase().includes(keyword) ||
      t.content.preliminaryDiagnosis?.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.isPublic === true) {
    result = result.filter(t => t.isPublic)
  } else if (searchForm.isPublic === false) {
    result = result.filter(t => !t.isPublic)
  }
  
  return result.sort((a, b) => b.useCount - a.useCount)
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
    templateForm.isPublic = template.isPublic
    templateForm.content = JSON.parse(JSON.stringify(template.content))
    templateForm.quickInputFields = template.quickInputFields ? [...template.quickInputFields] : []
    templateForm.templateImages = template.templateImages || []
  } else {
    resetForm()
  }
  showForm.value = true
}

const resetForm = () => {
  templateForm.name = ''
  templateForm.category = 'internal_medicine_common'
  templateForm.description = ''
  templateForm.isPublic = false
  templateForm.content = {
    chiefComplaint: '',
    presentIllness: '',
    pastHistory: '',
    personalHistory: '',
    familyHistory: '',
    physicalExamination: '',
    auxiliaryExamination: '',
    preliminaryDiagnosis: '',
    treatmentPlan: ''
  }
  templateForm.quickInputFields = []
  templateForm.templateImages = []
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
  if (!templateForm.content.preliminaryDiagnosis) {
    ElMessage.warning('请输入初步诊断')
    return
  }
  
  const userInfo = getUserInfo()
  
  if (editingTemplate.value) {
    const index = templatesData.findIndex(t => t.id === editingTemplate.value.id)
    if (index !== -1) {
      templatesData[index] = {
        ...templatesData[index],
        ...templateForm,
        categoryName: getRecordTemplateCategoryName(templateForm.category),
        updateTime: new Date().toISOString().slice(0, 19).replace('T', ' ')
      }
    }
    ElMessage.success('模板已保存')
  } else {
    const newTemplate = {
      id: generateRecordTemplateId(),
      templateNo: generateRecordTemplateNo(),
      ...templateForm,
      doctorId: currentDoctorId.value,
      doctorName: userInfo?.username || '医生',
      department: userInfo?.department || 'internal_medicine',
      departmentName: '内科',
      categoryName: getRecordTemplateCategoryName(templateForm.category),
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
  incrementRecordTemplateUseCount(template.id)
  
  router.push({
    path: '/doctor/medical-records',
    query: { 
      templateId: template.id,
      useTemplate: 'true'
    }
  })
  
  ElMessage.success('已加载模板，正在跳转到病历管理页面')
}

const handleCopyTemplate = async (template) => {
  const userInfo = getUserInfo()
  
  const newTemplate = {
    id: generateRecordTemplateId(),
    templateNo: generateRecordTemplateNo(),
    name: `${template.name} (副本)`,
    category: template.category,
    categoryName: template.categoryName,
    doctorId: currentDoctorId.value,
    doctorName: userInfo?.username || '医生',
    department: userInfo?.department || 'internal_medicine',
    departmentName: '内科',
    description: template.description,
    isPublic: false,
    useCount: 0,
    createTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    updateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    content: JSON.parse(JSON.stringify(template.content)),
    quickInputFields: template.quickInputFields ? [...template.quickInputFields] : [],
    templateImages: template.templateImages || []
  }
  
  templatesData.unshift(newTemplate)
  
  ElMessage.success('模板已复制')
}

const openQuickInputForm = () => {
  quickInputForm.key = ''
  quickInputForm.label = ''
  quickInputForm.type = 'text'
  quickInputForm.placeholder = ''
  quickInputForm.defaultValue = ''
  quickInputForm.options = []
  showQuickInput.value = true
}

const addQuickInputField = () => {
  if (!quickInputForm.key) {
    ElMessage.warning('请输入字段标识')
    return
  }
  if (!quickInputForm.label) {
    ElMessage.warning('请输入字段名称')
    return
  }
  
  const existingIndex = templateForm.quickInputFields.findIndex(
    f => f.key === quickInputForm.key
  )
  
  if (existingIndex >= 0) {
    ElMessage.warning('字段标识已存在')
    return
  }
  
  const newField = {
    key: quickInputForm.key,
    label: quickInputForm.label,
    type: quickInputForm.type,
    placeholder: quickInputForm.placeholder,
    defaultValue: quickInputForm.defaultValue,
    options: quickInputForm.options.filter(o => o.label && o.value)
  }
  
  templateForm.quickInputFields.push(newField)
  showQuickInput.value = false
  ElMessage.success('快速输入字段已添加')
}

const removeQuickInputField = (index) => {
  templateForm.quickInputFields.splice(index, 1)
  ElMessage.info('字段已移除')
}

const addOption = () => {
  quickInputForm.options.push({
    label: '',
    value: ''
  })
}

const removeOption = (index) => {
  quickInputForm.options.splice(index, 1)
}

const insertSnippet = (fieldName, snippetType, index) => {
  const snippets = quickInputSnippets[snippetType]
  if (snippets && snippets[index]) {
    const snippet = snippets[index]
    templateForm.content[fieldName] += snippet.text
  }
}

onMounted(() => {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.id) {
    currentDoctorId.value = userInfo.id
  }
})
</script>

<template>
  <div class="medical-record-templates-container">
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">病历模板管理</h2>
        <el-tag type="info" effect="light">快速录入与模板管理</el-tag>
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
          <el-select v-model="searchForm.category" placeholder="全部分类" clearable style="width: 160px">
            <el-option 
              v-for="item in medicalRecordTemplateCategories" 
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
              <el-tag v-if="scope.row.quickInputFields && scope.row.quickInputFields.length > 0" type="primary" size="small" effect="light" style="margin-left: 8px">
                快速录入
              </el-tag>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="categoryName" label="分类" width="120" />
        
        <el-table-column label="诊断" min-width="180" show-overflow-tooltip>
          <template #default="scope">
            {{ scope.row.content.preliminaryDiagnosis || '无' }}
          </template>
        </el-table-column>
        
        <el-table-column label="描述" min-width="200" show-overflow-tooltip>
          <template #default="scope">
            {{ scope.row.description || '无描述' }}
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
              <el-icon><DocumentChecked /></el-icon>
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
      
      <el-empty v-if="filteredTemplates.length === 0" description="暂无病历模板">
        <el-button type="primary" @click="openTemplateForm()">
          <el-icon><Plus /></el-icon>
          新建模板
        </el-button>
      </el-empty>
    </el-card>
    
    <el-dialog
      v-model="showDetail"
      title="病历模板详情"
      width="900px"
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
            <el-tag v-if="selectedTemplate.quickInputFields && selectedTemplate.quickInputFields.length > 0" type="primary" size="large" effect="light">
              支持快速录入 ({{ selectedTemplate.quickInputFields.length }} 个字段)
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
            <el-descriptions-item label="初步诊断">
              {{ selectedTemplate.content.preliminaryDiagnosis || '无' }}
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
          v-if="selectedTemplate.quickInputFields && selectedTemplate.quickInputFields.length > 0" 
          class="detail-section"
        >
          <div class="section-title">
            <el-icon><Document /></el-icon>
            快速录入字段
          </div>
          <el-table :data="selectedTemplate.quickInputFields" size="small" border>
            <el-table-column prop="label" label="字段名称" width="120" />
            <el-table-column prop="key" label="字段标识" width="120" />
            <el-table-column prop="type" label="类型" width="100">
              <template #default="scope">
                <el-tag size="small">
                  {{ scope.row.type === 'text' ? '文本' : scope.row.type === 'number' ? '数字' : scope.row.type === 'select' ? '选择' : scope.row.type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="placeholder" label="占位提示" min-width="150" show-overflow-tooltip />
            <el-table-column prop="defaultValue" label="默认值" min-width="120" show-overflow-tooltip />
          </el-table>
        </div>
        
        <div class="detail-section">
          <div class="section-title">
            <el-icon><Document /></el-icon>
            病历内容模板
          </div>
          
          <el-card class="content-card">
            <div class="content-item">
              <div class="content-label">主诉</div>
              <div class="content-text pre-wrap">{{ selectedTemplate.content.chiefComplaint || '无' }}</div>
            </div>
            
            <div class="content-item">
              <div class="content-label">现病史</div>
              <div class="content-text pre-wrap">{{ selectedTemplate.content.presentIllness || '无' }}</div>
            </div>
            
            <div class="content-item">
              <div class="content-label">既往史</div>
              <div class="content-text pre-wrap">{{ selectedTemplate.content.pastHistory || '无' }}</div>
            </div>
            
            <div class="content-item">
              <div class="content-label">体格检查</div>
              <div class="content-text pre-wrap">{{ selectedTemplate.content.physicalExamination || '无' }}</div>
            </div>
            
            <div class="content-item">
              <div class="content-label">辅助检查</div>
              <div class="content-text pre-wrap">{{ selectedTemplate.content.auxiliaryExamination || '无' }}</div>
            </div>
            
            <div class="content-item">
              <div class="content-label">初步诊断</div>
              <div class="content-text pre-wrap">{{ selectedTemplate.content.preliminaryDiagnosis || '无' }}</div>
            </div>
            
            <div class="content-item">
              <div class="content-label">诊疗计划</div>
              <div class="content-text pre-wrap">{{ selectedTemplate.content.treatmentPlan || '无' }}</div>
            </div>
          </el-card>
        </div>
        
        <div 
          v-if="selectedTemplate.templateImages && selectedTemplate.templateImages.length > 0" 
          class="detail-section"
        >
          <div class="section-title">
            <el-icon><Upload /></el-icon>
            模板图片
          </div>
          <div class="template-images-grid">
            <div 
              v-for="(img, index) in selectedTemplate.templateImages" 
              :key="index"
              class="template-image-item"
            >
              <img :src="img.url" :alt="img.name" class="template-image" />
              <div class="image-name">{{ img.name }}</div>
            </div>
          </div>
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button type="success" @click="handleUseTemplate(selectedTemplate); showDetail = false;">
            <el-icon><DocumentChecked /></el-icon>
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
      :title="editingTemplate ? '编辑病历模板' : '新建病历模板'"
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
                    v-for="item in medicalRecordTemplateCategories" 
                    :key="item.id" 
                    :label="item.name" 
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="模板描述">
            <el-input 
              v-model="templateForm.description" 
              type="textarea" 
              :rows="2" 
              placeholder="请输入模板描述（选填）"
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
              <span>快速录入字段（可选）</span>
              <el-button type="primary" size="small" @click="openQuickInputForm">
                <el-icon><Plus /></el-icon>
                添加字段
              </el-button>
            </div>
          </template>
          
          <p class="form-tip" style="margin-bottom: 16px; color: #909399; font-size: 12px">
            添加快速录入字段后，在病历内容中使用 {字段标识} 作为占位符，使用模板时可快速替换这些值
          </p>
          
          <el-table 
            v-if="templateForm.quickInputFields.length > 0"
            :data="templateForm.quickInputFields" 
            size="small" 
            border
          >
            <el-table-column prop="label" label="字段名称" width="120" />
            <el-table-column prop="key" label="字段标识" width="120">
              <template #default="scope">
                <code style="background: #f5f7fa; padding: 2px 6px; border-radius: 4px;">
                  {{ scope.row.key }}
                </code>
              </template>
            </el-table-column>
            <el-table-column prop="type" label="类型" width="100">
              <template #default="scope">
                <el-tag size="small">
                  {{ scope.row.type === 'text' ? '文本' : scope.row.type === 'number' ? '数字' : scope.row.type === 'select' ? '选择' : scope.row.type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="placeholder" label="占位提示" min-width="150" show-overflow-tooltip />
            <el-table-column prop="defaultValue" label="默认值" width="100" show-overflow-tooltip />
            <el-table-column label="操作" width="80" fixed="right">
              <template #default="scope">
                <el-button type="danger" link size="small" @click="removeQuickInputField(scope.$index)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <el-empty v-else description="暂无快速录入字段" :image-size="60" />
        </el-card>
        
        <el-card class="form-section">
          <template #header>
            <div class="form-section-title">病历内容模板</div>
          </template>
          
          <div class="snippet-toolbar">
            <span class="snippet-label">快速插入常用短语：</span>
            <el-dropdown trigger="click">
              <el-button type="primary" link size="small">
                主诉短语
                <el-icon class="el-icon--right"><Filter /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item 
                    v-for="(snippet, index) in quickInputSnippets.chiefComplaint" 
                    :key="index"
                    @click="insertSnippet('chiefComplaint', 'chiefComplaint', index)"
                  >
                    {{ snippet.text }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-dropdown trigger="click">
              <el-button type="primary" link size="small">
                体格检查短语
                <el-icon class="el-icon--right"><Filter /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item 
                    v-for="(snippet, index) in quickInputSnippets.physicalExamination" 
                    :key="index"
                    @click="insertSnippet('physicalExamination', 'physicalExamination', index)"
                  >
                    {{ snippet.text }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
            <el-dropdown trigger="click">
              <el-button type="primary" link size="small">
                诊疗计划短语
                <el-icon class="el-icon--right"><Filter /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item 
                    v-for="(snippet, index) in quickInputSnippets.treatmentPlan" 
                    :key="index"
                    @click="insertSnippet('treatmentPlan', 'treatmentPlan', index)"
                  >
                    {{ snippet.text }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          
          <el-form-item label="主诉">
            <el-input 
              v-model="templateForm.content.chiefComplaint" 
              type="textarea" 
              :rows="2" 
              placeholder="请输入主诉模板，使用 {字段名} 作为占位符"
            />
          </el-form-item>
          
          <el-form-item label="现病史">
            <el-input 
              v-model="templateForm.content.presentIllness" 
              type="textarea" 
              :rows="4" 
              placeholder="请输入现病史模板"
            />
          </el-form-item>
          
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="既往史">
                <el-input 
                  v-model="templateForm.content.pastHistory" 
                  type="textarea" 
                  :rows="2" 
                  placeholder="请输入既往史模板"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="个人史">
                <el-input 
                  v-model="templateForm.content.personalHistory" 
                  type="textarea" 
                  :rows="2" 
                  placeholder="请输入个人史模板"
                />
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-form-item label="家族史">
            <el-input 
              v-model="templateForm.content.familyHistory" 
              type="textarea" 
              :rows="2" 
              placeholder="请输入家族史模板"
            />
          </el-form-item>
          
          <el-form-item label="体格检查">
            <el-input 
              v-model="templateForm.content.physicalExamination" 
              type="textarea" 
              :rows="6" 
              placeholder="请输入体格检查模板"
            />
          </el-form-item>
          
          <el-form-item label="辅助检查">
            <el-input 
              v-model="templateForm.content.auxiliaryExamination" 
              type="textarea" 
              :rows="3" 
              placeholder="请输入辅助检查模板"
            />
          </el-form-item>
          
          <el-form-item label="初步诊断" required>
            <el-input 
              v-model="templateForm.content.preliminaryDiagnosis" 
              type="textarea" 
              :rows="2" 
              placeholder="请输入初步诊断"
            />
          </el-form-item>
          
          <el-form-item label="诊疗计划">
            <el-input 
              v-model="templateForm.content.treatmentPlan" 
              type="textarea" 
              :rows="4" 
              placeholder="请输入诊疗计划模板"
            />
          </el-form-item>
        </el-card>
        
        <el-card class="form-section">
          <template #header>
            <div class="form-section-title">模板图片（可选）</div>
          </template>
          <ImageUpload
            v-model="templateForm.templateImages"
            :max-count="9"
            :max-size="10"
            accept="image/*"
            list-type="picture-card"
            placeholder="上传模板参考图片"
            tip="支持上传病历示例、检查报告示例等图片，方便快速理解和使用模板"
          />
        </el-card>
      </el-form>
      
      <el-dialog
        v-model="showQuickInput"
        title="添加快速录入字段"
        width="500px"
        :close-on-click-modal="false"
      >
        <el-form :model="quickInputForm" label-width="100px">
          <el-form-item label="字段标识" required>
            <el-input 
              v-model="quickInputForm.key" 
              placeholder="如：days, patientName 等"
            />
            <span class="form-tip" style="color: #909399; font-size: 12px; margin-top: 8px">
              用于在模板内容中作为占位符，格式为 {字段标识}
            </span>
          </el-form-item>
          <el-form-item label="字段名称" required>
            <el-input 
              v-model="quickInputForm.label" 
              placeholder="如：病程天数、患者姓名 等"
            />
          </el-form-item>
          <el-form-item label="字段类型">
            <el-select v-model="quickInputForm.type" style="width: 100%">
              <el-option label="文本" value="text" />
              <el-option label="数字" value="number" />
              <el-option label="选择" value="select" />
            </el-select>
          </el-form-item>
          <el-form-item label="占位提示">
            <el-input 
              v-model="quickInputForm.placeholder" 
              placeholder="输入框内的提示文字"
            />
          </el-form-item>
          <el-form-item label="默认值">
            <el-input 
              v-model="quickInputForm.defaultValue" 
              placeholder="字段的默认值（可选）"
            />
          </el-form-item>
          
          <div v-if="quickInputForm.type === 'select'" class="options-section">
            <div class="section-header">
              <span>选项列表</span>
              <el-button type="primary" link size="small" @click="addOption">
                <el-icon><Plus /></el-icon>
                添加选项
              </el-button>
            </div>
            <div 
              v-for="(option, index) in quickInputForm.options" 
              :key="index"
              class="option-row"
            >
              <el-input 
                v-model="option.label" 
                placeholder="显示文字" 
                size="small" 
                style="width: 45%"
              />
              <span class="option-separator">=</span>
              <el-input 
                v-model="option.value" 
                placeholder="实际值" 
                size="small" 
                style="width: 45%"
              />
              <el-button type="danger" link size="small" @click="removeOption(index)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </el-form>
        
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="showQuickInput = false">取消</el-button>
            <el-button type="primary" @click="addQuickInputField">
              添加字段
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
.medical-record-templates-container {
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
  flex-wrap: wrap;
  gap: 4px;
}

.template-name {
  font-weight: 600;
  color: #303133;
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
  flex-wrap: wrap;
  gap: 12px;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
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
.content-card {
  background: #fafafa;
}

.description-text {
  font-size: 14px;
  color: #606266;
  line-height: 1.8;
}

.content-card {
  padding: 0;
}

.content-item {
  padding: 16px;
  border-bottom: 1px solid #ebeef5;
}

.content-item:last-child {
  border-bottom: none;
}

.content-label {
  font-size: 14px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 8px;
}

.content-text {
  font-size: 14px;
  color: #303133;
  line-height: 1.8;
}

.pre-wrap {
  white-space: pre-wrap;
}

.template-images-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.template-image-item {
  width: 120px;
  text-align: center;
}

.template-image {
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

.form-tip {
  font-size: 12px;
  color: #909399;
}

.snippet-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.snippet-label {
  font-size: 13px;
  color: #606266;
}

.options-section {
  margin-top: 16px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.option-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.option-separator {
  color: #909399;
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
  
  .filter-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .snippet-toolbar {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
