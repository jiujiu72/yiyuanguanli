<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Document, User, CircleCheck, Lock, Calendar, Clock, ChatDotRound, ShoppingCart, Bell, DocumentChecked, Picture, Timer } from '@element-plus/icons-vue'
import { getUserInfo, logout } from '../utils/auth'

const router = useRouter()

const currentUser = computed(() => {
  return getUserInfo() || { username: '用户' }
})

const stats = ref([
  {
    title: '今日门诊量',
    value: '128',
    icon: Document,
    color: '#409eff',
    bgColor: '#ecf5ff'
  },
  {
    title: '在院患者',
    value: '86',
    icon: User,
    color: '#67c23a',
    bgColor: '#f0f9eb'
  },
  {
    title: '待处理预约',
    value: '24',
    icon: CircleCheck,
    color: '#e6a23c',
    bgColor: '#fdf6ec'
  },
  {
    title: '系统告警',
    value: '0',
    icon: Lock,
    color: '#909399',
    bgColor: '#f4f4f5'
  }
])

const handleLogout = () => {
  logout()
  router.push('/login')
}

const handleGoAppointment = () => {
  router.push('/appointment')
}

const handleGoMyAppointments = () => {
  router.push('/my-appointments')
}

const handleGoAiConsultation = () => {
  router.push('/ai-consultation')
}

const handleGoAiHistory = () => {
  router.push('/ai-history')
}

const handleGoPharmacy = () => {
  router.push('/pharmacy')
}

const handleGoOrders = () => {
  router.push('/orders')
}

const handleGoMessages = () => {
  router.push('/messages')
}

const handleGoHealthRecords = () => {
  router.push('/health-records')
}

const handleGoExaminationAppointment = () => {
  router.push('/examination-appointment')
}

const handleGoMyQueues = () => {
  router.push('/my-queues')
}

const handleGoMyPrescriptions = () => {
  router.push('/my-prescriptions')
}
</script>

