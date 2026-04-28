<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  Bell, 
  Plus, 
  View, 
  Edit, 
  Delete, 
  Check,
  Close,
  Search,
  Refresh,
  Top,
  Upload,
  Document,
  Download,
  CircleCheck,
  Warning,
  Setting,
  DatePicker
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  publishAnnouncement,
  toggleTop,
  typeOptions,
  statusOptions,
  audienceOptions,
  getAudienceLabel,
  formatFileSize
} from '../../../utils/announcementData'

const loading = ref(false)
const announcements = ref([])

const searchKeyword = ref('')
const typeFilter = ref('')
const statusFilter = ref('')

const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)
const dialogMode = ref('create')
const currentAnnouncement = ref({
  id: null,
  title: '',
  content: '',
  type: 'notice',
  targetAudience: ['all'],
  isTop: false,
  isPublished: false,
  expireTime: null,
  attachments: []
})

const detailDialogVisible = ref(false)
const detailAnnouncement = ref(null)

const loadData = () => {
  loading.value = true
  setTimeout(() => {
    announcements.value = getAnnouncements()
    loading.value = false
  }, 300)
}

const filteredAnnouncements = computed(() => {
  let result = [...announcements.value]
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(a => 
      a.title.toLowerCase().includes(keyword) ||
      a.content.toLowerCase().includes(keyword) ||
      a.publisher?.toLowerCase().includes(keyword)
    )
  }
  
  if (typeFilter.value) {
    result = result.filter(a => a.type === typeFilter.value)
  }
  
  if (statusFilter.value) {
    if (statusFilter.value === 'published') {
      result = result.filter(a => a.isPublished)
    } else {
      result = result.filter(a => !a.isPublished)
    }
  }
  
  return result
})

const paginatedAnnouncements = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredAnnouncements.value.slice(start, end)
})

const totalAnnouncements = computed(() => filteredAnnouncements.value.length)

const handleAdd = () => {
  dialogMode.value = 'create'
  currentAnnouncement.value = {
    id: null,
    title: '',
    content: '',
    type: 'notice',
    targetAudience: ['all'],
    isTop: false,
    isPublished: false,
    expireTime: null,
    attachments: []
  }
  dialogVisible.value = true
}

const handleEdit = (announcement) => {
  dialogMode.value = 'edit'
  currentAnnouncement.value = { ...announcement }
  dialogVisible.value = true
}

const handleViewDetail = (announcement) => {
  detailAnnouncement.value = { ...announcement }
  detailDialogVisible.value = true
}

