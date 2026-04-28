<script setup>
import { ref, computed, watch } from 'vue'
import { 
  Plus, 
  Upload, 
  Delete, 
  View, 
  Close,
  Picture,
  Document as DocumentIcon,
  Warning
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  accept: {
    type: String,
    default: 'image/*'
  },
  multiple: {
    type: Boolean,
    default: true
  },
  maxCount: {
    type: Number,
    default: 9
  },
  maxSize: {
    type: Number,
    default: 10 
  },
  listType: {
    type: String,
    default: 'picture-card'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  placeholder: {
    type: String,
    default: '上传图片'
  },
  tip: {
    type: String,
    default: ''
  },
  uploadType: {
    type: String,
    default: 'image'
  }
})

const emit = defineEmits(['update:modelValue', 'upload-success', 'upload-error', 'remove', 'preview'])

const fileInputRef = ref(null)
const uploading = ref(false)
const fileList = ref([])
const previewVisible = ref(false)
const previewImage = ref('')
const previewTitle = ref('')

const allowedTypes = computed(() => {
  if (props.accept === '*') return []
  return props.accept.split(',').map(type => type.trim())
})

const isImageType = computed(() => {
  return props.uploadType === 'image' || props.accept.includes('image')
})

const canAddMore = computed(() => {
  return !props.disabled && fileList.value.length < props.maxCount
})

const fileSizeText = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const getFileIcon = (file) => {
  const ext = file.name?.split('.').pop()?.toLowerCase() || ''
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(ext)) {
    return Picture
  }
  return DocumentIcon
}

const validateFile = (file) => {
  if (props.maxSize > 0 && file.size > props.maxSize * 1024 * 1024) {
    ElMessage.error(`文件大小不能超过 ${props.maxSize}MB`)
    return false
  }
  
  if (allowedTypes.value.length > 0) {
    const fileType = file.type
    const fileName = file.name.toLowerCase()
    const isValid = allowedTypes.value.some(type => {
      if (type.endsWith('/*')) {
        const category = type.replace('/*', '')
        return fileType.startsWith(category)
      }
      return fileType === type || fileName.endsWith(type.replace('.', ''))
    })
    
    if (!isValid) {
      ElMessage.error(`不支持的文件格式，请上传 ${props.accept} 格式的文件`)
      return false
    }
  }
  
  return true
}

const handleFileSelect = (event) => {
  const files = Array.from(event.target.files)
  
  if (!canAddMore.value) {
    ElMessage.warning(`最多只能上传 ${props.maxCount} 个文件`)
    return
  }
  
  const remainingSlots = props.maxCount - fileList.value.length
  const filesToProcess = files.slice(0, remainingSlots)
  
  filesToProcess.forEach(file => {
    if (validateFile(file)) {
      processFile(file)
    }
  })
  
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

const processFile = (file) => {
  const fileId = Date.now() + Math.random().toString(36).substr(2, 9)
  const fileInfo = {
    id: fileId,
    name: file.name,
    size: file.size,
    type: file.type,
    raw: file,
    url: '',
    status: 'uploading',
    percentage: 0
  }
  
  if (isImageType.value && file.type.startsWith('image/')) {
    const reader = new FileReader()
    reader.onload = (e) => {
      fileInfo.url = e.target.result
    }
    reader.readAsDataURL(file)
  }
  
  fileList.value.push(fileInfo)
  
  simulateUpload(fileInfo)
}

const simulateUpload = (fileInfo) => {
  uploading.value = true
  
  const interval = setInterval(() => {
    if (fileInfo.percentage < 100) {
      fileInfo.percentage += Math.random() * 20
      if (fileInfo.percentage > 100) fileInfo.percentage = 100
    } else {
      clearInterval(interval)
      fileInfo.status = 'success'
      uploading.value = false
      
      emit('upload-success', {
        id: fileInfo.id,
        name: fileInfo.name,
        size: fileInfo.size,
        type: fileInfo.type,
        url: fileInfo.url
      })
      
      updateModelValue()
    }
  }, 100)
}

const handleRemove = async (file, index) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除文件 "${file.name}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    fileList.value.splice(index, 1)
    emit('remove', file, index)
    updateModelValue()
    ElMessage.success('文件已删除')
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
    }
  }
}