<template>
  <div class="dashboard-container">
    <div class="header">
      <div class="header-left">
        <el-icon :size="32" color="#409eff">
          <CircleCheck />
        </el-icon>
        <span class="system-title">智慧医院管理系统</span>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="handleGoAppointment" class="appointment-btn">
          <el-icon><Calendar /></el-icon>
          在线挂号
        </el-button>
        <el-button type="primary" @click="handleGoPharmacy" class="pharmacy-btn">
          <el-icon><ShoppingCart /></el-icon>
          在线药房
        </el-button>
        <el-button type="success" @click="handleGoAiConsultation" class="ai-btn">
          <el-icon><ChatDotRound /></el-icon>
          AI问诊
        </el-button>
        <el-button type="primary" link @click="handleGoOrders">
          <el-icon><Document /></el-icon>
          我的订单
        </el-button>
        <el-button type="primary" link @click="handleGoHealthRecords">
          <el-icon><DocumentChecked /></el-icon>
          健康档案
        </el-button>
        <el-button type="primary" link @click="handleGoExaminationAppointment">
          <el-icon><Picture /></el-icon>
          检查预约
        </el-button>
        <el-button type="primary" link @click="handleGoMyQueues">
          <el-icon><Timer /></el-icon>
          我的排队
        </el-button>
        <el-button type="primary" link @click="handleGoMyPrescriptions">
          <el-icon><DocumentChecked /></el-icon>
          我的药方
        </el-button>
        <el-button type="primary" link @click="handleGoMessages">
          <el-icon><Bell /></el-icon>
          消息中心
        </el-button>
        <span class="user-name">{{ currentUser.username }}</span>
        <el-button type="primary" link @click="handleLogout">退出登录</el-button>
      </div>
    </div>
    
    <div class="main-content">
      <el-card class="appointment-banner-card">
        <div class="banner-content">
          <div class="banner-info">
            <h2 class="banner-title">在线挂号，便捷就医</h2>
            <p class="banner-desc">选择科室和医生，轻松完成预约挂号，减少排队等待时间</p>
            <div class="banner-buttons">
              <el-button type="primary" size="large" @click="handleGoAppointment" class="primary-action-btn">
                <el-icon><Calendar /></el-icon>
                立即挂号
              </el-button>
              <el-button size="large" @click="handleGoMyAppointments">
                <el-icon><Clock /></el-icon>
                查看我的挂号记录
              </el-button>
            </div>
          </div>
          <div class="banner-stats">
            <div class="stat-item">
              <div class="stat-num">10+</div>
              <div class="stat-label">临床科室</div>
            </div>
            <div class="stat-item">
              <div class="stat-num">50+</div>
              <div class="stat-label">专业医生</div>
            </div>
            <div class="stat-item">
              <div class="stat-num">24h</div>
              <div class="stat-label">在线服务</div>
            </div>
          </div>
        </div>
      </el-card>
      
      <el-card class="pharmacy-banner-card">
        <div class="pharmacy-banner-content">
          <div class="pharmacy-icon-wrapper">
            <el-icon :size="48" color="#ffffff"><ShoppingCart /></el-icon>
          </div>
          <div class="pharmacy-info">
            <h3 class="pharmacy-title">在线药房，送药到家</h3>
            <p class="pharmacy-desc">浏览药品分类，添加购物车，在线支付后配送到家，让您足不出户享受便捷医疗服务</p>
            <div class="pharmacy-features">
              <span class="feature-tag">药品分类</span>
              <span class="feature-tag">在线支付</span>
              <span class="feature-tag">物流跟踪</span>
              <span class="feature-tag">正品保障</span>
            </div>
          </div>
          <el-button type="primary" size="large" class="pharmacy-start-btn" @click="handleGoPharmacy">
            <el-icon><ShoppingCart /></el-icon>
            进入药房
          </el-button>
        </div>
      </el-card>
      
      <el-card class="ai-banner-card">
        <div class="ai-banner-content">
          <div class="ai-icon-wrapper">
            <el-icon :size="48" color="#ffffff"><ChatDotRound /></el-icon>
          </div>
          <div class="ai-info">
            <h3 class="ai-title">AI智能问诊助手</h3>
            <p class="ai-desc">描述您的症状，AI为您推荐合适的科室和医生，24小时在线服务</p>
            <div class="ai-features">
              <span class="feature-tag">症状咨询</span>
              <span class="feature-tag">科室推荐</span>
              <span class="feature-tag">用药建议</span>
              <span class="feature-tag">健康科普</span>
            </div>
          </div>
          <el-button type="primary" size="large" class="ai-start-btn" @click="handleGoAiConsultation">
            <el-icon><ChatDotRound /></el-icon>
            开始问诊
          </el-button>
        </div>
      </el-card>
      
      <el-card class="queue-banner-card">
        <div class="queue-banner-content">
          <div class="queue-icon-wrapper">
            <el-icon :size="48" color="#ffffff"><Picture /></el-icon>
          </div>
          <div class="queue-info">
            <h3 class="queue-title">检查排队系统</h3>
            <p class="queue-desc">在线预约CT、MRI等医技检查，实时查看排队进度，预估等待时间，避免错过叫号</p>
            <div class="queue-features">
              <span class="feature-tag">在线预约</span>
              <span class="feature-tag">排队进度</span>
              <span class="feature-tag">消息提醒</span>
              <span class="feature-tag">实时刷新</span>
            </div>
          </div>
          <div class="queue-buttons">
            <el-button type="primary" size="large" class="queue-start-btn" @click="handleGoExaminationAppointment">
              <el-icon><Picture /></el-icon>
              预约检查
            </el-button>
            <el-button size="large" class="queue-history-btn" @click="handleGoMyQueues">
              <el-icon><Timer /></el-icon>
              我的排队
            </el-button>
          </div>
        </div>
      </el-card>
      
      <el-card class="prescription-banner-card">
        <div class="prescription-banner-content">
          <div class="prescription-icon-wrapper">
            <el-icon :size="48" color="#ffffff"><DocumentChecked /></el-icon>
          </div>
          <div class="prescription-info">
            <h3 class="prescription-title">电子药方管理</h3>
            <p class="prescription-desc">查看医生为您开具的电子处方，了解药品清单、用量用法，凭电子药方前往药房取药或在线购药</p>
            <div class="prescription-features">
              <span class="feature-tag">处方查询</span>
              <span class="feature-tag">药品清单</span>
              <span class="feature-tag">用量说明</span>
              <span class="feature-tag">取药购药</span>
            </div>
          </div>
          <el-button type="primary" size="large" class="prescription-start-btn" @click="handleGoMyPrescriptions">
            <el-icon><DocumentChecked /></el-icon>
            查看我的药方
          </el-button>
        </div>
      </el-card>
      
      <el-card class="welcome-card">
        <template #header>
          <span>欢迎回来</span>
        </template>
        <p>这是智慧医院管理系统的首页，登录成功后跳转至此。</p>
        <p>您可以在此处查看医院运营数据、管理患者信息、处理预约挂号等业务。</p>
      </el-card>
      
      <div class="stats-grid">
        <div 
          v-for="(stat, index) in stats" 
          :key="index" 
          class="stat-card"
          :style="{ '--stat-color': stat.color, '--stat-bg': stat.bgColor }"
        >
          <div class="stat-icon" :style="{ backgroundColor: stat.bgColor }">
            <el-icon :size="28" :color="stat.color">
              <component :is="stat.icon" />
            </el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-title">{{ stat.title }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-container {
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
  padding: 0 40px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.system-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.appointment-btn {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  border: none;
}

