<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  HomeFilled,
  Document,
  Bell,
  Check,
  Warning
} from '@element-plus/icons-vue'
import {
  paymentMethods,
  paymentMethodTexts,
  getPaymentByOrderId,
  createPayment,
  processPayment
} from '../utils/paymentData'
import {
  getOrderById,
  getOrderByNo
} from '../utils/orderData'
import { getUserInfo } from '../utils/auth'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const paying = ref(false)
const order = ref(null)
const paymentMethod = ref('wechat')
const paySuccess = ref(false)

const loadOrder = () => {
  const orderId = route.query.orderId
  const orderNo = route.query.orderNo
  
  if (orderId) {
    order.value = getOrderById(parseInt(orderId))
  } else if (orderNo) {
    order.value = getOrderByNo(orderNo)
  }
  
  if (!order.value) {
    ElMessage.error('订单不存在')
    router.push('/orders')
  }
}

const paymentAmount = computed(() => {
  if (order.value) {
    return order.value.actualAmount
  }
  return parseFloat(route.query.amount) || 0
})

const paymentType = computed(() => {
  return route.query.type || 'medicine'
})

const typeText = computed(() => {
  const typeMap = {
    medicine: '药品订单',
    appointment: '挂号订单',
    consultation: '问诊订单'
  }
  return typeMap[paymentType.value] || '订单'
})

const handleGoHome = () => {
  router.push('/dashboard')
}

const handleGoOrders = () => {
  router.push('/orders')
}

const handleGoMessages = () => {
  router.push('/messages')
}

const handleGoBack = () => {
  if (paySuccess.value) {
    router.push('/orders')
  } else {
    router.back()
  }
}

const handlePay = () => {
  if (!paymentMethod.value) {
    ElMessage.warning('请选择支付方式')
    return
  }

  ElMessageBox.confirm(
    `确认支付 ¥${paymentAmount.value.toFixed(2)} 吗？`,
    '支付确认',
    {
      confirmButtonText: '确认支付',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    paying.value = true
    
    setTimeout(() => {
      const userInfo = getUserInfo()
      
      let paymentData = {
        orderId: order.value?.id || parseInt(route.query.orderId) || 0,
        orderNo: order.value?.orderNo || route.query.orderNo || '',
        userId: userInfo?.id || 1,
        amount: paymentAmount.value,
        method: paymentMethod.value
      }

      const newPayment = createPayment(paymentData)
      processPayment(newPayment.id)

      if (order.value) {
        order.value.status = 'paid'
        order.value.payTime = new Date().toLocaleString('zh-CN')
      }

      paying.value = false
      paySuccess.value = true
      ElMessage.success('支付成功')
    }, 2000)
  }).catch(() => {})
}

onMounted(() => {
  loadOrder()
})

watch(() => route.query, () => {
  loadOrder()
}, { deep: true })
</script>

