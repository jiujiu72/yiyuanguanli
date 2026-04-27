<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, Edit, Delete, Picture } from '@element-plus/icons-vue'
import ImagePreview from '../../../components/ImagePreview.vue'

const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)

const previewVisible = ref(false)
const previewImageUrl = ref('')
const previewInitialIndex = ref(0)
const previewCategory = ref('')

const previewImageList = computed(() => {
  if (!previewCategory.value) {
    return tableData.value.map(item => item.image)
  }
  return tableData.value
    .filter(item => item.category === previewCategory.value)
    .map(item => item.image)
})

const handleImagePreview = (index) => {
  const product = tableData.value[index]
  if (!product) return
  
  previewCategory.value = product.category
  
  const sameCategoryProducts = tableData.value.filter(item => item.category === product.category)
  const categoryIndex = sameCategoryProducts.findIndex(item => item.id === product.id)
  
  previewInitialIndex.value = categoryIndex
  previewImageUrl.value = product.image || ''
  previewVisible.value = true
}

const handleClosePreview = () => {
  previewVisible.value = false
  previewImageUrl.value = ''
  previewInitialIndex.value = 0
  previewCategory.value = ''
}

const searchForm = reactive({
  keyword: '',
  category: '',
  status: ''
})

const tableData = ref([
  {
    id: 1,
    name: '感冒灵颗粒',
    category: '感冒药',
    price: 25.5,
    stock: 100,
    sales: 256,
    status: 'on',
    description: '用于感冒引起的头痛、发热、鼻塞、流涕、咽痛等症状。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=medicine%20box%20cold%20remedy&image_size=square'
  },
  {
    id: 2,
    name: '阿莫西林胶囊',
    category: '抗生素',
    price: 45.0,
    stock: 80,
    sales: 189,
    status: 'on',
    description: '用于敏感菌所致的感染，如呼吸道感染、泌尿道感染等。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=antibiotic%20capsule%20box&image_size=square'
  },
  {
    id: 3,
    name: '布洛芬缓释胶囊',
    category: '止痛药',
    price: 38.0,
    stock: 0,
    sales: 156,
    status: 'off',
    description: '用于缓解轻至中度疼痛，如头痛、关节痛、牙痛等。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=pain%20relief%20capsule%20box&image_size=square'
  },
  {
    id: 4,
    name: '复合维生素B片',
    category: '维生素',
    price: 18.5,
    stock: 200,
    sales: 89,
    status: 'on',
    description: '用于预防和治疗B族维生素缺乏所致的营养不良等。',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=vitamin%20b%20tablet%20bottle&image_size=square'
  }
])

const productForm = reactive({
  id: null,
  name: '',
  category: '',
  price: 0,
  stock: 0,
  status: 'on',
  description: '',
  image: ''
})

const rules = {
  name: [
    { required: true, message: '请输入产品名称', trigger: 'blur' },
    { min: 2, max: 50, message: '产品名称长度为2-50位', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择产品分类', trigger: 'change' }
  ],
  price: [
    { required: true, message: '请输入产品价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格必须大于等于0', trigger: 'blur' }
  ],
  stock: [
    { required: true, message: '请输入库存数量', trigger: 'blur' },
    { type: 'number', min: 0, message: '库存必须大于等于0', trigger: 'blur' }
  ]
}

const productFormRef = ref(null)

const categoryOptions = [
  { label: '感冒药', value: '感冒药' },
  { label: '抗生素', value: '抗生素' },
  { label: '止痛药', value: '止痛药' },
  { label: '维生素', value: '维生素' },
  { label: '皮肤用药', value: '皮肤用药' },
  { label: '消化系统', value: '消化系统' }
]

const statusOptions = [
  { label: '全部', value: '' },
  { label: '上架', value: 'on' },
  { label: '下架', value: 'off' }
]

const getStatusTag = (status) => {
  return status === 'on' ? 'success' : 'info'
}

const getStatusText = (status) => {
  return status === 'on' ? '上架' : '下架'
}

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 500)
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.category = ''
  searchForm.status = ''
  handleSearch()
}

const handleAdd = () => {
  isEdit.value = false
  dialogVisible.value = true
  productForm.id = null
  productForm.name = ''
  productForm.category = ''
  productForm.price = 0
  productForm.stock = 0
  productForm.status = 'on'
  productForm.description = ''
  productForm.image = ''
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogVisible.value = true
  productForm.id = row.id
  productForm.name = row.name
  productForm.category = row.category
  productForm.price = row.price
  productForm.stock = row.stock
  productForm.status = row.status
  productForm.description = row.description
  productForm.image = row.image
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除产品 "${row.name}" 吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      tableData.value.splice(index, 1)
    }
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleToggleStatus = (row) => {
  row.status = row.status === 'on' ? 'off' : 'on'
  ElMessage.success(`产品已${row.status === 'on' ? '上架' : '下架'}`)
}

