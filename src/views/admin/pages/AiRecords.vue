<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ChatDotRound, 
  User, 
  Document, 
  Delete,
  View,
  Search,
  Refresh
} from '@element-plus/icons-vue'
import {
  getConversations,
  deleteConversation,
  getConversationById,
  getAiStatistics,
  getHotQuestions
} from '../../../utils/aiData'
import { getDepartmentName } from '../../../utils/appointmentData'

const activeTab = ref('records')
const conversations = ref([])
const hotQuestions = ref([])
const detailDialogVisible = ref(false)
const currentConversation = ref(null)
const searchKeyword = ref('')
const filterDepartment = ref('')

const aiStats = computed(() => {
  return getAiStatistics()
})

const departmentOptions = [
  { label: '全部科室', value: '' },
  { label: '内科', value: 'internal_medicine' },
  { label: '外科', value: 'surgery' },
  { label: '儿科', value: 'pediatrics' },
  { label: '妇产科', value: 'obstetrics_gynecology' },
  { label: '骨科', value: 'orthopedics' },
  { label: '眼科', value: 'ophthalmology' },
  { label: '耳鼻喉科', value: 'ent' },
  { label: '皮肤科', value: 'dermatology' },
  { label: '口腔科', value: 'dentistry' },
  { label: '中医科', value: 'chinese_medicine' }
]

const filteredConversations = computed(() => {
  let result = [...conversations.value]
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(c => 
      c.title.toLowerCase().includes(keyword) ||
      (c.username && c.username.toLowerCase().includes(keyword))
    )
  }
  
  if (filterDepartment.value) {
    result = result.filter(c => c.department === filterDepartment.value)
  }
  
  return result
})

const loadData = () => {
  conversations.value = getConversations()
  hotQuestions.value = getHotQuestions(10)
}

