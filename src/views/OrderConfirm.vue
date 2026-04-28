<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Location,
  Phone,
  User,
  Plus,
  Minus,
  HomeFilled,
  Document,
  Bell
} from '@element-plus/icons-vue'
import {
  getCart,
  getCartTotal,
  getCartCount,
  clearCart
} from '../utils/cart'
import {
  createOrder,
  generateOrderNo
} from '../utils/orderData'
import { getUserInfo } from '../utils/auth'

const router = useRouter()

const loading = ref(false)
const cartItems = ref([])
const selectedItems = ref([])

const addressForm = reactive({
  name: '',
  phone: '',
  province: '北京市',
  city: '北京市',
  district: '朝阳区',
  detail: ''
})

const deliveryMethod = ref('express')

const deliveryMethods = [
  { value: 'express', label: '快递配送', fee: 10, freeThreshold: 99, icon: ShoppingCart },
  { value: 'pickup', label: '到店自取', fee: 0, icon: Location }
]

const totalAmount = computed(() => {
  return getCartTotal()
})

const deliveryFee = computed(() => {
  const method = deliveryMethods.find(m => m.value === deliveryMethod.value)
  if (!method) return 0
  if (method.fee === 0) return 0
  if (totalAmount.value >= method.freeThreshold) return 0
  return method.fee
})

const finalAmount = computed(() => {
  return totalAmount.value + deliveryFee.value
})

const loadCart = () => {
  cartItems.value = getCart()
  if (cartItems.value.length === 0) {
    ElMessage.warning('购物车为空')
    router.push('/shopping-cart')
    return
  }
  selectedItems.value = cartItems.value.map(item => item.productId)
  
  const userInfo = getUserInfo()
  if (userInfo) {
    addressForm.name = userInfo.realName || userInfo.username || ''
    addressForm.phone = userInfo.phone || ''
  }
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

const handleSubmitOrder = () => {
  if (!addressForm.name) {
    ElMessage.warning('请输入收货人姓名')
    return
  }
  if (!addressForm.phone) {
    ElMessage.warning('请输入联系电话')
    return
  }
  if (!/^1[3-9]\d{9}$/.test(addressForm.phone)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }
  if (!addressForm.detail) {
    ElMessage.warning('请输入详细地址')
    return
  }

  ElMessageBox.confirm(
    '确认提交订单吗？',
    '提交确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    loading.value = true
    
    setTimeout(() => {
      const userInfo = getUserInfo()
      const orderData = {
        type: 'medicine',
        userId: userInfo?.id || 1,
        totalAmount: totalAmount.value,
        discountAmount: 0,
        actualAmount: finalAmount.value,
        receiverName: addressForm.name,
        receiverPhone: addressForm.phone,
        receiverAddress: `${addressForm.province}${addressForm.city}${addressForm.district}${addressForm.detail}`,
        items: cartItems.value.map(item => ({
          productId: item.productId,
          productName: item.productName,
          specification: item.specification,
          price: item.price,
          quantity: item.quantity,
          subtotal: item.price * item.quantity,
          image: item.image
        }))
      }

      const newOrder = createOrder(orderData)
      
      clearCart()
      
      loading.value = false
      ElMessage.success('订单创建成功')
      router.push({
        path: '/payment',
        query: {
          orderId: newOrder.id,
          orderNo: newOrder.orderNo,
          amount: finalAmount.value,
          type: 'medicine'
        }
      })
    }, 1000)
  }).catch(() => {})
}

onMounted(() => {
  loadCart()
})
</script>