.pharmacy-btn {
  background: linear-gradient(135deg, #f56c6c 0%, #f78989 100%);
  border: none;
}

.ai-btn {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
  border: none;
}

.user-name {
  font-size: 15px;
  color: #606266;
}

.main-content {
  flex: 1;
  padding: 30px 40px;
  overflow-y: auto;
}

.appointment-banner-card {
  margin-bottom: 30px;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  overflow: hidden;
}

.appointment-banner-card :deep(.el-card__body) {
  padding: 0;
}

.banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 40px;
  color: #ffffff;
}

.banner-info {
  flex: 1;
  max-width: 600px;
}

.banner-title {
  font-size: 32px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 16px 0;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.banner-desc {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 28px 0;
  line-height: 1.6;
}

.banner-buttons {
  display: flex;
  gap: 16px;
}

.primary-action-btn {
  background: #ffffff;
  color: #667eea;
  border: none;
  font-weight: 600;
  padding: 12px 32px;
  transition: all 0.3s ease;
}

.primary-action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.banner-buttons .el-button:last-child {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.4);
  font-weight: 500;
}

.banner-buttons .el-button:last-child:hover {
  background: rgba(255, 255, 255, 0.3);
}

.banner-stats {
  display: flex;
  gap: 32px;
  padding-left: 40px;
  border-left: 2px solid rgba(255, 255, 255, 0.3);
}

.stat-item {
  text-align: center;
}

.stat-num {
  font-size: 36px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

.pharmacy-banner-card {
  margin-bottom: 30px;
  border: none;
  background: linear-gradient(135deg, #f56c6c 0%, #e6a23c 100%);
  border-radius: 16px;
  overflow: hidden;
}

.pharmacy-banner-card :deep(.el-card__body) {
  padding: 0;
}

.pharmacy-banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32px 40px;
  color: #ffffff;
  gap: 24px;
}

.pharmacy-icon-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.pharmacy-info {
  flex: 1;
}

.pharmacy-title {
  font-size: 24px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 8px 0;
}

.pharmacy-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 12px 0;
}

.pharmacy-features {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.pharmacy-start-btn {
  background: #ffffff;
  color: #f56c6c;
  border: none;
  font-weight: 600;
  padding: 12px 28px;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.pharmacy-start-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.ai-banner-card {
  margin-bottom: 30px;
  border: none;
  background: linear-gradient(135deg, #67c23a 0%, #409eff 100%);
  border-radius: 16px;
  overflow: hidden;
}

.ai-banner-card :deep(.el-card__body) {
  padding: 0;
}

.ai-banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32px 40px;
  color: #ffffff;
  gap: 24px;
}

.ai-icon-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ai-info {
  flex: 1;
}

.ai-title {
  font-size: 24px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 8px 0;
}

.ai-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 12px 0;
}

.ai-features {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.feature-tag {
  font-size: 12px;
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  padding: 4px 12px;
  border-radius: 12px;
}

.ai-start-btn {
  background: #ffffff;
  color: #67c23a;
  border: none;
  font-weight: 600;
  padding: 12px 28px;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.ai-start-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.queue-banner-card {
  margin-bottom: 30px;
  border: none;
  background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
  border-radius: 16px;
  overflow: hidden;
}

.queue-banner-card :deep(.el-card__body) {
  padding: 0;
}

.queue-banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32px 40px;
  color: #ffffff;
  gap: 24px;
}

.queue-icon-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.queue-info {
  flex: 1;
}

.queue-title {
  font-size: 24px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 8px 0;
}

.queue-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 12px 0;
}

.queue-features {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.queue-buttons {
  display: flex;
  gap: 12px;
  flex-shrink: 0;
}

.queue-start-btn {
  background: #ffffff;
  color: #8b5cf6;
  border: none;
  font-weight: 600;
  padding: 12px 28px;
  transition: all 0.3s ease;
}

.queue-start-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.queue-history-btn {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.4);
  font-weight: 600;
  padding: 12px 28px;
  transition: all 0.3s ease;
}

.queue-history-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.prescription-banner-card {
  margin-bottom: 30px;
  border: none;
  background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
  border-radius: 16px;
  overflow: hidden;
}

.prescription-banner-card :deep(.el-card__body) {
  padding: 0;
}

.prescription-banner-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32px 40px;
  color: #ffffff;
  gap: 24px;
}