const handlePreview = (file) => {
  if (isImageType.value && file.url) {
    previewImage.value = file.url
    previewTitle.value = file.name
    previewVisible.value = true
    emit('preview', file)
  } else {
    ElMessage.info('该文件类型不支持预览')
  }
}

const handleDrop = (event) => {
  event.preventDefault()
  
  if (props.disabled) return
  
  const files = Array.from(event.dataTransfer.files)
  if (files.length > 0) {
    const remainingSlots = props.maxCount - fileList.value.length
    const filesToProcess = files.slice(0, remainingSlots)
    
    filesToProcess.forEach(file => {
      if (validateFile(file)) {
        processFile(file)
      }
    })
  }
}

const handleDragOver = (event) => {
  event.preventDefault()
}

const updateModelValue = () => {
  const uploadedFiles = fileList.value
    .filter(f => f.status === 'success')
    .map(f => ({
      id: f.id,
      name: f.name,
      size: f.size,
      type: f.type,
      url: f.url
    }))
  
  emit('update:modelValue', uploadedFiles)
}

const clearFiles = () => {
  fileList.value = []
  updateModelValue()
}

watch(() => props.modelValue, (newVal) => {
  if (newVal && Array.isArray(newVal)) {
    fileList.value = newVal.map(f => ({
      ...f,
      status: 'success',
      percentage: 100
    }))
  }
}, { immediate: true, deep: true })

defineExpose({
  clearFiles,
  fileList
})
</script>

<template>
  <div class="image-upload-wrapper">
    <div 
      v-if="listType === 'picture-card'"
      class="upload-list picture-card-list"
      @drop="handleDrop"
      @dragover="handleDragOver"
    >
      <div
        v-for="(file, index) in fileList"
        :key="file.id"
        class="upload-item picture-card-item"
        :class="{ 'is-uploading': file.status === 'uploading' }"
      >
        <div class="file-preview" v-if="file.url && isImageType">
          <img :src="file.url" :alt="file.name" class="preview-img" />
        </div>
        <div class="file-preview no-image" v-else>
          <el-icon :size="32" color="#909399">
            <component :is="getFileIcon(file)" />
          </el-icon>
          <span class="file-name">{{ file.name }}</span>
        </div>
        
        <div class="upload-progress" v-if="file.status === 'uploading'">
          <el-progress :percentage="Math.round(file.percentage)" :stroke-width="2" />
        </div>
        
        <div class="file-actions">
          <el-button 
            type="primary" 
            link 
            size="small"
            @click.stop="handlePreview(file)"
            :disabled="!isImageType || !file.url"
          >
            <el-icon><View /></el-icon>
          </el-button>
          <el-button 
            type="danger" 
            link 
            size="small"
            @click.stop="handleRemove(file, index)"
            :disabled="disabled || file.status === 'uploading'"
          >
            <el-icon><Delete /></el-icon>
          </el-button>
        </div>
      </div>
      
      <div
        v-if="canAddMore"
        class="upload-item upload-trigger picture-card-item"
        @click="!disabled && fileInputRef?.click()"
        :class="{ 'is-disabled': disabled }"
      >
        <el-icon class="upload-icon" :size="28">
          <Plus />
        </el-icon>
        <span class="upload-text">{{ placeholder }}</span>
        <input
          ref="fileInputRef"
          type="file"
          :accept="accept"
          :multiple="multiple"
          class="file-input"
          @change="handleFileSelect"
        />
      </div>
    </div>
    
    <div 
      v-else
      class="upload-list text-list"
    >
      <div
        v-for="(file, index) in fileList"
        :key="file.id"
        class="upload-item text-item"
      >
        <div class="file-info">
          <el-icon class="file-icon" :size="20">
            <component :is="getFileIcon(file)" />
          </el-icon>
          <div class="file-details">
            <span class="file-name">{{ file.name }}</span>
            <span class="file-size">{{ fileSizeText(file.size) }}</span>
          </div>
        </div>
        
        <div class="file-status" v-if="file.status === 'uploading'">
          <el-progress :percentage="Math.round(file.percentage)" :stroke-width="6" style="width: 100px" />
        </div>
        
        <div class="file-status" v-else-if="file.status === 'success'">
          <el-tag type="success" size="small">上传成功</el-tag>
        </div>
        
        <div class="file-actions">
          <el-button 
            type="primary" 
            link 
            size="small"
            @click="handlePreview(file)"
            :disabled="!isImageType || !file.url"
          >
            <el-icon><View /></el-icon>
            预览
          </el-button>
          <el-button 
            type="danger" 
            link 
            size="small"
            @click="handleRemove(file, index)"
            :disabled="disabled"
          >
            <el-icon><Delete /></el-icon>
            删除
          </el-button>
        </div>
      </div>
      
      <div
        v-if="canAddMore"
        class="upload-trigger text-trigger"
        @click="!disabled && fileInputRef?.click()"
        :class="{ 'is-disabled': disabled }"
      >
        <el-button :disabled="disabled">
          <el-icon><Upload /></el-icon>
          {{ placeholder }}
        </el-button>
        <input
          ref="fileInputRef"
          type="file"
          :accept="accept"
          :multiple="multiple"
          class="file-input"
          @change="handleFileSelect"
        />
      </div>
    </div>
    
    <div class="upload-tip" v-if="tip">
      <el-icon color="#909399"><Warning /></el-icon>
      <span>{{ tip }}</span>
    </div>
    
    <el-dialog
      v-model="previewVisible"
      :title="previewTitle"
      width="80%"
      top="5vh"
      :close-on-click-modal="true"
    >
      <div class="preview-dialog-content">
        <img :src="previewImage" :alt="previewTitle" class="full-preview-img" />
      </div>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.image-upload-wrapper {
  width: 100%;
}