<template>
  <div class="order-confirm-container">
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
      <div class="page-header">
        <h1 class="page-title">确认订单</h1>
      </div>

      <el-card class="section-card">
        <template #header>
          <div class="card-header">
            <el-icon><Location /></el-icon>
            <span>收货地址</span>
          </div>
        </template>
        <el-form :model="addressForm" label-width="100px">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="收货人">
                <el-input
                  v-model="addressForm.name"
                  placeholder="请输入收货人姓名"
                >
                  <template #prefix>
                    <el-icon><User /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="联系电话">
                <el-input
                  v-model="addressForm.phone"
                  placeholder="请输入手机号"
                  maxlength="11"
                >
                  <template #prefix>
                    <el-icon><Phone /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="省份">
                <el-select v-model="addressForm.province" placeholder="请选择省份" style="width: 100%">
                  <el-option label="北京市" value="北京市" />
                  <el-option label="上海市" value="上海市" />
                  <el-option label="广东省" value="广东省" />
                  <el-option label="江苏省" value="江苏省" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="城市">
                <el-select v-model="addressForm.city" placeholder="请选择城市" style="width: 100%">
                  <el-option label="北京市" value="北京市" />
                  <el-option label="上海市" value="上海市" />
                  <el-option label="广州市" value="广州市" />
                  <el-option label="深圳市" value="深圳市" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="区/县">
                <el-select v-model="addressForm.district" placeholder="请选择区/县" style="width: 100%">
                  <el-option label="朝阳区" value="朝阳区" />
                  <el-option label="海淀区" value="海淀区" />
                  <el-option label="东城区" value="东城区" />
                  <el-option label="西城区" value="西城区" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="详细地址">
            <el-input
              v-model="addressForm.detail"
              type="textarea"
              :rows="2"
              placeholder="请输入详细地址，如街道、门牌号等"
            />
          </el-form-item>
        </el-form>
      </el-card>

      <el-card class="section-card">
        <template #header>
          <div class="card-header">
            <el-icon><ShoppingCart /></el-icon>
            <span>配送方式</span>
          </div>
        </template>
        <el-radio-group v-model="deliveryMethod">
          <div
            v-for="method in deliveryMethods"
            :key="method.value"
            class="delivery-option"
          >
            <el-radio :value="method.value">
              <div class="delivery-info">
                <el-icon :size="20">
                  <component :is="method.icon" />
                </el-icon>
                <span class="delivery-name">{{ method.label }}</span>
                <span
                  v-if="method.fee > 0 && totalAmount < method.freeThreshold"
                  class="delivery-fee"
                >
                  ¥{{ method.fee }}
                </span>
                <span
                  v-else-if="method.fee > 0 && totalAmount >= method.freeThreshold"
                  class="delivery-free"
                >
                  满{{ method.freeThreshold }}包邮
                </span>
                <span v-else class="delivery-free">免费</span>
              </div>
            </el-radio>
          </div>
        </el-radio-group>
      </el-card>

      <el-card class="section-card">
        <template #header>
          <div class="card-header">
            <span>商品清单</span>
            <span class="item-count">共 {{ cartItems.length }} 件商品</span>
          </div>
        </template>
        <el-table :data="cartItems" style="width: 100%">
          <el-table-column label="商品信息" min-width="300">
            <template #default="scope">
              <div class="product-info-row">
                <div class="product-image">
                  <img
                    v-if="scope.row.image"
                    :src="scope.row.image"
                    :alt="scope.row.productName"
                  />
                </div>
                <div class="product-details">
                  <h4 class="product-name">{{ scope.row.productName }}</h4>
                  <p class="product-spec">{{ scope.row.specification }}</p>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="单价" width="120" align="center">
            <template #default="scope">
              <span class="price">¥{{ scope.row.price.toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="数量" width="100" align="center">
            <template #default="scope">
              <span class="quantity">{{ scope.row.quantity }}</span>
            </template>
          </el-table-column>
          <el-table-column label="小计" width="120" align="center">
            <template #default="scope">
              <span class="subtotal">
                ¥{{ (scope.row.price * scope.row.quantity).toFixed(2) }}
              </span>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <div class="summary-section">
        <div class="summary-content">
          <div class="summary-row">
            <span class="label">商品金额：</span>
            <span class="value">¥{{ totalAmount.toFixed(2) }}</span>
          </div>
          <div class="summary-row">
            <span class="label">运费：</span>
            <span class="value" :class="{ 'free': deliveryFee === 0 }">
              {{ deliveryFee > 0 ? `¥${deliveryFee.toFixed(2)}` : '免运费' }}
            </span>
          </div>
          <div class="summary-row total-row">
            <span class="label">应付金额：</span>
            <span class="value">
              <span class="currency">¥</span>
              <span class="total-price">{{ finalAmount.toFixed(2) }}</span>
            </span>
          </div>
        </div>
        <div class="summary-actions">
          <el-button size="large" @click="handleGoBack">取消</el-button>
          <el-button
            type="primary"
            size="large"
            :loading="loading"
            @click="handleSubmitOrder"
          >
            提交订单
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.order-confirm-container {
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

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin: 0;
}

.section-card {
  margin-bottom: 20px;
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

.item-count {
  font-size: 14px;
  color: #909399;
  font-weight: normal;
  margin-left: auto;
}

.delivery-option {
  padding: 16px 20px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  margin-bottom: 12px;
  transition: all 0.3s ease;
}

.delivery-option:hover {
  border-color: #409eff;
}

.delivery-option :deep(.el-radio__label) {
  padding-left: 12px;
  width: 100%;
}

.delivery-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.delivery-name {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}

.delivery-fee {
  color: #e94560;
  font-size: 14px;
}

.delivery-free {
  color: #67c23a;
  font-size: 14px;
}

.product-info-row {
  display: flex;
  gap: 16px;
  align-items: center;
}

.product-image {
  width: 80px;
  height: 80px;
  background: #f5f7fa;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-details {
  flex: 1;
  min-width: 0;
}

.product-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 4px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-spec {
  font-size: 12px;
  color: #909399;
  margin: 0;
}

.price {
  font-size: 14px;
  color: #303133;
}

.quantity {
  font-size: 14px;
  color: #303133;
}

.subtotal {
  font-size: 16px;
  font-weight: 600;
  color: #e94560;
}

.summary-section {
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

.summary-content {
  display: flex;
  align-items: center;
  gap: 32px;
}

.summary-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.summary-row .label {
  font-size: 14px;
  color: #606266;
}

.summary-row .value {
  font-size: 14px;
  color: #303133;
}

.summary-row .value.free {
  color: #67c23a;
}

.total-row {
  align-items: center;
}

.total-row .label {
  font-size: 16px;
}

.total-row .value {
  display: flex;
  align-items: baseline;
}

.total-row .currency {
  font-size: 14px;
  color: #e94560;
  font-weight: 600;
}

.total-row .total-price {
  font-size: 24px;
  font-weight: 700;
  color: #e94560;
}

.summary-actions {
  display: flex;
  gap: 16px;
}

.summary-actions .el-button {
  min-width: 120px;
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

  .summary-section {
    padding: 16px;
    flex-direction: column;
    gap: 16px;
  }

  .summary-content {
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .total-row {
    width: 100%;
    justify-content: space-between;
  }

  .summary-actions {
    width: 100%;
  }

  .summary-actions .el-button {
    flex: 1;
  }
}
</style>