const handleSave = async () => {
  if (!productFormRef.value) return
  await productFormRef.value.validate((valid) => {
    if (valid) {
      if (isEdit.value) {
        const index = tableData.value.findIndex(item => item.id === productForm.id)
        if (index !== -1) {
          tableData.value[index] = {
            ...tableData.value[index],
            name: productForm.name,
            category: productForm.category,
            price: productForm.price,
            stock: productForm.stock,
            status: productForm.status,
            description: productForm.description
          }
        }
        ElMessage.success('编辑成功')
      } else {
        const newProduct = {
          id: tableData.value.length + 1,
          name: productForm.name,
          category: productForm.category,
          price: productForm.price,
          stock: productForm.stock,
          sales: 0,
          status: productForm.status,
          description: productForm.description,
          image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=medicine%20product%20box&image_size=square'
        }
        tableData.value.unshift(newProduct)
        ElMessage.success('添加成功')
      }
      dialogVisible.value = false
    }
  })
}
</script>

<template>
  <div class="product-management">
    <div class="page-header">
      <h1 class="page-title">售卖产品管理</h1>
      <p class="page-desc">管理商城中的所有在售产品</p>
    </div>
    
    <el-card class="search-card">
      <el-form :model="searchForm" inline class="search-form">
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="产品名称"
            :prefix-icon="Search"
            clearable
          />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="请选择分类" clearable>
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">产品列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            添加产品
          </el-button>
        </div>
      </template>
      
      <el-table
        :data="tableData"
        v-loading="loading"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column label="产品图片" width="80" align="center">
          <template #default="scope">
            <div 
              class="product-image-wrapper"
              @click="handleImagePreview(scope.$index)"
            >
              <img
                v-if="scope.row.image"
                :src="scope.row.image"
                alt="产品图片"
                class="product-image"
              />
              <div v-else class="placeholder-image">
                <el-icon :size="40" color="#c0c4cc">
                  <Picture />
                </el-icon>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="产品名称" min-width="150" />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column prop="price" label="价格" width="100" align="center">
          <template #default="scope">
            <span class="price-text">¥{{ scope.row.price.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="80" align="center">
          <template #default="scope">
            <span :class="scope.row.stock === 0 ? 'out-of-stock' : 'in-stock'">
              {{ scope.row.stock }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="sales" label="销量" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" align="center" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="handleEdit(scope.row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button 
              :type="scope.row.status === 'on' ? 'warning' : 'success'" 
              link
              @click="handleToggleStatus(scope.row)"
            >
              {{ scope.row.status === 'on' ? '下架' : '上架' }}
            </el-button>
            <el-button type="danger" link @click="handleDelete(scope.row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-area">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="100"
          :page-size="10"
          :page-sizes="[10, 20, 50, 100]"
        />
      </div>
    </el-card>
    
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑产品' : '添加产品'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="productFormRef"
        :model="productForm"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="产品名称" prop="name">
          <el-input v-model="productForm.name" placeholder="请输入产品名称" />
        </el-form-item>
        <el-form-item label="产品分类" prop="category">
          <el-select v-model="productForm.category" placeholder="请选择产品分类" style="width: 100%">
            <el-option
              v-for="item in categoryOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="价格" prop="price">
              <el-input-number 
                v-model="productForm.price" 
                :min="0" 
                :precision="2"
                :controls="false"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库存" prop="stock">
              <el-input-number 
                v-model="productForm.stock" 
                :min="0" 
                :controls="false"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="状态">
          <el-radio-group v-model="productForm.status">
            <el-radio label="on">上架</el-radio>
            <el-radio label="off">下架</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="产品描述">
          <el-input
            v-model="productForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入产品描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <ImagePreview
      v-model:visible="previewVisible"
      :image-url="previewImageUrl"
      :preview-list="previewImageList"
      :initial-index="previewInitialIndex"
      @close="handleClosePreview"
    />
  </div>
</template>

<style scoped>
.product-management {
  display: flex;
  flex-direction: column;
  gap: 20px;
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

.search-card,
.table-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.search-form {
  flex-wrap: wrap;
  gap: 12px;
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

.product-image-wrapper {
  width: 50px;
  height: 50px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-image {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  object-fit: cover;
  display: block;
}

.placeholder-image {
  width: 50px;
  height: 50px;
  background: #f4f4f5;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.price-text {
  color: #e94560;
  font-weight: 600;
}

.in-stock {
  color: #67c23a;
  font-weight: 500;
}

.out-of-stock {
  color: #f56c6c;
  font-weight: 500;
}

.pagination-area {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .search-form {
    flex-direction: column;
  }
  
  .search-form :deep(.el-form-item) {
    margin-right: 0;
    width: 100%;
  }
}
</style>
