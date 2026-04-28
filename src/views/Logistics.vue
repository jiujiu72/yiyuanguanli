<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  HomeFilled,
  ShoppingCart,
  Document,
  Bell,
  Location,
  Phone,
  ArrowLeft
} from '@element-plus/icons-vue'
import {
  getLogisticsByOrderId,
  logisticsStatusTexts,
  getLatestTrack
} from '../utils/logisticsData'
import {
  getOrderById
} from '../utils/orderData'
import { getUserInfo } from '../utils/auth'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const logistics = ref(null)
const order = ref(null)

const loadLogistics = () => {
  const orderId = parseInt(route.params.id)
  if (!orderId) {
    ElMessage.error('订单不存在')
    router.push('/orders')
    return
  }

  loading.value = true
  setTimeout(() => {
    logistics.value = getLogisticsByOrderId(orderId)
    order.value = getOrderById(orderId)
    
    if (!logistics.value) {
      ElMessage.warning('该订单暂无物流信息')
    }
    
    loading.value = false
  }, 300)
}

const handleGoBack = () => {
  router.back()
}

const handleGoHome = () => {
  router.push('/dashboard')
}

const handleGoOrders = () => {
  router.push('/orders')
}

const handleGoOrderDetail = () => {
  if (order.value) {
    router.push(`/orders/${order.value.id}`)
  }
}

const latestTrack = computed(() => {
  if (logistics.value) {
    return getLatestTrack(logistics.value)
  }
  return null
})

watch(() => route.params.id, () => {
  loadLogistics()
})

onMounted(() => {
  loadLogistics()
})
</script>

<template>
  <div class="logistics-container">
    <div class="header">
      <div class="header-left" @click="handleGoHome" style="cursor: pointer">
        <el-icon :size="32" color="#409eff">
          <HomeFilled />
        </el-icon>
        <span class="system-title">智慧医院管理系统</span>
      </div>
      <div class="header-right">
        <el-button type="primary" link @click="handleGoHome">
          <el-icon><HomeFilled /></el-icon>
          首页
        </el-button>
        <el-button type="primary" link @click="handleGoOrders">
          <el-icon><Document /></el-icon>
          订单列表
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <div class="page-header">
        <el-button link @click="handleGoBack" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <h1 class="page-title">物流跟踪</h1>
      </div>

      <div v-if="loading" class="loading-wrapper">
        <el-empty description="加载中..." />
      </div>

      <div v-else-if="!logistics" class="empty-wrapper">
        <el-empty description="暂无物流信息">
          <el-button type="primary" @click="handleGoOrders">返回订单列表</el-button>
        </el-empty>
      </div>

      <div v-else class="logistics-content">
        <el-card class="status-card">
          <div class="status-content">
            <div class="status-icon">
              <el-icon :size="48" color="#409eff">
                <ShoppingCart />
              </el-icon>
            </div>
            <div class="status-info">
              <h2 class="status-text">{{ logisticsStatusTexts[logistics.status] }}</h2>
              <p class="latest-info" v-if="latestTrack">
                {{ latestTrack.content }}
              </p>
              <p class="latest-time" v-if="latestTrack">
                {{ latestTrack.time }}
              </p>
            </div>
          </div>
        </el-card>

        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <el-icon><ShoppingCart /></el-icon>
              <span>物流信息</span>
            </div>
          </template>
          <div class="info-grid">
            <div class="info-item">
              <span class="label">物流公司：</span>
              <span class="value">{{ logistics.company }}</span>
            </div>
            <div class="info-item">
              <span class="label">运单号：</span>
              <span class="value">{{ logistics.trackingNo }}</span>
            </div>
            <div class="info-item">
              <span class="label">发货时间：</span>
              <span class="value">{{ logistics.createTime }}</span>
            </div>
            <div v-if="logistics.actualDelivery" class="info-item">
              <span class="label">签收时间：</span>
              <span class="value">{{ logistics.actualDelivery }}</span>
            </div>
          </div>
        </el-card>

        <el-card class="address-card">
          <template #header>
            <div class="card-header">
              <el-icon><Location /></el-icon>
              <span>收货信息</span>
            </div>
          </template>
          <div class="address-content">
            <div class="address-row">
              <el-icon :size="16"><Phone /></el-icon>
              <span class="name">{{ logistics.receiverName }}</span>
              <span class="phone">{{ logistics.receiverPhone }}</span>
            </div>
            <div class="address-row detail">
              <el-icon :size="16"><Location /></el-icon>
              <span class="address">{{ logistics.receiverAddress }}</span>
            </div>
          </div>
        </el-card>

        <el-card class="tracks-card">
          <template #header>
            <div class="card-header">
              <el-icon><Document /></el-icon>
              <span>物流轨迹</span>
            </div>
          </template>
          <div v-if="!logistics.tracks || logistics.tracks.length === 0" class="no-tracks">
            <el-empty description="暂无物流轨迹" />
          </div>
          <div v-else class="timeline">
            <div
              v-for="(track, index) in logistics.tracks"
              :key="track.id"
              class="timeline-item"
              :class="{ 'is-first': index === 0 }"
            >
              <div class="timeline-node">
                <div class="node-dot" :class="{ 'active': index === 0 }"></div>
                <div v-if="index < logistics.tracks.length - 1" class="node-line"></div>
              </div>
              <div class="timeline-content">
                <div class="content-header">
                  <span class="content-title">{{ track.title }}</span>
                  <span class="content-time">{{ track.time }}</span>
                </div>
                <p class="content-text">{{ track.content }}</p>
                <p v-if="track.location" class="content-location">
                  <el-icon><Location /></el-icon>
                  {{ track.location }}
                </p>
              </div>
            </div>
          </div>
        </el-card>

        <div v-if="order" class="order-summary">
          <el-card>
            <template #header>
              <div class="card-header">
                <el-icon><Document /></el-icon>
                <span>订单信息</span>
                <el-button type="primary" link size="small" @click="handleGoOrderDetail">
                  查看订单详情
                </el-button>
              </div>
            </template>
            <div class="order-content">
              <div class="order-row">
                <span class="label">订单编号：</span>
                <span class="value">{{ order.orderNo }}</span>
              </div>
              <div class="order-row">
                <span class="label">下单时间：</span>
                <span class="value">{{ order.createTime }}</span>
              </div>
              <div v-if="order.items" class="order-row">
                <span class="label">商品数量：</span>
                <span class="value">{{ order.items.length }} 件</span>
              </div>
              <div class="order-row">
                <span class="label">订单金额：</span>
                <span class="value amount">¥{{ order.actualAmount.toFixed(2) }}</span>
              </div>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.logistics-container {
  min-height: 100vh;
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
  position: sticky;
  top: 0;
  z-index: 100;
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
  gap: 8px;
}

