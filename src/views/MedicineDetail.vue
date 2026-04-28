<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ShoppingCart,
  Plus,
  Minus,
  ArrowLeft,
  HomeFilled,
  Document,
  User,
  Bell
} from '@element-plus/icons-vue'
import {
  getProductById,
  getProducts
} from '../utils/productData'
import {
  addToCart,
  getCartCount
} from '../utils/cart'
import { getUserInfo } from '../utils/auth'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const product = ref(null)
const quantity = ref(1)
const cartCount = ref(0)
const activeTab = ref('detail')

const relatedProducts = ref([])

const loadProduct = () => {
  const productId = parseInt(route.params.id)
  if (!productId) {
    router.push('/pharmacy')
    return
  }

  loading.value = true
  setTimeout(() => {
    product.value = getProductById(productId)
    if (!product.value) {
      ElMessage.error('产品不存在')
      router.push('/pharmacy')
      return
    }

    const allProducts = getProducts({ status: 'on' })
    relatedProducts.value = allProducts
      .filter(p => p.id !== productId && p.category === product.value.category)
      .slice(0, 4)

    loading.value = false
  }, 300)
}

const updateCartInfo = () => {
  cartCount.value = getCartCount()
}

const handleGoBack = () => {
  router.back()
}

const handleGoCart = () => {
  router.push('/shopping-cart')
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

const handleGoHealthRecords = () => {
  router.push('/health-records')
}

const handleAddToCart = () => {
  if (!product.value) return
  if (product.value.stock <= 0) {
    ElMessage.warning('该商品已售罄')
    return
  }
  addToCart(product.value, quantity.value)
  updateCartInfo()
  ElMessage.success('已加入购物车')
}

const handleBuyNow = () => {
  if (!product.value) return
  if (product.value.stock <= 0) {
    ElMessage.warning('该商品已售罄')
    return
  }
  addToCart(product.value, quantity.value)
  router.push('/order-confirm')
}

const handleViewProduct = (p) => {
  router.push(`/medicine/${p.id}`)
  loadProduct()
  quantity.value = 1
}

watch(() => route.params.id, () => {
  loadProduct()
  quantity.value = 1
})

onMounted(() => {
  loadProduct()
  updateCartInfo()
})
</script>

<template>
  <div class="medicine-detail-container">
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
        <el-button type="primary" link @click="handleGoHealthRecords">
          <el-icon><User /></el-icon>
          健康档案
        </el-button>
        <el-button type="primary" link @click="handleGoMessages">
          <el-icon><Bell /></el-icon>
          消息
        </el-button>
        <el-badge :value="cartCount" :max="99" class="cart-badge">
          <el-button type="primary" link @click="handleGoCart">
            <el-icon><ShoppingCart /></el-icon>
            购物车
          </el-button>
        </el-badge>
      </div>
    </div>

    <div class="main-content">
      <div class="breadcrumb">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item @click="handleGoHome" style="cursor: pointer">首页</el-breadcrumb-item>
          <el-breadcrumb-item @click="router.push('/pharmacy')" style="cursor: pointer">在线药房</el-breadcrumb-item>
          <el-breadcrumb-item>{{ product?.name || '药品详情' }}</el-breadcrumb-item>
        </el-breadcrumb>
      </div>

      <div v-if="loading" class="loading-wrapper">
        <el-empty description="加载中..." />
      </div>

      <div v-else-if="!product" class="empty-wrapper">
        <el-empty description="商品不存在" />
      </div>

      <div v-else class="product-detail">
        <div class="product-header">
          <div class="product-gallery">
            <div class="main-image">
              <img
                v-if="product.image"
                :src="product.image"
                :alt="product.name"
              />
              <div v-else class="placeholder-image">
                <el-icon :size="80" color="#c0c4cc">
                  <Document />
                </el-icon>
              </div>
              <div v-if="product.stock <= 0" class="out-of-stock-label">
                已售罄
              </div>
            </div>
          </div>

          <div class="product-info">
            <h1 class="product-name">{{ product.name }}</h1>
            <p class="product-category">
              <el-tag size="small" type="primary">{{ product.category }}</el-tag>
            </p>

            <div class="price-section">
              <div class="current-price">
                <span class="currency">¥</span>
                <span class="price">{{ product.price.toFixed(2) }}</span>
              </div>
              <div v-if="product.originalPrice > product.price" class="original-price">
                原价 ¥{{ product.originalPrice.toFixed(2) }}
              </div>
            </div>

            <div class="product-specs">
              <div class="spec-item">
                <span class="spec-label">规格：</span>
                <span class="spec-value">{{ product.specification }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">生产厂家：</span>
                <span class="spec-value">{{ product.manufacturer }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">库存：</span>
                <span class="spec-value" :class="{ 'out-of-stock': product.stock <= 0 }">
                  {{ product.stock > 0 ? `${product.stock}件` : '已售罄' }}
                </span>
              </div>
              <div class="spec-item">
                <span class="spec-label">销量：</span>
                <span class="spec-value">{{ product.sales }}件</span>
              </div>
            </div>

            <div class="quantity-section">
              <span class="quantity-label">购买数量：</span>
              <el-input-number
                v-model="quantity"
                :min="1"
                :max="product.stock || 100"
                :disabled="product.stock <= 0"
              />
            </div>

            <div class="action-section">
              <el-button
                type="primary"
                size="large"
                :disabled="product.stock <= 0"
                @click="handleAddToCart"
              >
                <el-icon><ShoppingCart /></el-icon>
                加入购物车
              </el-button>
              <el-button
                type="danger"
                size="large"
                :disabled="product.stock <= 0"
                @click="handleBuyNow"
              >
                立即购买
              </el-button>
            </div>
          </div>
        </div>

        <div class="product-tabs">
          <el-tabs v-model="activeTab">
            <el-tab-pane label="商品详情" name="detail">
              <div class="tab-content">
                <div class="section">
                  <h3 class="section-title">药品说明</h3>
                  <p class="section-content">{{ product.description }}</p>
                </div>

                <div class="section">
                  <h3 class="section-title">用法用量</h3>
                  <p class="section-content">{{ product.dosage }}</p>
                </div>

                <div class="section">
                  <h3 class="section-title">注意事项</h3>
                  <p class="section-content">{{ product.precautions }}</p>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>

        <div v-if="relatedProducts.length > 0" class="related-section">
          <h3 class="section-title">相关推荐</h3>
          <div class="related-products">
            <div
              v-for="p in relatedProducts"
              :key="p.id"
              class="related-product-card"
              @click="handleViewProduct(p)"
            >
              <div class="related-image">
                <img :src="p.image" :alt="p.name" />
              </div>
              <div class="related-info">
                <h4 class="related-name">{{ p.name }}</h4>
                <p class="related-spec">{{ p.specification }}</p>
                <div class="related-price">¥{{ p.price.toFixed(2) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.medicine-detail-container {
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

.cart-badge {
  position: relative;
}

.main-content {
  flex: 1;
  padding: 20px 40px 40px;
}

.breadcrumb {
  margin-bottom: 20px;
}

.loading-wrapper,
.empty-wrapper {
  padding: 60px 0;
  text-align: center;
}

.product-detail {
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
}

.product-header {
  display: flex;
  gap: 40px;
  padding-bottom: 24px;
  border-bottom: 1px solid #ebeef5;
}

.product-gallery {
  flex-shrink: 0;
}

.main-image {
  width: 400px;
  height: 400px;
  background: #f5f7fa;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.placeholder-image {
  display: flex;
  align-items: center;
  justify-content: center;
}

.out-of-stock-label {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 24px;
  font-weight: 600;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 12px 0;
}

.product-category {
  margin: 0 0 20px 0;
}

.price-section {
  background: #fff5f5;
  padding: 16px 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.current-price {
  display: flex;
  align-items: baseline;
}

.currency {
  font-size: 18px;
  color: #e94560;
  font-weight: 600;
}

.price {
  font-size: 36px;
  color: #e94560;
  font-weight: 700;
}

.original-price {
  font-size: 14px;
  color: #909399;
  text-decoration: line-through;
  margin-top: 4px;
}

.product-specs {
  margin-bottom: 20px;
}

.spec-item {
  display: flex;
  margin-bottom: 12px;
}

.spec-label {
  width: 80px;
  color: #909399;
  flex-shrink: 0;
}

.spec-value {
  color: #303133;
}

.spec-value.out-of-stock {
  color: #f56c6c;
  font-weight: 600;
}

.quantity-section {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
}

.quantity-label {
  width: 80px;
  color: #909399;
}

.action-section {
  display: flex;
  gap: 16px;
}

.action-section .el-button {
  min-width: 160px;
}

.product-tabs {
  margin-top: 24px;
}

.tab-content {
  padding: 20px 0;
}

.section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 12px 0;
}

.section-content {
  color: #606266;
  line-height: 1.8;
  margin: 0;
}

.related-section {
  margin-top: 40px;
}

.related-products {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-top: 16px;
}

.related-product-card {
  background: #f5f7fa;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.related-product-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-4px);
}

.related-image {
  width: 100%;
  height: 160px;
  overflow: hidden;
}

.related-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.related-info {
  padding: 12px;
}

.related-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 4px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.related-spec {
  font-size: 12px;
  color: #909399;
  margin: 0 0 8px 0;
}

.related-price {
  font-size: 16px;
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

  .product-detail {
    padding: 16px;
  }

  .product-header {
    flex-direction: column;
    gap: 20px;
  }

  .main-image {
    width: 100%;
    height: 300px;
  }

  .product-name {
    font-size: 20px;
  }

  .price {
    font-size: 28px;
  }

  .action-section {
    flex-direction: column;
  }

  .action-section .el-button {
    width: 100%;
  }

  .related-products {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .related-image {
    height: 120px;
  }
}
</style>
