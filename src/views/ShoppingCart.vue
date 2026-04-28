<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Delete,
  Plus,
  Minus,
  ArrowLeft,
  HomeFilled,
  Document,
  User,
  Bell,
  ShoppingCart
} from '@element-plus/icons-vue'
import {
  getCart,
  saveCart,
  clearCart,
  removeFromCart,
  updateCartQuantity,
  getCartCount,
  getCartTotal
} from '../utils/cart'
import { getUserInfo } from '../utils/auth'

const router = useRouter()

const cartItems = ref([])
const selectedItems = ref([])
const loading = ref(false)
const cartCount = ref(0)

const loadCart = () => {
  cartItems.value = getCart()
  cartCount.value = getCartCount()
  
  selectedItems.value = cartItems.value.map(item => item.productId)
}

const totalCount = computed(() => {
  return cartItems.value
    .filter(item => selectedItems.value.includes(item.productId))
    .reduce((total, item) => total + item.quantity, 0)
})

const totalAmount = computed(() => {
  return cartItems.value
    .filter(item => selectedItems.value.includes(item.productId))
    .reduce((total, item) => total + (item.price * item.quantity), 0)
})

const isAllSelected = computed(() => {
  return cartItems.value.length > 0 &&
    cartItems.value.every(item => selectedItems.value.includes(item.productId))
})

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedItems.value = []
  } else {
    selectedItems.value = cartItems.value.map(item => item.productId)
  }
}

const toggleItemSelection = (productId) => {
  const index = selectedItems.value.indexOf(productId)
  if (index !== -1) {
    selectedItems.value.splice(index, 1)
  } else {
    selectedItems.value.push(productId)
  }
}

const updateQuantity = (item, delta) => {
  const newQuantity = item.quantity + delta
  if (newQuantity <= 0) {
    handleDelete(item.productId)
    return
  }
  updateCartQuantity(item.productId, newQuantity)
  loadCart()
}

const handleDelete = (productId) => {
  ElMessageBox.confirm(
    '确定要删除该商品吗？',
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    removeFromCart(productId)
    loadCart()
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleClearCart = () => {
  if (cartItems.value.length === 0) {
    ElMessage.warning('购物车为空')
    return
  }
  ElMessageBox.confirm(
    '确定要清空购物车吗？',
    '清空确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    clearCart()
    loadCart()
    ElMessage.success('购物车已清空')
  }).catch(() => {})
}

const handleGoCheckout = () => {
  if (selectedItems.value.length === 0) {
    ElMessage.warning('请选择要购买的商品')
    return
  }
  router.push('/order-confirm')
}

const handleViewProduct = (productId) => {
  router.push(`/medicine/${productId}`)
}

const handleGoHome = () => {
  router.push('/dashboard')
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

onMounted(() => {
  loadCart()
})
</script>

<template>
  <div class="shopping-cart-container">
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
        <el-button type="primary" link @click="handleGoOrders">
          <el-icon><Document /></el-icon>
          订单
        </el-button>
        <el-button type="primary" link @click="handleGoHealthRecords">
          <el-icon><User /></el-icon>
          健康档案
        </el-button>
        <el-button type="primary" link @click="handleGoMessages">
          <el-icon><Bell /></el-icon>
          消息
        </el-button>
      </div>
    </div>

    <div class="main-content">
      <div class="page-header">
        <h1 class="page-title">购物车</h1>
        <p class="page-desc">共 {{ cartCount }} 件商品</p>
      </div>

      <div v-if="cartItems.length === 0" class="empty-cart">
        <el-empty description="购物车是空的">
          <template #image>
            <el-icon :size="80" color="#c0c4cc">
              <ShoppingCart />
            </el-icon>
          </template>
          <el-button type="primary" @click="handleGoPharmacy">去逛逛</el-button>
        </el-empty>
      </div>

      <div v-else class="cart-content">
        <div class="cart-table-wrapper">
          <el-table :data="cartItems" style="width: 100%">
            <el-table-column width="50">
              <template #default="scope">
                <el-checkbox
                  :model-value="selectedItems.includes(scope.row.productId)"
                  @change="toggleItemSelection(scope.row.productId)"
                />
              </template>
            </el-table-column>
            <el-table-column label="商品信息" min-width="300">
              <template #default="scope">
                <div class="product-info-row">
                  <div
                    class="product-image"
                    @click="handleViewProduct(scope.row.productId)"
                  >
                    <img
                      v-if="scope.row.image"
                      :src="scope.row.image"
                      :alt="scope.row.productName"
                    />
                  </div>
                  <div class="product-details">
                    <h4
                      class="product-name"
                      @click="handleViewProduct(scope.row.productId)"
                    >
                      {{ scope.row.productName }}
                    </h4>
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
            <el-table-column label="数量" width="160" align="center">
              <template #default="scope">
                <el-input-number
                  v-model="scope.row.quantity"
                  :min="1"
                  :max="100"
                  :controls="false"
                  size="small"
                  @change="loadCart"
                >
                  <template #decrease>
                    <el-icon><Minus /></el-icon>
                  </template>
                  <template #increase>
                    <el-icon><Plus /></el-icon>
                  </template>
                </el-input-number>
              </template>
            </el-table-column>
            <el-table-column label="小计" width="120" align="center">
              <template #default="scope">
                <span class="subtotal">
                  ¥{{ (scope.row.price * scope.row.quantity).toFixed(2) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" align="center">
              <template #default="scope">
                <el-button
                  type="danger"
                  link
                  @click="handleDelete(scope.row.productId)"
                >
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="cart-footer">
          <div class="footer-left">
            <el-checkbox
              :model-value="isAllSelected"
              @change="toggleSelectAll"
            >
              全选
            </el-checkbox>
            <el-button type="text" @click="handleClearCart">
              清空购物车
            </el-button>
          </div>
          <div class="footer-right">
            <div class="summary-row">
              <span class="label">已选商品：</span>
              <span class="value">{{ totalCount }} 件</span>
            </div>
            <div class="summary-row total-row">
              <span class="label">合计：</span>
              <span class="value">
                <span class="currency">¥</span>
                <span class="total-price">{{ totalAmount.toFixed(2) }}</span>
              </span>
            </div>
            <el-button
              type="primary"
              size="large"
              :disabled="selectedItems.length === 0"
              @click="handleGoCheckout"
            >
              去结算
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shopping-cart-container {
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
  margin: 0 0 8px 0;
}

.page-desc {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.empty-cart {
  background: #ffffff;
  border-radius: 12px;
  padding: 80px 0;
  text-align: center;
}

.cart-content {
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
}

.cart-table-wrapper {
  padding: 20px;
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
  cursor: pointer;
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
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-name:hover {
  color: #409eff;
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

.subtotal {
  font-size: 16px;
  font-weight: 600;
  color: #e94560;
}

.cart-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f5f7fa;
  border-top: 1px solid #ebeef5;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 24px;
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

  .cart-footer {
    flex-direction: column;
    gap: 16px;
    padding: 16px;
  }

  .footer-left,
  .footer-right {
    width: 100%;
    justify-content: space-between;
  }

  .footer-right {
    flex-direction: column;
    align-items: flex-end;
    gap: 12px;
  }

  .summary-row {
    width: 100%;
    justify-content: space-between;
  }

  .total-row {
    width: 100%;
  }
}
</style>