<template>
  <div class="payment-container">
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
          订单
        </el-button>
        <el-button type="primary" link @click="handleGoMessages">
          <el-icon><Bell /></el-icon>
          消息
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <div v-if="paySuccess" class="success-section">
        <div class="success-icon">
          <el-icon :size="64" color="#67c23a">
            <Check />
          </el-icon>
        </div>
        <h2 class="success-title">支付成功</h2>
        <p class="success-desc">您的{{ typeText }}已支付成功</p>
        <div class="payment-info">
          <div class="info-row">
            <span class="label">支付金额：</span>
            <span class="value amount">¥{{ paymentAmount.toFixed(2) }}</span>
          </div>
          <div class="info-row">
            <span class="label">支付方式：</span>
            <span class="value">{{ paymentMethodTexts[paymentMethod] }}</span>
          </div>
          <div v-if="order" class="info-row">
            <span class="label">订单编号：</span>
            <span class="value">{{ order.orderNo }}</span>
          </div>
        </div>
        <div class="success-actions">
          <el-button type="primary" size="large" @click="handleGoOrders">
            查看订单
          </el-button>
          <el-button size="large" @click="handleGoHome">
            返回首页
          </el-button>
        </div>
      </div>

      <div v-else class="payment-section">
        <div class="page-header">
          <h1 class="page-title">收银台</h1>
          <p class="page-desc">{{ typeText }}支付</p>
        </div>

        <el-card class="amount-card">
          <div class="amount-content">
            <span class="amount-label">支付金额</span>
            <div class="amount-value">
              <span class="currency">¥</span>
              <span class="price">{{ paymentAmount.toFixed(2) }}</span>
            </div>
          </div>
        </el-card>

        <el-card class="method-card">
          <template #header>
            <span class="card-title">选择支付方式</span>
          </template>
          <div class="method-list">
            <div
              class="method-item"
              :class="{ 'is-selected': paymentMethod === 'wechat' }"
              @click="paymentMethod = 'wechat'"
            >
              <div class="method-icon wechat">
                <svg viewBox="0 0 48 48" class="icon-svg">
                  <path fill="#07C160" d="M24 4C12.96 4 4 11.48 4 20.8c0 5.12 3.24 9.64 8.08 12.64l-2.24 6.56c-.08.24-.04.52.12.72.16.2.44.28.72.24l7.44-1.88c3.24 1.12 6.76 1.72 10.4 1.72 11.04 0 20-7.48 20-16.8C44 11.48 35.04 4 24 4z"/>
                </svg>
              </div>
              <div class="method-info">
                <span class="method-name">微信支付</span>
                <span class="method-desc">推荐使用</span>
              </div>
              <div class="method-check">
                <el-icon v-if="paymentMethod === 'wechat'" :size="20" color="#409eff">
                  <Check />
                </el-icon>
              </div>
            </div>

            <div
              class="method-item"
              :class="{ 'is-selected': paymentMethod === 'alipay' }"
              @click="paymentMethod = 'alipay'"
            >
              <div class="method-icon alipay">
                <svg viewBox="0 0 48 48" class="icon-svg">
                  <path fill="#1677FF" d="M24 4C12.96 4 4 12.96 4 24s8.96 20 20 20 20-8.96 20-20S35.04 4 24 4z"/>
                </svg>
              </div>
              <div class="method-info">
                <span class="method-name">支付宝</span>
                <span class="method-desc">支付宝快捷支付</span>
              </div>
              <div class="method-check">
                <el-icon v-if="paymentMethod === 'alipay'" :size="20" color="#409eff">
                  <Check />
                </el-icon>
              </div>
            </div>

            <div
              class="method-item"
              :class="{ 'is-selected': paymentMethod === 'balance' }"
              @click="paymentMethod = 'balance'"
            >
              <div class="method-icon balance">
                <svg viewBox="0 0 48 48" class="icon-svg">
                  <path fill="#67c23a" d="M24 4C12.96 4 4 12.96 4 24s8.96 20 20 20 20-8.96 20-20S35.04 4 24 4z"/>
                </svg>
              </div>
              <div class="method-info">
                <span class="method-name">余额支付</span>
                <span class="method-desc">账户余额支付</span>
              </div>
              <div class="method-check">
                <el-icon v-if="paymentMethod === 'balance'" :size="20" color="#409eff">
                  <Check />
                </el-icon>
              </div>
            </div>
          </div>
        </el-card>

        <div v-if="order" class="order-summary">
          <el-card>
            <template #header>
              <span class="card-title">订单信息</span>
            </template>
            <div class="summary-content">
              <div class="summary-row">
                <span class="label">订单编号：</span>
                <span class="value">{{ order.orderNo }}</span>
              </div>
              <div class="summary-row">
                <span class="label">订单类型：</span>
                <span class="value">{{ typeText }}</span>
              </div>
              <div v-if="order.items" class="summary-row">
                <span class="label">商品数量：</span>
                <span class="value">{{ order.items.length }} 件</span>
              </div>
              <div class="summary-row total-row">
                <span class="label">应付金额：</span>
                <span class="value">¥{{ paymentAmount.toFixed(2) }}</span>
              </div>
            </div>
          </el-card>
        </div>

        <div class="payment-footer">
          <div class="footer-left">
            <el-button link @click="handleGoBack">取消支付</el-button>
          </div>
          <div class="footer-right">
            <div class="footer-amount">
              <span class="label">应付金额：</span>
              <span class="currency">¥</span>
              <span class="price">{{ paymentAmount.toFixed(2) }}</span>
            </div>
            <el-button
              type="primary"
              size="large"
              :loading="paying"
              @click="handlePay"
            >
              {{ paying ? '支付中...' : '立即支付' }}
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.payment-container {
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
  padding: 20px 40px 100px;
}

