<script setup>
import { ref } from 'vue'
import { Document, UserFilled, Goods, Picture, TrendingUp, Clock, Message } from '@element-plus/icons-vue'

const stats = ref([
  {
    title: '总用户数',
    value: '1,286',
    change: '+12.5%',
    icon: UserFilled,
    color: '#409eff',
    bgColor: '#ecf5ff'
  },
  {
    title: '今日问诊',
    value: '86',
    change: '+8.2%',
    icon: Document,
    color: '#67c23a',
    bgColor: '#f0f9eb'
  },
  {
    title: '在售产品',
    value: '124',
    change: '+3.1%',
    icon: Goods,
    color: '#e6a23c',
    bgColor: '#fdf6ec'
  },
  {
    title: '轮播图数量',
    value: '6',
    change: '0%',
    icon: Picture,
    color: '#909399',
    bgColor: '#f4f4f5'
  }
])

const recentActivities = ref([
  {
    id: 1,
    type: 'user',
    title: '新用户注册',
    description: '用户张三完成注册',
    time: '10分钟前',
    icon: UserFilled
  },
  {
    id: 2,
    type: 'consultation',
    title: '新问诊订单',
    description: '用户李四发起在线问诊',
    time: '30分钟前',
    icon: Clock
  },
  {
    id: 3,
    type: 'product',
    title: '产品上架',
    description: '感冒灵颗粒已上架',
    time: '1小时前',
    icon: Goods
  },
  {
    id: 4,
    type: 'system',
    title: '系统更新',
    description: '系统版本已更新至 v2.1.0',
    time: '3小时前',
    icon: TrendingUp
  }
])
</script>

<template>
  <div class="admin-dashboard">
    <div class="page-header">
      <h1 class="page-title">管理首页</h1>
      <p class="page-desc">欢迎使用智慧医院管理系统后台</p>
    </div>
    
    <div class="stats-grid">
      <div 
        v-for="(stat, index) in stats" 
        :key="index" 
        class="stat-card"
      >
        <div class="stat-header">
          <div class="stat-icon" :style="{ backgroundColor: stat.bgColor }">
            <el-icon :size="24" :color="stat.color">
              <component :is="stat.icon" />
            </el-icon>
          </div>
          <div class="stat-change" :class="stat.change.startsWith('+') ? 'positive' : 'neutral'">
            {{ stat.change }}
          </div>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-title">{{ stat.title }}</div>
        </div>
      </div>
    </div>
    
    <div class="content-grid">
      <el-card class="activities-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">最近活动</span>
            <el-button type="primary" link>查看全部</el-button>
          </div>
        </template>
        <div class="activities-list">
          <div 
            v-for="activity in recentActivities" 
            :key="activity.id" 
            class="activity-item"
          >
            <div class="activity-icon">
              <el-icon :size="16" color="#409eff">
                <component :is="activity.icon" />
              </el-icon>
            </div>
            <div class="activity-content">
              <div class="activity-title">{{ activity.title }}</div>
              <div class="activity-desc">{{ activity.description }}</div>
            </div>
            <div class="activity-time">{{ activity.time }}</div>
          </div>
        </div>
      </el-card>
      
      <el-card class="quick-actions-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">快捷操作</span>
          </div>
        </template>
        <div class="quick-actions">
          <el-button type="primary" class="action-btn">
            <el-icon><UserFilled /></el-icon>
            添加用户
          </el-button>
          <el-button type="success" class="action-btn">
            <el-icon><Goods /></el-icon>
            上架产品
          </el-button>
          <el-button type="warning" class="action-btn">
            <el-icon><Picture /></el-icon>
            上传轮播图
          </el-button>
          <el-button type="info" class="action-btn">
            <el-icon><Message /></el-icon>
            查看消息
          </el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.admin-dashboard {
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
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}

.stat-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-change {
  font-size: 13px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 15px;
}

.stat-change.positive {
  color: #67c23a;
  background: #f0f9eb;
}

.stat-change.neutral {
  color: #909399;
  background: #f4f4f5;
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

.content-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
}

.activities-card,
.quick-actions-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.activities-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  transition: background 0.3s ease;
}

.activity-item:hover {
  background: #f5f7fa;
}

.activity-icon {
  width: 36px;
  height: 36px;
  background: #ecf5ff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.activity-content {
  flex: 1;
  min-width: 0;
}

.activity-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 2px;
}

.activity-desc {
  font-size: 13px;
  color: #909399;
}

.activity-time {
  font-size: 12px;
  color: #c0c4cc;
  flex-shrink: 0;
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-btn {
  width: 100%;
  height: 48px;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .content-grid {
    grid-template-columns: 1fr;
  }
  
  .stat-value {
    font-size: 24px;
  }
}
</style>