.prescription-icon-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.prescription-info {
  flex: 1;
}

.prescription-title {
  font-size: 24px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 8px 0;
}

.prescription-desc {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 12px 0;
}

.prescription-features {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.prescription-start-btn {
  background: #ffffff;
  color: #0891b2;
  border: none;
  font-weight: 600;
  padding: 12px 28px;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.prescription-start-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.welcome-card {
  margin-bottom: 30px;
}

.welcome-card :deep(.el-card__header) {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.welcome-card p {
  color: #606266;
  line-height: 1.8;
  margin: 0;
}

.welcome-card p + p {
  margin-top: 10px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}

.stat-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-top: 6px;
}

@media (max-width: 768px) {
  .header {
    padding: 0 16px;
    height: auto;
    flex-direction: column;
    gap: 12px;
    padding: 12px 16px;
  }
  
  .header-left {
    width: 100%;
    justify-content: space-between;
  }
  
  .header-right {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .header-right .el-button {
    flex: 1;
    min-width: auto;
  }
  
  .system-title {
    font-size: 16px;
  }
  
  .main-content {
    padding: 16px;
  }
  
  .appointment-banner-card {
    border-radius: 12px;
  }
  
  .banner-content {
    flex-direction: column;
    padding: 24px 20px;
    text-align: center;
  }
  
  .banner-info {
    max-width: 100%;
  }
  
  .banner-title {
    font-size: 22px;
  }
  
  .banner-desc {
    font-size: 14px;
  }
  
  .banner-buttons {
    flex-direction: column;
    width: 100%;
  }
  
  .banner-buttons .el-button {
    width: 100%;
  }
  
  .banner-stats {
    margin-top: 24px;
    padding: 24px 0 0 0;
    border-left: none;
    border-top: 2px solid rgba(255, 255, 255, 0.3);
    width: 100%;
    justify-content: space-around;
  }
  
  .stat-num {
    font-size: 28px;
  }
  
  .pharmacy-banner-card {
    border-radius: 12px;
  }
  
  .pharmacy-banner-content {
    flex-direction: column;
    padding: 24px 20px;
    text-align: center;
  }
  
  .pharmacy-icon-wrapper {
    width: 64px;
    height: 64px;
  }
  
  .pharmacy-icon-wrapper .el-icon {
    font-size: 36px;
  }
  
  .pharmacy-title {
    font-size: 18px;
  }
  
  .pharmacy-desc {
    font-size: 13px;
  }
  
  .pharmacy-features {
    justify-content: center;
  }
  
  .pharmacy-start-btn {
    width: 100%;
  }
  
  .ai-banner-card {
    border-radius: 12px;
  }
  
  .ai-banner-content {
    flex-direction: column;
    padding: 24px 20px;
    text-align: center;
  }
  
  .ai-icon-wrapper {
    width: 64px;
    height: 64px;
  }
  
  .ai-icon-wrapper .el-icon {
    font-size: 36px;
  }
  
  .ai-title {
    font-size: 18px;
  }
  
  .ai-desc {
    font-size: 13px;
  }
  
  .ai-features {
    justify-content: center;
  }
  
  .ai-start-btn {
    width: 100%;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
