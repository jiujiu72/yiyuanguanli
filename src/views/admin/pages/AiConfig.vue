<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getAiConfig,
  setAiConfig,
  getSensitiveWords,
  setSensitiveWords,
  addSensitiveWord,
  removeSensitiveWord,
  getQuickReplies,
  addQuickReply,
  updateQuickReply,
  deleteQuickReply,
  getAiStatistics
} from '../../../utils/aiData'

const activeTab = ref('basic')

const aiConfig = ref({
  enabled: true,
  welcomeMessage: '',
  disclaimer: '',
  enableSensitiveFilter: true,
  maxConversationDays: 30
})

const sensitiveWords = ref([])
const newSensitiveWord = ref('')

const quickReplies = ref([])
const quickReplyDialogVisible = ref(false)
const editingQuickReply = ref(null)
const quickReplyForm = ref({
  keyword: '',
  reply: ''
})

const aiStats = computed(() => {
  return getAiStatistics()
})

const loadData = () => {
  aiConfig.value = { ...getAiConfig() }
  sensitiveWords.value = [...getSensitiveWords()]
  quickReplies.value = [...getQuickReplies()]
}

const saveConfig = () => {
  setAiConfig(aiConfig.value)
  ElMessage.success('配置已保存')
}

const toggleAiStatus = () => {
  saveConfig()
  ElMessage.success(aiConfig.value.enabled ? 'AI问诊功能已开启' : 'AI问诊功能已关闭')
}

const addNewSensitiveWord = () => {
  const word = newSensitiveWord.value.trim()
  if (!word) {
    ElMessage.warning('请输入敏感词')
    return
  }
  if (sensitiveWords.value.includes(word)) {
    ElMessage.warning('该敏感词已存在')
    return
  }
  addSensitiveWord(word)
  sensitiveWords.value = [...getSensitiveWords()]
  newSensitiveWord.value = ''
  ElMessage.success('添加成功')
}

const removeExistingSensitiveWord = (word) => {
  removeSensitiveWord(word)
  sensitiveWords.value = [...getSensitiveWords()]
  ElMessage.success('删除成功')
}

const openQuickReplyDialog = (item = null) => {
  if (item) {
    editingQuickReply.value = item
    quickReplyForm.value = {
      keyword: item.keyword,
      reply: item.reply
    }
  } else {
    editingQuickReply.value = null
    quickReplyForm.value = {
      keyword: '',
      reply: ''
    }
  }
  quickReplyDialogVisible.value = true
}

const saveQuickReply = () => {
  if (!quickReplyForm.value.keyword.trim() || !quickReplyForm.value.reply.trim()) {
    ElMessage.warning('请填写完整信息')
    return
  }
  
  if (editingQuickReply.value) {
    updateQuickReply(editingQuickReply.value.id, quickReplyForm.value.keyword, quickReplyForm.value.reply)
    ElMessage.success('更新成功')
  } else {
    addQuickReply(quickReplyForm.value.keyword, quickReplyForm.value.reply)
    ElMessage.success('添加成功')
  }
  
  quickReplies.value = [...getQuickReplies()]
  quickReplyDialogVisible.value = false
}