const formatDate = (timestamp) => {
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

const getFirstUserMessage = (conversation) => {
  const userMsg = conversation.messages.find(m => m.role === 'user')
  return userMsg ? userMsg.content : '-'
}

const viewDetail = (conversation) => {
  currentConversation.value = { ...conversation }
  detailDialogVisible.value = true
}

const handleDeleteConversation = async (row) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条问诊记录吗？删除后无法恢复。',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    deleteConversation(row.id)
    loadData()
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

const refreshData = () => {
  loadData()
  ElMessage.success('数据已刷新')
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="ai-records-page">
    <div class="page-header">
      <h1 class="page-title">AI问诊记录管理</h1>
      <p class="page-desc">查看和管理所有用户的AI问诊记录</p>
    </div>
    
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon-wrapper blue">
          <el-icon :size="24"><ChatDotRound /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ aiStats.totalConversations }}</div>
          <div class="stat-title">总问诊次数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon-wrapper green">
          <el-icon :size="24"><User /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ aiStats.uniqueUsers }}</div>
          <div class="stat-title">使用用户数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon-wrapper orange">
          <el-icon :size="24"><Document /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ aiStats.last7DaysCount }}</div>
          <div class="stat-title">近7天问诊</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon-wrapper purple">
          <el-icon :size="24"><ChatDotRound /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ aiStats.avgMessagesPerConversation }}</div>
          <div class="stat-title">平均对话轮数</div>
        </div>
      </div>
    </div>
    
    <el-tabs v-model="activeTab" class="records-tabs">
      <el-tab-pane label="问诊记录" name="records">
        <el-card class="filter-card">
          <div class="filter-row">
            <div class="filter-item">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索标题或用户名"
                style="width: 240px"
                clearable
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </div>
            <div class="filter-item">
              <el-select
                v-model="filterDepartment"
                placeholder="筛选科室"
                style="width: 160px"
                clearable
              >
                <el-option
                  v-for="item in departmentOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </div>
            <div class="filter-item">
              <el-button @click="refreshData">
                <el-icon><Refresh /></el-icon>
                刷新
              </el-button>
            </div>
          </div>
        </el-card>
        
        <el-card class="table-card">
          <el-table 
            :data="filteredConversations" 
            v-loading="false"
            stripe
            style="width: 100%"
          >
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="username" label="用户" width="120">
              <template #default="scope">
                <span class="user-name-cell">
                  <el-icon class="user-icon"><User /></el-icon>
                  {{ scope.row.username || '未知用户' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="问诊内容" min-width="200">
              <template #default="scope">
                <div class="content-cell">
                  <div class="content-title">{{ scope.row.title }}</div>
                  <div class="content-preview">{{ getFirstUserMessage(scope.row) }}</div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="departmentName" label="推荐科室" width="120">
              <template #default="scope">
                <el-tag v-if="scope.row.departmentName" type="primary" effect="light" size="small">
                  {{ scope.row.departmentName }}
                </el-tag>
                <span v-else class="empty-text">-</span>
              </template>
            </el-table-column>
            <el-table-column prop="messages.length" label="消息数" width="90">
              <template #default="scope">
                <span>{{ scope.row.messages.length - 1 }} 轮</span>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="问诊时间" width="180">
              <template #default="scope">
                <span class="time-cell">{{ formatDate(scope.row.createTime) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button type="primary" link size="small" @click="viewDetail(scope.row)">
                  <el-icon><View /></el-icon>
                  详情
                </el-button>
                <el-button type="danger" link size="small" @click="handleDeleteConversation(scope.row)">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <el-empty v-if="filteredConversations.length === 0" description="暂无问诊记录" />
        </el-card>
      </el-tab-pane>
      
      <el-tab-pane label="热门问题" name="hot">
        <el-card class="hot-questions-card">
          <template #header>
            <span class="card-title">用户咨询热门问题 TOP10</span>
          </template>
          
          <div class="hot-questions-list" v-if="hotQuestions.length > 0">
            <div 
              v-for="(item, index) in hotQuestions" 
              :key="index"
              class="hot-question-item"
            >
              <div class="rank-number" :class="{ 'top-three': index < 3 }">
                {{ index + 1 }}
              </div>
              <div class="question-content">
                <div class="question-text">{{ item.question }}</div>
              </div>
              <div class="question-count">
                <el-tag type="warning">{{ item.count }} 次咨询</el-tag>
              </div>
            </div>
          </div>
          
          <el-empty v-else description="暂无热门问题数据" />
        </el-card>
        
        <el-card class="dept-stats-card">
          <template #header>
            <span class="card-title">科室咨询分布</span>
          </template>
          
          <div class="dept-stats-list" v-if="Object.keys(aiStats.departmentStats).length > 0">
            <div 
              v-for="(count, dept) in aiStats.departmentStats" 
              :key="dept"
              class="dept-stat-item"
            >
              <div class="dept-name">{{ getDepartmentName(dept) || dept }}</div>
              <div class="dept-bar-wrapper">
                <div 
                  class="dept-bar" 
                  :style="{ width: (count / Math.max(...Object.values(aiStats.departmentStats)) * 100) + '%' }"
                ></div>
              </div>
              <div class="dept-count">{{ count }} 次</div>
            </div>
          </div>
          
          <el-empty v-else description="暂无科室统计数据" />
        </el-card>
      </el-tab-pane>
    </el-tabs>
    
    <el-dialog
      v-model="detailDialogVisible"
      title="问诊详情"
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="currentConversation" class="detail-content">
        <div class="detail-header">
          <div class="detail-info-row">
            <span class="detail-label">问诊ID：</span>
            <span>{{ currentConversation.id }}</span>
          </div>
          <div class="detail-info-row">
            <span class="detail-label">用户：</span>
            <span>{{ currentConversation.username || '未知用户' }}</span>
          </div>
          <div class="detail-info-row">
            <span class="detail-label">推荐科室：</span>
            <el-tag v-if="currentConversation.departmentName" type="primary" effect="light">
              {{ currentConversation.departmentName }}
            </el-tag>
            <span v-else class="empty-text">无</span>
          </div>
          <div class="detail-info-row">
            <span class="detail-label">问诊时间：</span>
            <span>{{ formatDate(currentConversation.createTime) }}</span>
          </div>
        </div>
        
        <div class="detail-messages">
          <h4 class="messages-title">对话内容</h4>
          <div class="messages-list">
            <div 
              v-for="(msg, index) in currentConversation.messages" 
              :key="msg.id || index"
              class="message-item"
              :class="msg.role"
            >
              <div class="message-avatar">
                <el-icon v-if="msg.role === 'assistant'" :size="18"><ChatDotRound /></el-icon>
                <el-icon v-else :size="18"><User /></el-icon>
              </div>
              <div class="message-bubble">
                <div class="message-content">{{ msg.content }}</div>
                <div class="message-time">{{ formatDate(msg.timestamp) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.ai-records-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-header {
  margin-bottom: 8px;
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

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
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

.stat-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}

.stat-icon-wrapper.blue {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
}

.stat-icon-wrapper.green {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
}

.stat-icon-wrapper.orange {
  background: linear-gradient(135deg, #e6a23c 0%, #ebb563 100%);
}

.stat-icon-wrapper.purple {
  background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 4px;
}

.stat-title {
  font-size: 14px;
  color: #909399;
}

.records-tabs {
  background: #ffffff;
  border-radius: 12px;
  padding: 0 20px;
}

.records-tabs :deep(.el-tabs__header) {
  margin-bottom: 20px;
}

.filter-card,
.table-card,
.hot-questions-card,
.dept-stats-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.filter-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-name-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.user-icon {
  color: #409eff;
}

.content-cell {
  max-width: 300px;
}

.content-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.content-preview {
  font-size: 12px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.time-cell {
  font-size: 12px;
  color: #909399;
}

.empty-text {
  color: #c0c4cc;
}

.hot-questions-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hot-question-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.hot-question-item:hover {
  background: #ecf5ff;
}

.rank-number {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #909399;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.rank-number.top-three {
  background: linear-gradient(135deg, #e6a23c 0%, #f7ba2a 100%);
}

.question-content {
  flex: 1;
  min-width: 0;
}

.question-text {
  font-size: 14px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dept-stats-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dept-stat-item {
  display: flex;
  align-items: center;
  gap: 16px;
}

.dept-name {
  width: 100px;
  font-size: 14px;
  color: #303133;
  flex-shrink: 0;
}

.dept-bar-wrapper {
  flex: 1;
  height: 8px;
  background: #f0f2f5;
  border-radius: 4px;
  overflow: hidden;
}

.dept-bar {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.dept-count {
  width: 60px;
  text-align: right;
  font-size: 14px;
  font-weight: 600;
  color: #409eff;
  flex-shrink: 0;
}

.detail-content {
  max-height: 500px;
  overflow-y: auto;
}

.detail-header {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.detail-info-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.detail-info-row:last-child {
  margin-bottom: 0;
}

.detail-label {
  width: 80px;
  font-size: 14px;
  color: #909399;
}

.messages-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
}

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message-item {
  display: flex;
  gap: 12px;
}

.message-item.user {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.message-item.assistant .message-avatar {
  background: #67c23a;
  color: #ffffff;
}

.message-item.user .message-avatar {
  background: #409eff;
  color: #ffffff;
}

.message-bubble {
  max-width: 70%;
}

.message-item.assistant .message-bubble {
  background: #f5f7fa;
  border-radius: 16px 16px 16px 4px;
  padding: 12px 16px;
}

.message-item.user .message-bubble {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  border-radius: 16px 16px 4px 16px;
  padding: 12px 16px;
}

.message-content {
  font-size: 14px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.message-item.assistant .message-content {
  color: #303133;
}

.message-item.user .message-content {
  color: #ffffff;
}

.message-time {
  font-size: 11px;
  color: #909399;
  margin-top: 6px;
}

.message-item.user .message-time {
  text-align: right;
  color: rgba(255, 255, 255, 0.7);
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stat-value {
    font-size: 22px;
  }
  
  .filter-row {
    flex-direction: column;
  }
  
  .filter-item .el-input,
  .filter-item .el-select {
    width: 100% !important;
  }
}
</style>