.main-content {
  flex: 1;
  padding: 20px 40px 40px;
}

.page-header {
  margin-bottom: 20px;
}

.back-btn {
  margin-bottom: 12px;
  padding: 0;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin: 0;
}

.loading-wrapper,
.empty-wrapper,
.no-tracks {
  background: #ffffff;
  border-radius: 12px;
  padding: 60px 0;
  text-align: center;
}

.logistics-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 700px;
}

.status-card {
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.status-card :deep(.el-card__body) {
  padding: 24px;
}

.status-content {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.status-icon {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.status-info {
  flex: 1;
  color: #ffffff;
}

.status-text {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 8px 0;
}

.latest-info {
  font-size: 14px;
  opacity: 0.9;
  margin: 0 0 4px 0;
  line-height: 1.5;
}

.latest-time {
  font-size: 13px;
  opacity: 0.75;
  margin: 0;
}

.info-card,
.address-card,
.tracks-card,
.order-summary {
  border-radius: 12px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.card-header .el-button {
  margin-left: auto;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-item {
  display: flex;
  padding: 8px 0;
}

.info-item .label {
  width: 100px;
  font-size: 14px;
  color: #909399;
  flex-shrink: 0;
}

.info-item .value {
  font-size: 14px;
  color: #303133;
}

.address-content {
  padding: 8px 0;
}

.address-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
}

.address-row.detail {
  align-items: flex-start;
}

.name,
.phone {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.phone {
  margin-left: 16px;
}

.address {
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
}

.timeline {
  padding: 12px 0;
}

.timeline-item {
  display: flex;
  gap: 16px;
}

.timeline-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  width: 24px;
}

.node-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #dcdfe6;
  border: 2px solid #f5f7fa;
  flex-shrink: 0;
}

.node-dot.active {
  width: 16px;
  height: 16px;
  background: #409eff;
  border: 2px solid #ecf5ff;
}

.node-line {
  width: 1px;
  flex: 1;
  background: #e4e7ed;
  margin-top: 4px;
  margin-bottom: 4px;
}

.timeline-content {
  flex: 1;
  padding-bottom: 24px;
}

.timeline-item:last-child .timeline-content {
  padding-bottom: 0;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 4px;
}

.content-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.timeline-item.is-first .content-title {
  color: #409eff;
}

.content-time {
  font-size: 13px;
  color: #909399;
  flex-shrink: 0;
  margin-left: 16px;
}

.content-text {
  font-size: 14px;
  color: #606266;
  margin: 0 0 4px 0;
  line-height: 1.6;
}

.content-location {
  font-size: 13px;
  color: #909399;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.order-content {
  padding: 8px 0;
}

.order-row {
  display: flex;
  padding: 8px 0;
}

.order-row .label {
  width: 100px;
  font-size: 14px;
  color: #909399;
  flex-shrink: 0;
}

.order-row .value {
  font-size: 14px;
  color: #303133;
}

.order-row .value.amount {
  font-size: 18px;
  font-weight: 700;
  color: #e94560;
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

  .system-title {
    font-size: 16px;
  }

  .main-content {
    padding: 16px;
  }

  .status-content {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .content-header {
    flex-direction: column;
    gap: 4px;
  }

  .content-time {
    margin-left: 0;
  }
}
</style>