.upload-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.upload-item {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.picture-card-list {
  align-items: flex-start;
}

.picture-card-item {
  width: 148px;
  height: 148px;
  border: 1px dashed #dcdfe6;
  background: #fafafa;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.picture-card-item:hover:not(.is-disabled) {
  border-color: #409eff;
  background: #ecf5ff;
}

.picture-card-item.is-uploading {
  opacity: 0.7;
}

.file-preview {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.file-preview.no-image {
  flex-direction: column;
  gap: 8px;
}

.preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.file-name {
  font-size: 12px;
  color: #606266;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.upload-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 8px;
  background: rgba(255, 255, 255, 0.9);
}

.file-actions {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.picture-card-item:hover .file-actions {
  opacity: 1;
}

.file-actions .el-button {
  color: #ffffff;
}

.upload-trigger {
  cursor: pointer;
}

.upload-trigger.is-disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.upload-icon {
  color: #8c939d;
}

.upload-text {
  font-size: 14px;
  color: #8c939d;
  margin-top: 8px;
}

.file-input {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.text-list {
  flex-direction: column;
  gap: 8px;
}

.text-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: #fafafa;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  gap: 16px;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.file-icon {
  color: #409eff;
}

.file-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.file-name {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.file-size {
  font-size: 12px;
  color: #909399;
}

.file-status {
  display: flex;
  align-items: center;
}

.text-trigger {
  padding: 12px 0;
}

.upload-tip {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  font-size: 12px;
  color: #909399;
}

.preview-dialog-content {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  max-height: 70vh;
  overflow: auto;
}

.full-preview-img {
  max-width: 100%;
  max-height: 70vh;
  object-fit: contain;
}

@media (max-width: 768px) {
  .picture-card-item {
    width: 100px;
    height: 100px;
  }
  
  .text-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .file-actions {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>
