<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  HomeFilled,
  Document,
  User,
  Bell
} from '@element-plus/icons-vue'
import {
  getProducts,
  productCategories
} from '../utils/productData'
import {
  addToCart,
  getCartCount,
  getCartTotal
} from '../utils/cart'
import { getUserInfo } from '../utils/auth'

const router = useRouter()

const loading = ref(false)
const activeCategory = ref('')
const keyword = ref('')
const cartCount = ref(0)

const searchForm = reactive({
  keyword: '',
  category: ''
})

const products = ref([])

const filteredProducts = computed(() => {
  let result = [...products.value]
  
  if (activeCategory.value) {
    result = result.filter(p => p.category === activeCategory.value)
  }
  
  if (searchForm.keyword) {
    const kw = searchForm.keyword.toLowerCase()
    result = result.filter(p =>
      p.name.toLowerCase().includes(kw) ||
      p.description.toLowerCase().includes(kw)
    )
  }
  
  return result
})

const loadProducts = () => {
  loading.value = true
  setTimeout(() => {
    products.value = getProducts({ status: 'on' })
    loading.value = false
  }, 300)
}

const updateCartInfo = () => {
  cartCount.value = getCartCount()
}

const handleSearch = () => {
  loadProducts()
}

const handleCategoryClick = (category) => {
  activeCategory.value = category.value
  searchForm.category = category.value
}

const handleViewDetail = (product) => {
  router.push(`/medicine/${product.id}`)
}

