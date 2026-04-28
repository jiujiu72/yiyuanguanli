<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  HomeFilled,
  ShoppingCart,
  Bell,
  View,
  Truck,
  Document,
  Phone,
  Location
} from '@element-plus/icons-vue'
import {
  getOrders,
  getOrderById,
  orderTypeTexts,
  orderStatusTexts,
  orderStatusTypes,
  orderStatuses,
  cancelOrder
} from '../utils/orderData'
import {
  getLogisticsByOrderId,
  logisticsStatusTexts
} from '../utils/logisticsData'
import { getUserInfo } from '../utils/auth'

const router = useRouter()

const loading = ref(false)
const activeTab = ref('all')
const orders = ref([])
const dialogVisible = ref(false)
const currentOrder = ref(null)
const logistics = ref(null)

const orderTabs = [
  { name: 'all', label: '全部' },
  { name: 'pending_payment', label: '待支付' },
  { name: 'paid', label: '待发货' },
  { name: 'shipped', label: '待收货' },
  { name: 'completed', label: '已完成' }
]

const loadOrders = () => {
  loading.value = true
  setTimeout(() => {
    const userInfo = getUserInfo()
    const options = { userId: userInfo?.id || 1 }
    
    if (activeTab.value !== 'all') {
      options.status = activeTab.value
    }
    
    orders.value = getOrders(options)
    loading.value = false
  }, 300)
}

const handleTabChange = () => {
  loadOrders()
}

const handleViewOrder = (order) => {
  router.push(`/orders/${order.id}`)
}

const handleViewDetail = (order, event) => {
  event.stopPropagation()
  handleViewOrder(order)
}

const handleCancelOrder = (order, event) => {
  event.stopPropagation()
  ElMessageBox.confirm(
    '确定要取消该订单吗？',
    '取消订单',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const result = cancelOrder(order.id)
    if (result) {
      ElMessage.success('订单已取消')
      loadOrders()
    } else {
      ElMessage.error('订单取消失败')
    }
  }).catch(() => {})
}

const handlePayOrder = (order, event) => {
  event.stopPropagation()
  router.push({
    path: '/payment',
    query: {
      orderId: order.id,
      orderNo: order.orderNo,
      amount: order.actualAmount,
      type: order.type
    }
  })
}

const handleConfirmReceipt = (order, event) => {
  event.stopPropagation()
  ElMessageBox.confirm(
    '确认已收到商品吗？',
    '确认收货',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    order.status = 'completed'
    ElMessage.success('确认收货成功')
    loadOrders()
  }).catch(() => {})
}

const handleViewLogistics = (order, event) => {
  event.stopPropagation()
  if (order.logistics) {
    router.push(`/logistics/${order.id}`)
  } else {
    ElMessage.warning('该订单暂无物流信息')
  }
}

const handleGoHome = () => {
  router.push('/dashboard')
}

const handleGoPharmacy = () => {
  router.push('/pharmacy')
}

const handleGoMessages = () => {
  router.push('/messages')
}

const getOrderTypeIcon = (type) => {
  const iconMap = {
    medicine: ShoppingCart,
    appointment: Document,
    consultation: Phone
  }
  return iconMap[type] || Document
}

onMounted(() => {
  loadOrders()
})
</script>