const handleDeleteQuickReply = async (item) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条快捷回复吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    deleteQuickReply(item.id)
    quickReplies.value = [...getQuickReplies()]
    ElMessage.success('删除成功')
  } catch {
    // 用户取消
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="ai-config-page">
    <div class="page-header">
      <h1 class="page-title">AI问诊配置</h1>
      <p class="page-desc">配置AI问诊助手的各项参数和规则</p>
    </div>
    
    <div class="stats-grid" v-if="aiStats">
      <div class="stat-card">
        <div class="stat-info">
          <div class="stat-value">{{ aiStats.totalConversations }}</div>
          <div class="stat-title">总问诊次数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-info">
          <div class="stat-value">{{ aiStats.last7DaysCount }}</div>
          <div class="stat-title">近7天问诊</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-info">
          <div class="stat-value">{{ aiStats.uniqueUsers }}</div>
          <div class="stat-title">使用用户数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-info">
          <div class="stat-value">{{ aiStats.avgMessagesPerConversation }}</div>
          <div class="stat-title">平均对话轮数</div>
        </div>
      </div>
    </div>
    
    <el-tabs v-model="activeTab" class="config-tabs">
      <el-tab-pane label="基础配置" name="basic">
        <el-card class="config-card">
          <template #header>
            <span class="card-title">功能开关</span>
          </template>
          <el-form label-width="140px">
            <el-form-item label="AI问诊功能">
              <el-switch
                v-model="aiConfig.enabled"
                active-text="开启"
                inactive-text="关闭"
                @change="toggleAiStatus"
              />
              <span class="form-tip">关闭后用户将无法使用AI问诊功能</span>
            </el-form-item>
            <el-form-item label="敏感词过滤">
              <el-switch
                v-model="aiConfig.enableSensitiveFilter"
                active-text="开启"
                inactive-text="关闭"
                @change="saveConfig"
              />
              <span class="form-tip">开启后将自动过滤用户输入中的敏感词</span>
            </el-form-item>
          </el-form>
        </el-card>
        
        <el-card class="config-card">
          <template #header>
            <span class="card-title">欢迎语设置</span>
          </template>
          <el-form label-width="140px">
            <el-form-item label="欢迎消息">
              <el-input
                v-model="aiConfig.welcomeMessage"
                type="textarea"
                :rows="3"
                placeholder="请输入欢迎消息"
              />
            </el-form-item>
            <el-form-item label="免责声明">
              <el-input
                v-model="aiConfig.disclaimer"
                type="textarea"
                :rows="3"
                placeholder="请输入免责声明"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveConfig">保存配置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>
      
      <el-tab-pane label="敏感词管理" name="sensitive">
        <el-card class="config-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">敏感词列表</span>
              <span class="card-subtitle">共 {{ sensitiveWords.length }} 个敏感词</span>
            </div>
          </template>
          
          <div class="add-sensitive-form">
            <el-input
              v-model="newSensitiveWord"
              placeholder="输入敏感词"
              style="width: 200px"
              @keyup.enter="addNewSensitiveWord"
            />
            <el-button type="primary" @click="addNewSensitiveWord">添加</el-button>
          </div>
          
          <div class="sensitive-words-list" v-if="sensitiveWords.length > 0">
            <el-tag
              v-for="(word, index) in sensitiveWords"
              :key="index"
              closable
              type="danger"
              effect="light"
              @close="removeExistingSensitiveWord(word)"
              class="sensitive-tag"
            >
              {{ word }}
            </el-tag>
          </div>
          
          <el-empty v-else description="暂无敏感词" />
        </el-card>
      </el-tab-pane>
      
      <el-tab-pane label="快捷回复" name="quick">
        <el-card class="config-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">快捷回复管理</span>
              <el-button type="primary" size="small" @click="openQuickReplyDialog()">
                添加快捷回复
              </el-button>
            </div>
          </template>
          
          <el-table :data="quickReplies" v-if="quickReplies.length > 0" stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="keyword" label="触发关键词" width="150" />
            <el-table-column prop="reply" label="回复内容" :show-overflow-tooltip="true" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button type="primary" link size="small" @click="openQuickReplyDialog(scope.row)">
                  编辑
                </el-button>
                <el-button type="danger" link size="small" @click="handleDeleteQuickReply(scope.row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <el-empty v-else description="暂无快捷回复" />
        </el-card>
      </el-tab-pane>
    </el-tabs>
    
    <el-dialog
      v-model="quickReplyDialogVisible"
      :title="editingQuickReply ? '编辑快捷回复' : '添加快捷回复'"
      width="500px"
    >
      <el-form label-width="100px">
        <el-form-item label="触发关键词">
          <el-input v-model="quickReplyForm.keyword" placeholder="输入触发关键词" />
          <span class="form-tip">当用户输入包含该关键词时，自动触发此回复</span>
        </el-form-item>
        <el-form-item label="回复内容">
          <el-input
            v-model="quickReplyForm.reply"
            type="textarea"
            :rows="4"
            placeholder="输入回复内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="quickReplyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveQuickReply">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.ai-config-page {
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
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  padding: 20px;
  color: #ffffff;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 4px;
}

.stat-title {
  font-size: 14px;
  opacity: 0.9;
}

.config-tabs {
  background: #ffffff;
  border-radius: 12px;
  padding: 0 20px;
}

.config-tabs :deep(.el-tabs__header) {
  margin-bottom: 20px;
}

.config-card {
  margin-bottom: 20px;
  border-radius: 8px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-subtitle {
  font-size: 13px;
  color: #909399;
  margin-left: 12px;
}

.form-tip {
  margin-left: 12px;
  font-size: 12px;
  color: #909399;
}

.add-sensitive-form {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.sensitive-words-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.sensitive-tag {
  font-size: 14px;
}

:deep(.el-table) {
  border-radius: 8px;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stat-value {
    font-size: 22px;
  }
  
  .add-sensitive-form {
    flex-direction: column;
  }
  
  .add-sensitive-form .el-input {
    width: 100% !important;
  }
}
</style>