.success-section {
  background: #ffffff;
  border-radius: 12px;
  padding: 60px 40px;
  text-align: center;
}

.success-icon {
  margin-bottom: 24px;
}

.success-title {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 8px 0;
}

.success-desc {
  font-size: 16px;
  color: #909399;
  margin: 0 0 32px 0;
}

.payment-info {
  background: #f5f7fa;
  border-radius: 12px;
  padding: 24px;
  max-width: 400px;
  margin: 0 auto 32px;
  text-align: left;
}

.info-row {
  display: flex;
  padding: 12px 0;
  border-bottom: 1px solid #ebeef5;
}

.info-row:last-child {
  border-bottom: none;
}

.info-row .label {
  width: 100px;
  font-size: 14px;
  color: #909399;
  flex-shrink: 0;
}

.info-row .value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.info-row .value.amount {
  font-size: 20px;
  color: #e94560;
  font-weight: 700;
}

.success-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.success-actions .el-button {
  min-width: 160px;
}

.payment-section {
  max-width: 600px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 20px;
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

.amount-card {
  margin-bottom: 20px;
  border-radius: 12px;
}

.amount-content {
  text-align: center;
  padding: 20px 0;
}

.amount-label {
  font-size: 14px;
  color: #909399;
  display: block;
  margin-bottom: 12px;
}

.amount-value {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
}

.amount-value .currency {
  font-size: 20px;
  color: #e94560;
  font-weight: 600;
}

.amount-value .price {
  font-size: 48px;
  font-weight: 700;
  color: #e94560;
}

.method-card,
.order-summary {
  margin-bottom: 20px;
  border-radius: 12px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.method-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.method-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.method-item:hover {
  border-color: #409eff;
}

.method-item.is-selected {
  border-color: #409eff;
  background: #ecf5ff;
}

.method-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.method-icon.wechat {
  background: rgba(7, 193, 96, 0.1);
}

.method-icon.alipay {
  background: rgba(22, 119, 255, 0.1);
}

.method-icon.balance {
  background: rgba(103, 194, 58, 0.1);
}

.icon-svg {
  width: 32px;
  height: 32px;
}

.method-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.method-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.method-desc {
  font-size: 12px;
  color: #909399;
}

.method-check {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

.summary-content {
  padding: 8px 0;
}

.summary-row {
  display: flex;
  padding: 8px 0;
}

.summary-row .label {
  width: 100px;
  font-size: 14px;
  color: #909399;
  flex-shrink: 0;
}

.summary-row .value {
  font-size: 14px;
  color: #303133;
}

.summary-row.total-row .value {
  font-size: 18px;
  font-weight: 700;
  color: #e94560;
}

.payment-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08);
  padding: 16px 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-left {
  display: flex;
  align-items: center;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.footer-amount {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.footer-amount .label {
  font-size: 14px;
  color: #606266;
}

.footer-amount .currency {
  font-size: 14px;
  color: #e94560;
  font-weight: 600;
}

.footer-amount .price {
  font-size: 28px;
  font-weight: 700;
  color: #e94560;
}

.payment-footer .el-button {
  min-width: 160px;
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
    padding: 16px 16px 120px;
  }

  .success-section {
    padding: 40px 20px;
  }

  .success-title {
    font-size: 24px;
  }

  .success-actions {
    flex-direction: column;
  }

  .success-actions .el-button {
    width: 100%;
  }

  .payment-section {
    max-width: 100%;
  }

  .amount-value .price {
    font-size: 36px;
  }

  .payment-footer {
    padding: 16px;
    flex-direction: column;
    gap: 12px;
  }

  .footer-left {
    width: 100%;
    justify-content: flex-start;
  }

  .footer-right {
    width: 100%;
    justify-content: space-between;
  }

  .footer-amount {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .footer-amount .price {
    font-size: 24px;
  }

  .payment-footer .el-button {
    width: auto;
    min-width: 120px;
  }
}
</style>