<template>
  <div class="orders-container">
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
        <el-button type="primary" link @click="handleGoPharmacy">
          <el-icon><ShoppingCart /></el-icon>
          药房
        </el-button>
        <el-button type="primary" link @click="handleGoMessages">
          <el-icon><Bell /></el-icon>
          消息
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <div class="page-header">
        <h1 class="page-title">我的订单</h1>
      </div>

      <el-card class="tabs-card">
        <el-tabs v-model="activeTab" @tab-change="handleTabChange">
          <el-tab-pane
            v-for="tab in orderTabs"
            :key="tab.name"
            :label="tab.label"
            :name="tab.name"
          />
        </el-tabs>
      </el-card>

      <div v-if="loading" class="loading-wrapper">
        <el-empty description="加载中..." />
      </div>

      <div v-else-if="orders.length === 0" class="empty-wrapper">
        <el-empty description="暂无订单">
          <el-button type="primary" @click="handleGoPharmacy">去逛逛</el-button>
        </el-empty>
      </div>

      <div v-else class="orders-list">
        <div
          v-for="order in orders"
          :key="order.id"
          class="order-card"
          @click="handleViewOrder(order)"
        >
          <div class="order-header">
            <div class="order-info-left">
              <el-icon :size="16" class="order-type-icon">
                <component :is="getOrderTypeIcon(order.type)" />
              </el-icon>
              <span class="order-no">订单号：{{ order.orderNo }}</span>
              <span class="order-type">{{ orderTypeTexts[order.type] }}</span>
            </div>
            <div class="order-info-right">
              <el-tag :type="orderStatusTypes[order.status]">
                {{ orderStatusTexts[order.status] }}
              </el-tag>
            </div>
          </div>

          <div v-if="order.type === 'medicine' && order.items" class="order-items">
            <div
              v-for="(item, index) in order.items.slice(0, 3)"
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
                </div>
              </div>
            </div>
            <div v-if="order.items.length > 3" class="more-items">
              还有 {{ order.items.length - 3 }} 件商品
            </div>
          </div>

          <div v-else-if="order.type === 'appointment' && order.appointmentInfo" class="appointment-info">
            <div class="info-row">
              <span class="label">医生：</span>
              <span class="value">{{ order.appointmentInfo.doctorName }}</span>
            </div>
            <div class="info-row">
              <span class="label">科室：</span>
              <span class="value">{{ order.appointmentInfo.departmentName }}</span>
            </div>
            <div class="info-row">
              <span class="label">时间：</span>
              <span class="value">{{ order.appointmentInfo.appointmentDate }} {{ order.appointmentInfo.timeSlot }}</span>
            </div>
          </div>

          <div v-else-if="order.type === 'consultation' && order.consultationInfo" class="consultation-info">
            <div class="info-row">
              <span class="label">医生：</span>
              <span class="value">{{ order.consultationInfo.doctorName }}</span>
            </div>
            <div class="info-row">
              <span class="label">科室：</span>
              <span class="value">{{ order.consultationInfo.departmentName }}</span>
            </div>
            <div class="info-row">
              <span class="label">类型：</span>
              <span class="value">{{ order.consultationInfo.consultationType }}</span>
            </div>
          </div>

          <div class="order-footer">
            <div class="order-time">
              下单时间：{{ order.createTime }}
            </div>
            <div class="order-summary">
              <span class="item-count" v-if="order.items">
                共 {{ order.items.length }} 件商品
              </span>
              <span class="total-amount">
                实付：<span class="amount">¥{{ order.actualAmount.toFixed(2) }}</span>
              </span>
            </div>
          </div>

          <div class="order-actions">
            <el-button
              type="primary"
              link
              size="small"
              @click="handleViewDetail(order, $event)"
            >
              <el-icon><View /></el-icon>
              查看详情
            </el-button>

            <el-button
              v-if="order.status === 'pending_payment'"
              type="primary"
              size="small"
              @click="handlePayOrder(order, $event)"
            >
              立即支付
            </el-button>

            <el-button
              v-if="order.status === 'pending_payment'"
              type="danger"
              link
              size="small"
              @click="handleCancelOrder(order, $event)"
            >
              取消订单
            </el-button>

            <el-button
              v-if="order.status === 'shipped'"
              type="primary"
              link
              size="small"
              @click="handleViewLogistics(order, $event)"
            >
              <el-icon><Truck /></el-icon>
              查看物流
            </el-button>

            <el-button
              v-if="order.status === 'shipped'"
              type="success"
              size="small"
              @click="handleConfirmReceipt(order, $event)"
            >
              确认收货
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.orders-container {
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

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin: 0;
}

.tabs-card {
  margin-bottom: 20px;
  border-radius: 12px;
}

.loading-wrapper,
.empty-wrapper {
  background: #ffffff;
  border-radius: 12px;
  padding: 60px 0;
  text-align: center;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.order-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fafafa;
  border-bottom: 1px solid #ebeef5;
}

.order-info-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.order-type-icon {
  color: #409eff;
}

.order-no {
  font-size: 14px;
  color: #606266;
}

.order-type {
  font-size: 12px;
  color: #909399;
  background: #f4f4f5;
  padding: 2px 8px;
  border-radius: 4px;
}

.order-items {
  padding: 16px 20px;
}

.order-item {
  display: flex;
  gap: 16px;
  padding: 12px 0;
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
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 4px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-spec {
  font-size: 12px;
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
  font-weight: 600;
  color: #e94560;
}

.item-quantity {
  font-size: 14px;
  color: #909399;
}

.more-items {
  text-align: center;
  padding: 12px 0;
  color: #909399;
  font-size: 13px;
  cursor: pointer;
}

.appointment-info,
.consultation-info {
  padding: 16px 20px;
}

.info-row {
  display: flex;
  padding: 8px 0;
}

.info-row .label {
  width: 80px;
  font-size: 14px;
  color: #909399;
  flex-shrink: 0;
}

.info-row .value {
  font-size: 14px;
  color: #303133;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  border-top: 1px solid #ebeef5;
}

.order-time {
  font-size: 13px;
  color: #909399;
}

.order-summary {
  display: flex;
  align-items: center;
  gap: 24px;
}

.item-count {
  font-size: 13px;
  color: #606266;
}

.total-amount {
  font-size: 14px;
  color: #606266;
}

.total-amount .amount {
  font-size: 18px;
  font-weight: 700;
  color: #e94560;
}

.order-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 12px 20px 16px;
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

  .order-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .order-info-left {
    flex-wrap: wrap;
  }

  .order-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .order-summary {
    width: 100%;
    justify-content: space-between;
  }

  .order-actions {
    flex-wrap: wrap;
  }
}
</style>