const handleAddToCart = (product, event) => {
  event.stopPropagation()
  if (product.stock <= 0) {
    ElMessage.warning('该商品已售罄')
    return
  }
  addToCart(product, 1)
  updateCartInfo()
  ElMessage.success('已加入购物车')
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

onMounted(() => {
  loadProducts()
  updateCartInfo()
})
</script>

<template>
  <div class="pharmacy-container">
    <div class="header">
      <div class="header-left" @click="handleGoHome" style="cursor: pointer">
        <el-icon :size="32" color="#409eff">
          <HomeFilled />
        </el-icon>
        <span class="system-title">智慧医院管理系统</span>
      </div>
      <div class="header-center">
        <div class="search-wrapper">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索药品名称"
            :prefix-icon="Search"
            clearable
            style="width: 400px"
            @keyup.enter="handleSearch"
          >
            <template #append>
              <el-button type="primary" @click="handleSearch">
                <el-icon><Search /></el-icon>
                搜索
              </el-button>
            </template>
          </el-input>
        </div>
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
      <div class="page-banner">
        <div class="banner-content">
          <h1 class="banner-title">智慧大药房</h1>
          <p class="banner-desc">正品保障 · 专业药师 · 快速配送 · 在线咨询</p>
          <div class="banner-features">
            <span class="feature-tag">处方药审核</span>
            <span class="feature-tag">医保支付</span>
            <span class="feature-tag">药师咨询</span>
            <span class="feature-tag">满99包邮</span>
          </div>
        </div>
      </div>

      <div class="category-section">
        <div class="category-title">药品分类</div>
        <div class="category-list">
          <div
            class="category-item"
            :class="{ 'is-active': !activeCategory.value }"
            @click="activeCategory.value = ''; searchForm.category = ''"
          >
            全部
          </div>
          <div
            v-for="category in productCategories.filter(c => c.value)"
            :key="category.id"
            class="category-item"
            :class="{ 'is-active': activeCategory.value === category.value }"
            @click="handleCategoryClick(category)"
          >
            {{ category.name }}
          </div>
        </div>
      </div>

      <div class="products-section">
        <div class="section-header">
          <span class="section-title">
            {{ activeCategory.value ? activeCategory.value : '全部药品' }}
            <span class="product-count">（共{{ filteredProducts.length }}件）</span>
          </span>
        </div>

        <div v-if="loading" class="loading-wrapper">
          <el-empty description="加载中..." />
        </div>

        <div v-else-if="filteredProducts.length === 0" class="empty-wrapper">
          <el-empty description="暂无相关商品" />
        </div>

        <div v-else class="products-grid">
          <div
            v-for="product in filteredProducts"
            :key="product.id"
            class="product-card"
            @click="handleViewDetail(product)"
          >
            <div class="product-image">
              <img
                v-if="product.image"
                :src="product.image"
                :alt="product.name"
              />
              <div v-else class="placeholder-image">
                <el-icon :size="40" color="#c0c4cc">
                  <Document />
                </el-icon>
              </div>
              <div v-if="product.stock <= 0" class="out-of-stock-label">
                已售罄
              </div>
              <div v-else-if="product.originalPrice > product.price" class="discount-label">
                {{ Math.round((1 - product.price / product.originalPrice) * 100) }}%OFF
              </div>
            </div>
            <div class="product-info">
              <h3 class="product-name">{{ product.name }}</h3>
              <p class="product-spec">{{ product.specification }}</p>
              <p class="product-desc">{{ product.description }}</p>
              <div class="product-footer">
                <div class="price-wrapper">
                  <span class="current-price">¥{{ product.price.toFixed(2) }}</span>
                  <span v-if="product.originalPrice > product.price" class="original-price">
                    ¥{{ product.originalPrice.toFixed(2) }}
                  </span>
                </div>
                <el-button
                  type="primary"
                  size="small"
                  :disabled="product.stock <= 0"
                  @click="handleAddToCart(product, $event)"
                >
                  <el-icon><Plus /></el-icon>
                  加入购物车
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pharmacy-container {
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

.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
  padding: 0 40px;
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
  padding: 0 40px 40px;
}

.page-banner {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 40px;
  margin: 20px 0;
  color: #ffffff;
}

.banner-title {
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 12px 0;
}

.banner-desc {
  font-size: 16px;
  opacity: 0.9;
  margin: 0 0 16px 0;
}

.banner-features {
  display: flex;
  gap: 12px;
}

.feature-tag {
  background: rgba(255, 255, 255, 0.2);
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
}

.category-section {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.category-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
}

.category-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.category-item {
  padding: 8px 20px;
  background: #f5f7fa;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  color: #606266;
}

.category-item:hover {
  background: #ecf5ff;
  color: #409eff;
}

.category-item.is-active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.products-section {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
}

.section-header {
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.product-count {
  font-size: 14px;
  color: #909399;
  font-weight: normal;
}

.loading-wrapper,
.empty-wrapper {
  padding: 60px 0;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}

.product-card {
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #ebeef5;
  cursor: pointer;
  transition: all 0.3s ease;
}

.product-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  transform: translateY(-4px);
}

.product-image {
  width: 100%;
  height: 180px;
  position: relative;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.product-image img {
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
  font-size: 18px;
  font-weight: 600;
}

.discount-label {
  position: absolute;
  top: 10px;
  left: 10px;
  background: #e94560;
  color: #ffffff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.product-info {
  padding: 16px;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 6px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-spec {
  font-size: 12px;
  color: #909399;
  margin: 0 0 8px 0;
}

.product-desc {
  font-size: 13px;
  color: #606266;
  margin: 0 0 12px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-wrapper {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.current-price {
  font-size: 20px;
  font-weight: 700;
  color: #e94560;
}

.original-price {
  font-size: 14px;
  color: #909399;
  text-decoration: line-through;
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

  .header-center {
    width: 100%;
    padding: 0;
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
    padding: 0 16px 20px;
  }

  .page-banner {
    padding: 24px 20px;
    margin: 16px 0;
  }

  .banner-title {
    font-size: 24px;
  }

  .banner-features {
    flex-wrap: wrap;
  }

  .products-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .product-image {
    height: 140px;
  }

  .product-name {
    font-size: 14px;
  }

  .current-price {
    font-size: 18px;
  }
}
</style>