const handleDelete = (announcement) => {
  ElMessageBox.confirm(
    `确定要删除公告"${announcement.title}"吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    deleteAnnouncement(announcement.id)
    loadData()
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handlePublish = (announcement) => {
  if (announcement.isPublished) {
    ElMessageBox.confirm(
      `确定要取消发布公告"${announcement.title}"吗？`,
      '确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    ).then(() => {
      updateAnnouncement(announcement.id, { isPublished: false, publisher: null, publishTime: null })
      loadData()
      ElMessage.success('已取消发布')
    }).catch(() => {})
  } else {
    ElMessageBox.confirm(
      `确定要发布公告"${announcement.title}"吗？发布后所有目标用户都能看到。`,
      '发布确认',
      {
        confirmButtonText: '确定发布',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(() => {
      publishAnnouncement(announcement.id)
      loadData()
      ElMessage.success('发布成功')
    }).catch(() => {})
  }
}

const handleToggleTop = (announcement) => {
  const action = announcement.isTop ? '取消置顶' : '置顶'
  ElMessageBox.confirm(
    `确定要${action}公告"${announcement.title}"吗？`,
    '确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    toggleTop(announcement.id)
    loadData()
    ElMessage.success(`${action}成功`)
  }).catch(() => {})
}

const handleSave = (publishNow = false) => {
  if (!currentAnnouncement.value.title || !currentAnnouncement.value.content) {
    ElMessage.warning('请填写标题和内容')
    return
  }
  
  const data = {
    ...currentAnnouncement.value,
    isPublished: publishNow
  }
  
  if (dialogMode.value === 'create') {
    createAnnouncement(data)
    ElMessage.success(publishNow ? '创建并发布成功' : '创建成功')
  } else {
    updateAnnouncement(currentAnnouncement.value.id, data)
    ElMessage.success(publishNow ? '更新并发布成功' : '更新成功')
  }
  
  dialogVisible.value = false
  loadData()
}

const handleRefresh = () => {
  loadData()
  ElMessage.success('数据已刷新')
}

const handleReset = () => {
  searchKeyword.value = ''
  typeFilter.value = ''
  statusFilter.value = ''
  currentPage.value = 1
}

const getTypeIcon = (type) => {
  const iconMap = {
    notice: Setting,
    system: CircleCheck,
    activity: Bell,
    urgent: Warning
  }
  return iconMap[type] || Bell
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="announcements-container">
    <div class="header">
      <div class="header-left">
        <h1 class="page-title">系统公告</h1>
        <p class="page-desc">公告发布与推送管理</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新建公告
        </el-button>
        <el-button @click="handleRefresh" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <el-card class="filter-card">
      <el-form :inline="true" :model="{}" class="filter-form">
        <el-form-item label="搜索">
          <el-input 
            v-model="searchKeyword" 
            placeholder="搜索标题、内容..." 
            clearable
            style="width: 200px"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="typeFilter" placeholder="全部类型" clearable style="width: 120px">
            <el-option 
              v-for="option in typeOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width: 120px">
            <el-option 
              v-for="option in statusOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="currentPage = 1">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-card class="list-card">
      <div class="table-header">
        <span class="table-title">公告列表</span>
        <span class="table-count">共 {{ totalAnnouncements }} 条公告</span>
      </div>
      
      <el-table 
        :data="paginatedAnnouncements" 
        v-loading="loading" 
        stripe
        style="width: 100%"
        :row-class-name="({ row }) => row.isTop ? 'is-top' : ''"
      >
        <el-table-column prop="title" label="标题" min-width="280">
          <template #default="{ row }">
            <div class="title-cell">
              <el-tag 
                v-if="row.isTop" 
                type="danger" 
                size="small"
                effect="light"
              >
                <el-icon><Top /></el-icon>
                置顶
              </el-tag>
              <el-tag 
                :style="{ backgroundColor: row.typeColor + '20', color: row.typeColor, borderColor: row.typeColor }"
                size="small"
              >
                <el-icon>
                  <component :is="getTypeIcon(row.type)" />
                </el-icon>
                {{ row.typeName }}
              </el-tag>
              <span class="title-text" :class="row.isPublished ? '' : 'draft'">
                {{ row.title }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="targetAudience" label="受众" width="120">
          <template #default="{ row }">
            <el-tag type="info" size="small">{{ getAudienceLabel(row.targetAudience) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isPublished" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.isPublished ? 'success' : 'info'" size="small">
              <el-icon v-if="row.isPublished"><Check /></el-icon>
              <el-icon v-else><Close /></el-icon>
              {{ row.isPublished ? '已发布' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="readCount" label="阅读量" width="90">
          <template #default="{ row }">
            <span class="stat-number">{{ row.readCount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="publisher" label="发布人" width="100">
          <template #default="{ row }">
            {{ row.publisher || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="publishTime" label="发布时间" width="160">
          <template #default="{ row }">
            {{ row.publishTime || row.createTime }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button 
              type="primary" 
              text 
              size="small"
              @click="handleViewDetail(row)"
            >
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-button 
              type="primary" 
              text 
              size="small"
              @click="handleEdit(row)"
            >
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button 
              :type="row.isPublished ? 'info' : 'success'"
              text 
              size="small"
              @click="handlePublish(row)"
            >
              <el-icon v-if="row.isPublished"><Close /></el-icon>
              <el-icon v-else><Check /></el-icon>
              {{ row.isPublished ? '取消发布' : '发布' }}
            </el-button>
            <el-dropdown @command="(command) => {
              if (command === 'top') handleToggleTop(row)
              else if (command === 'delete') handleDelete(row)
            }">
              <el-button type="primary" text size="small">
                更多
                <el-icon class="el-icon--right"><Document /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="top">
                    <el-icon><Top /></el-icon>
                    {{ row.isTop ? '取消置顶' : '置顶' }}
                  </el-dropdown-item>
                  <el-dropdown-item command="delete" divided>
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="totalAnnouncements"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>
    
    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogMode === 'create' ? '新建公告' : '编辑公告'"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form label-width="100px">
        <el-form-item label="公告标题" required>
          <el-input 
            v-model="currentAnnouncement.title" 
            placeholder="请输入公告标题"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="公告类型">
          <el-select v-model="currentAnnouncement.type" style="width: 150px">
            <el-option 
              v-for="option in typeOptions.filter(o => o.value)" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="目标受众">
          <el-select 
            v-model="currentAnnouncement.targetAudience" 
            multiple
            placeholder="请选择目标受众"
            style="width: 100%"
          >
            <el-option 
              v-for="option in audienceOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="公告内容" required>
          <el-input 
            v-model="currentAnnouncement.content" 
            type="textarea"
            :rows="10"
            placeholder="请输入公告内容..."
          />
        </el-form-item>
        
        <el-form-item label="附件上传">
          <el-upload
            action="#"
            multiple
            :auto-upload="false"
            :limit="5"
            class="upload-area"
          >
            <el-button type="primary" size="small">
              <el-icon><Upload /></el-icon>
              点击上传
            </el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持 jpg/png/pdf/doc 格式，单个文件不超过 10MB
              </div>
            </template>
          </el-upload>
          
          <div v-if="currentAnnouncement.attachments.length > 0" class="attachment-list">
            <div 
              v-for="(file, index) in currentAnnouncement.attachments" 
              :key="file.id"
              class="attachment-item"
            >
              <el-icon><Document /></el-icon>
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">({{ formatFileSize(file.size) }})</span>
              <el-button type="primary" text size="small">
                <el-icon><Download /></el-icon>
              </el-button>
              <el-button type="danger" text size="small" @click="currentAnnouncement.attachments.splice(index, 1)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </el-form-item>
        
        <el-form-item label="过期时间">
          <el-date-picker
            v-model="currentAnnouncement.expireTime"
            type="datetime"
            placeholder="选择过期时间（可选）"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
          <div class="form-tip">
            过期后公告将不再显示，留空表示永不过期
          </div>
        </el-form-item>
        
        <el-form-item label="其他设置">
          <el-checkbox v-model="currentAnnouncement.isTop">
            发布后立即置顶
          </el-checkbox>
          <el-checkbox v-model="currentAnnouncement.isPublished" style="margin-left: 20px">
            保存后立即发布
          </el-checkbox>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="info" @click="handleSave(false)">
          {{ dialogMode === 'create' ? '保存草稿' : '保存' }}
        </el-button>
        <el-button type="primary" @click="handleSave(true)">
          {{ dialogMode === 'create' ? '创建并发布' : '更新并发布' }}
        </el-button>
      </template>
    </el-dialog>
    
    <el-dialog 
      v-model="detailDialogVisible" 
      title="公告详情"
      width="700px"
    >
      <div class="announcement-detail">
        <div class="detail-header">
          <div class="detail-tags">
            <el-tag 
              v-if="detailAnnouncement?.isTop" 
              type="danger" 
              effect="light"
            >
              <el-icon><Top /></el-icon>
              置顶
            </el-tag>
            <el-tag 
              :style="{ backgroundColor: detailAnnouncement?.typeColor + '20', color: detailAnnouncement?.typeColor, borderColor: detailAnnouncement?.typeColor }"
            >
              <el-icon>
                <component :is="getTypeIcon(detailAnnouncement?.type)" />
              </el-icon>
              {{ detailAnnouncement?.typeName }}
            </el-tag>
            <el-tag :type="detailAnnouncement?.isPublished ? 'success' : 'info'">
              {{ detailAnnouncement?.isPublished ? '已发布' : '草稿' }}
            </el-tag>
          </div>
          <h2 class="detail-title">{{ detailAnnouncement?.title }}</h2>
          <div class="detail-meta">
            <div class="meta-item">
              <span class="meta-label">发布人：</span>
              <span class="meta-value">{{ detailAnnouncement?.publisher || '-' }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">受众：</span>
              <span class="meta-value">{{ getAudienceLabel(detailAnnouncement?.targetAudience || []) }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">发布时间：</span>
              <span class="meta-value">{{ detailAnnouncement?.publishTime || detailAnnouncement?.createTime }}</span>
            </div>
            <div class="meta-item" v-if="detailAnnouncement?.expireTime">
              <span class="meta-label">过期时间：</span>
              <span class="meta-value">{{ detailAnnouncement?.expireTime }}</span>
            </div>
          </div>
        </div>
        
        <el-divider />
        
        <div class="detail-content">
          {{ detailAnnouncement?.content }}
        </div>
        
        <el-divider v-if="detailAnnouncement?.attachments.length > 0" />
        
        <div v-if="detailAnnouncement?.attachments.length > 0" class="detail-attachments">
          <h4 class="attachments-title">附件列表</h4>
          <div class="attachment-list">
            <div 
              v-for="file in detailAnnouncement?.attachments" 
              :key="file.id"
              class="attachment-item"
            >
              <el-icon><Document /></el-icon>
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">({{ formatFileSize(file.size) }})</span>
              <el-button type="primary" text size="small">
                <el-icon><Download /></el-icon>
                下载
              </el-button>
            </div>
          </div>
        </div>
        
        <el-divider />
        
        <div class="detail-stats">
          <div class="stat-item">
            <el-icon><View /></el-icon>
            <span class="stat-label">阅读量</span>
            <span class="stat-value">{{ detailAnnouncement?.readCount }}</span>
          </div>
          <div class="stat-item">
            <el-icon><Top /></el-icon>
            <span class="stat-label">点赞数</span>
            <span class="stat-value">{{ detailAnnouncement?.likeCount }}</span>
          </div>
          <div class="stat-item">
            <el-icon><Document /></el-icon>
            <span class="stat-label">评论数</span>
            <span class="stat-value">{{ detailAnnouncement?.commentCount }}</span>
          </div>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button 
          type="primary" 
          @click="() => { 
            detailDialogVisible = false; 
            handleEdit(detailAnnouncement); 
          }"
        >
          <el-icon><Edit /></el-icon>
          编辑
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.announcements-container {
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

.filter-card {
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.list-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.table-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.table-count {
  font-size: 13px;
  color: #909399;
}

.title-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.title-text {
  font-weight: 500;
  color: #303133;
}

.title-text.draft {
  color: #909399;
}

.is-top {
  background: #fdf6ec !important;
}

.stat-number {
  font-weight: 600;
  color: #409eff;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.upload-area {
  width: 100%;
}

.attachment-list {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.file-name {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

.file-size {
  font-size: 12px;
  color: #909399;
}

.announcement-detail {
  padding: 0 10px;
}

.detail-header {
  text-align: center;
}

.detail-tags {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;
}

.detail-title {
  font-size: 22px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 16px 0;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;
  color: #909399;
  font-size: 13px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.meta-label {
  color: #c0c4cc;
}

.meta-value {
  color: #606266;
}

.detail-content {
  font-size: 15px;
  line-height: 1.8;
  color: #303133;
  white-space: pre-wrap;
}

.detail-attachments {
  margin-top: 8px;
}

.attachments-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 12px 0;
}

.detail-stats {
  display: flex;
  justify-content: center;
  gap: 40px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: #909399;
}

.stat-item .el-icon {
  font-size: 20px;
}

.stat-label {
  font-size: 12px;
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: #409eff;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: stretch;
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
  }
  
  .filter-form .el-form-item {
    width: 100%;
  }
  
  .filter-form .el-input,
  .filter-form .el-select {
    width: 100% !important;
  }
  
  .detail-meta {
    flex-direction: column;
    gap: 8px;
  }
  
  .detail-stats {
    flex-direction: column;
    gap: 20px;
  }
}
</style>
