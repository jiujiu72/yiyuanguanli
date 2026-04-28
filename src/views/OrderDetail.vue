<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  HomeFilled,
  ShoppingCart,
  Bell,
  Location,
  Phone,
  User,
  Document
} from '@element-plus/icons-vue'
import {
  getOrderById,
  orderTypeTexts,
  orderStatusTexts,
  orderStatusTypes,
  cancelOrder
} from '../utils/orderData'
import {
  getLogisticsByOrderId
} from '../utils/logisticsData'
import { getUserInfo } from '../utils/auth'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const order = ref(null)
const logistics = ref(null)

const loadOrder = () => {
  const orderId = parseInt(route.params.id)
  if (!orderId) {
    ElMessage.error('订单不存在')
    router.push('/orders')
    return
  }

  loading.value = true
  setTimeout(() => {
    order.value = getOrderById(orderId)
    
    if (!order.value) {
      ElMessage.error('订单不存在')
      router.push('/orders')
      return
    }

    logistics.value = getLogisticsByOrderId(orderId)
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

const handleGoMessages = () => {
  router.push('/messages')
}

const handleCancelOrder = () => {
  if (!order.value) return
  
  ElMessageBox.confirm(
    '确定要取消该订单吗？',
    '取消订单',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const result = cancelOrder(order.value.id)
    if (result) {
      ElMessage.success('订单已取消')
      loadOrder()
    } else {
      ElMessage.error('订单取消失败')
    }
  }).catch(() => {})
}

const handlePayOrder = () => {
  if (!order.value) return
  
  router.push({
    path: '/payment',
    query: {
      orderId: order.value.id,
      orderNo: order.value.orderNo,
      amount: order.value.actualAmount,
      type: order.value.type
    }
  })
}

const handleViewLogistics = () => {
  if (logistics.value) {
    router.push(`/logistics/${order.value.id}`)
  } else {
    ElMessage.warning('该订单暂无物流信息')
  }
}

const handleConfirmReceipt = () => {
  if (!order.value) return
  
  ElMessageBox.confirm(
    '确认已收到商品吗？',
    '确认收货',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    order.value.status = 'completed'
    ElMessage.success('确认收货成功')
    loadOrder()
  }).catch(() => {})
}

watch(() => route.params.id, () => {
  loadOrder()
})

onMounted(() => {
  loadOrder()
})
</script>

<template>
  <div class="order-detail-container">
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
        <el-button type="primary" link @click="handleGoMessages">
          <el-icon><Bell /></el-icon>
          消息
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <div class="page-header">
        <el-button link @click="handleGoBack" class="back-btn">
          <el-icon><Document /></el-icon>
          返回订单列表
        </el-button>
        <h1 class="page-title">订单详情</h1>
      </div>

      <div v-if="loading" class="loading-wrapper">
        <el-empty description="加载中..." />
      </div>

      <div v-else-if="!order" class="empty-wrapper">
        <el-empty description="订单不存在">
          <el-button type="primary" @click="handleGoOrders">返回订单列表</el-button>
        </el-empty>
      </div>

      <div v-else class="order-detail-content">
        <el-card class="status-card">
          <div class="status-content">
            <div class="status-info">
              <el-tag :type="orderStatusTypes[order.status]" size="large">
                {{ orderStatusTexts[order.status] }}
              </el-tag>
              <span class="order-type">{{ orderTypeTexts[order.type] }}</span>
            </div>
            <div class="order-actions">
              <el-button
                v-if="order.status === 'pending_payment'"
                type="primary"
                size="large"
                @click="handlePayOrder"
              >
                立即支付
              </el-button>
              <el-button
                v-if="order.status === 'pending_payment'"
                type="danger"
                size="large"
                @click="handleCancelOrder"
              >
                取消订单
              </el-button>
              <el-button
                v-if="order.status === 'shipped'"
                type="primary"
                size="large"
                @click="handleViewLogistics"
              >
                <el-icon><ShoppingCart /></el-icon>
                查看物流
              </el-button>
              <el-button
                v-if="order.status === 'shipped'"
                type="success"
                size="large"
                @click="handleConfirmReceipt"
              >
                确认收货
              </el-button>
            </div>
          </div>
        </el-card>

        <el-card class="info-card">
          <template #header>
            <span class="card-title">订单信息</span>
          </template>
          <div class="info-grid">
            <div class="info-item">
              <span class="label">订单编号：</span>
              <span class="value">{{ order.orderNo }}</span>
            </div>
            <div class="info-item">
              <span class="label">下单时间：</span>
              <span class="value">{{ order.createTime }}</span>
            </div>
            <div class="info-item">
              <span class="label">支付时间：</span>
              <span class="value">{{ order.payTime || '未支付' }}</span>
            </div>
            <div class="info-item">
              <span class="label">更新时间：</span>
              <span class="value">{{ order.updateTime }}</span>
            </div>
          </div>
        </el-card>

        <el-card v-if="order.receiverName" class="address-card">
          <template #header>
            <div class="card-header">
              <el-icon><Location /></el-icon>
              <span>收货信息</span>
            </div>
          </template>
          <div class="address-content">
            <div class="address-row">
              <el-icon :size="16"><User /></el-icon>
              <span class="name">{{ order.receiverName }}</span>
              <el-icon :size="16" style="margin-left: 20px"><Phone /></el-icon>
              <span class="phone">{{ order.receiverPhone }}</span>
            </div>
            <div class="address-row address-detail">
              <el-icon :size="16"><Location /></el-icon>
              <span>{{ order.receiverAddress }}</span>
            </div>
          </div>
        </el-card>

        <el-card v-if="logistics" class="logistics-card">
          <template #header>
            <div class="card-header">
              <el-icon><ShoppingCart /></el-icon>
              <span>物流信息</span>
              <el-button type="primary" link size="small" @click="handleViewLogistics">
                查看详情
              </el-button>
            </div>
          </template>
          <div class="logistics-content">
            <div class="logistics-row">
              <span class="label">物流公司：</span>
              <span class="value">{{ logistics.company }}</span>
            </div>
            <div class="logistics-row">
              <span class="label">运单号：</span>
              <span class="value">{{ logistics.trackingNo }}</span>
            </div>
            <div v-if="logistics.tracks && logistics.tracks.length > 0" class="logistics-row latest">
              <span class="label">最新状态：</span>
              <span class="value">{{ logistics.tracks[0].content }}</span>
            </div>
          </div>
        </el-card>

        <el-card v-if="order.type === 'medicine' && order.items" class="items-card">
          <template #header>
            <span class="card-title">商品清单（共 {{ order.items.length }} 件）</span>
          </template>
          <div class="items-list">
            <div
              v-for="item in order.items"
              :key="item.id"
              class="order-item"
            >
              <div class="item-image">
                <img v-if="item.image" :src="item.image" :alt="item.productName" />
              </div>
              <div class="item-info">
                <h4 class="item-name">{{ item.productName }}</h4>
                <p class="item-spec">{{ item.specification }}</p>
                <div class="item-price-row">
                  <span class="item-price">¥{{ item.price.toFixed(2) }}</span>
                  <span class="item-quantity">×{{ item.quantity }}</span>
                  <span class="item-subtotal">¥{{ item.subtotal.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>

        <el-card v-else-if="order.type === 'appointment' && order.appointmentInfo" class="appointment-card">
          <template #header>
            <span class="card-title">预约信息</span>
          </template>
          <div class="appointment-content">
            <div class="info-row">
              <span class="label">医生：</span>
              <span class="value">{{ order.appointmentInfo.doctorName }}</span>
            </div>
            <div class="info-row">
              <span class="label">科室：</span>
              <span class="value">{{ order.appointmentInfo.departmentName }}</span>
            </div>
            <div class="info-row">
              <span class="label">就诊日期：</span>
              <span class="value">{{ order.appointmentInfo.appointmentDate }}</span>
            </div>
            <div class="info-row">
              <span class="label">就诊时段：</span>
              <span class="value">{{ order.appointmentInfo.timeSlot }}</span>
            </div>
          </div>
        </el-card>

        <el-card v-else-if="order.type === 'consultation' && order.consultationInfo" class="consultation-card">
          <template #header>
            <span class="card-title">问诊信息</span>
          </template>
          <div class="consultation-content">
            <div class="info-row">
              <span class="label">医生：</span>
              <span class="value">{{ order.consultationInfo.doctorName }}</span>
            </div>
            <div class="info-row">
              <span class="label">科室：</span>
              <span class="value">{{ order.consultationInfo.departmentName }}</span>
            </div>
            <div class="info-row">
              <span class="label">问诊类型：</span>
              <span class="value">{{ order.consultationInfo.consultationType }}</span>
            </div>
          </div>
        </el-card>

        <el-card class="summary-card">
          <template #header>
            <span class="card-title">费用明细</span>
          </template>
          <div class="summary-content">
            <div class="summary-row">
              <span class="label">商品金额：</span>
              <span class="value">¥{{ order.totalAmount.toFixed(2) }}</span>
            </div>
            <div v-if="order.discountAmount > 0" class="summary-row">
              <span class="label">优惠金额：</span>
              <span class="value discount">-¥{{ order.discountAmount.toFixed(2) }}</span>
            </div>
            <div class="summary-row total-row">
              <span class="label">实付金额：</span>
              <span class="value">
                <span class="currency">¥</span>
                <span class="total-price">{{ order.actualAmount.toFixed(2) }}</span>
              </span>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<style scoped>
.order-detail-container {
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
.empty-wrapper {
  background: #ffffff;
  border-radius: 12px;
  padding: 60px 0;
  text-align: center;
}

.order-detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 800px;
}

.status-card {
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.status-card :deep(.el-card__body) {
  padding: 20px;
}

.status-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.order-type {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

.order-actions {
  display: flex;
  gap: 12px;
}

.info-card,
.address-card,
.logistics-card,
.items-card,
.appointment-card,
.consultation-card,
.summary-card {
  border-radius: 12px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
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

.address-row.address-detail {
  align-items: flex-start;
}

.name,
.phone {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.logistics-content {
  padding: 8px 0;
}

.logistics-row {
  display: flex;
  padding: 8px 0;
}

.logistics-row.latest {
  color: #409eff;
  font-weight: 500;
}

.logistics-row .label {
  width: 80px;
  font-size: 14px;
  color: #909399;
  flex-shrink: 0;
}

.logistics-row .value {
  font-size: 14px;
  color: #303133;
}

.items-list {
  padding: 8px 0;
}

.order-item {
  display: flex;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.order-item:last-child {
  border-bottom: none;
}

.item-image {
  width: 80px;
  height: 80px;
  background: #f5f7fa;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 4px 0;
}

.item-spec {
  font-size: 13px;
  color: #909399;
  margin: 0 0 8px 0;
}

.item-price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-price {
  font-size: 14px;
  color: #606266;
}

.item-quantity {
  font-size: 14px;
  color: #909399;
}

.item-subtotal {
  font-size: 16px;
  font-weight: 700;
  color: #e94560;
}

.appointment-content,
.consultation-content {
  padding: 8px 0;
}

.summary-content {
  padding: 8px 0;
}

.summary-row {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 8px 0;
}

.summary-row .label {
  font-size: 14px;
  color: #606266;
  width: 100px;
  text-align: right;
}

.summary-row .value {
  font-size: 14px;
  color: #303133;
  width: 120px;
  text-align: right;
}

.summary-row .value.discount {
  color: #67c23a;
}

.summary-row.total-row {
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.summary-row.total-row .label {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.summary-row.total-row .value {
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
  gap: 4px;
}

.summary-row.total-row .currency {
  font-size: 14px;
  color: #e94560;
  font-weight: 600;
}

.summary-row.total-row .total-price {
  font-size: 24px;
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
    gap: 16px;
    align-items: flex-start;
  }

  .order-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .item-price-row {
    flex-wrap: wrap;
    gap: 8px;
  }
}
</style>
