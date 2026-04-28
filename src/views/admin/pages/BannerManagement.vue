<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Upload, Picture, Fold, Expand } from '@element-plus/icons-vue'
import ImagePreview from '../../../components/ImagePreview.vue'

const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)

const previewVisible = ref(false)
const previewImageUrl = ref('')
const previewInitialIndex = ref(0)

const previewImageList = computed(() => {
  return tableData.value.map(item => item.image)
})

const handleImagePreview = (index) => {
  previewInitialIndex.value = index
  previewImageUrl.value = tableData.value[index]?.image || ''
  previewVisible.value = true
}

const handleClosePreview = () => {
  previewVisible.value = false
  previewImageUrl.value = ''
  previewInitialIndex.value = 0
}

const tableData = ref([
  {
    id: 1,
    title: '春季健康体检优惠',
    description: '春季来临，关爱健康，体检套餐低至5折',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=medical%20health%20checkup%20banner%20spring&image_size=landscape_16_9',
    link: '/promotion/health-check',
    sort: 1,
    status: 'active',
    startTime: '2024-04-01',
    endTime: '2024-04-30'
  },
  {
    id: 2,
    title: '专家在线问诊',
    description: '三甲医院专家24小时在线，为您解答健康疑问',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=doctor%20online%20consultation%20banner&image_size=landscape_16_9',
    link: '/consultation/online',
    sort: 2,
    status: 'active',
    startTime: '2024-03-01',
    endTime: '2024-12-31'
  },
  {
    id: 3,
    title: '新品药品上架',
    description: '多款新药上架，品质保障，价格优惠',
    image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=new%20medicine%20product%20launch%20banner&image_size=landscape_16_9',
    link: '/product/new',
    sort: 3,
    status: 'inactive',
    startTime: '2024-05-01',
    endTime: '2024-06-30'
  }
])

const bannerForm = reactive({
  id: null,
  title: '',
  description: '',
  image: '',
  link: '',
  sort: 1,
  status: 'active',
  startTime: '',
  endTime: ''
})

const rules = {
  title: [
    { required: true, message: '请输入轮播图标题', trigger: 'blur' },
    { min: 2, max: 50, message: '标题长度为2-50位', trigger: 'blur' }
  ],
  sort: [
    { required: true, message: '请输入排序号', trigger: 'blur' },
    { type: 'number', min: 1, message: '排序号必须大于等于1', trigger: 'blur' }
  ]
}

const bannerFormRef = ref(null)
const fileUploadRef = ref(null)

const imageUrl = ref('')

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const getStatusTag = (status) => {
  return status === 'active' ? 'success' : 'info'
}

const getStatusText = (status) => {
  return status === 'active' ? '启用' : '禁用'
}

const handleAdd = () => {
  isEdit.value = false
  dialogVisible.value = true
  bannerForm.id = null
  bannerForm.title = ''
  bannerForm.description = ''
  bannerForm.image = ''
  bannerForm.link = ''
  bannerForm.sort = tableData.value.length + 1
  bannerForm.status = 'active'
  bannerForm.startTime = ''
  bannerForm.endTime = ''
  imageUrl.value = ''
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogVisible.value = true
  bannerForm.id = row.id
  bannerForm.title = row.title
  bannerForm.description = row.description
  bannerForm.image = row.image
  bannerForm.link = row.link
  bannerForm.sort = row.sort
  bannerForm.status = row.status
  bannerForm.startTime = row.startTime
  bannerForm.endTime = row.endTime
  imageUrl.value = row.image
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除轮播图 "${row.title}" 吗？`,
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
  row.status = row.status === 'active' ? 'inactive' : 'active'
  ElMessage.success(`轮播图已${row.status === 'active' ? '启用' : '禁用'}`)
}

const handleMoveUp = (row, index) => {
  if (index === 0) {
    ElMessage.warning('已经是第一个了')
    return
  }
  const temp = tableData.value[index]
  tableData.value[index] = tableData.value[index - 1]
  tableData.value[index - 1] = temp
  const tempSort = tableData.value[index].sort
  tableData.value[index].sort = tableData.value[index - 1].sort
  tableData.value[index - 1].sort = tempSort
  ElMessage.success('上移成功')
}

const handleMoveDown = (row, index) => {
  if (index === tableData.value.length - 1) {
    ElMessage.warning('已经是最后一个了')
    return
  }
  const temp = tableData.value[index]
  tableData.value[index] = tableData.value[index + 1]
  tableData.value[index + 1] = temp
  const tempSort = tableData.value[index].sort
  tableData.value[index].sort = tableData.value[index + 1].sort
  tableData.value[index + 1].sort = tempSort
  ElMessage.success('下移成功')
}

const handleFileChange = (file) => {
  if (file.status === 'ready') {
    imageUrl.value = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=hospital%20banner%20medical%20health&image_size=landscape_16_9'
    bannerForm.image = imageUrl.value
    ElMessage.success('图片上传成功')
  }
}

const handleSave = async () => {
  if (!bannerFormRef.value) return
  await bannerFormRef.value.validate((valid) => {
    if (valid) {
      if (!bannerForm.image) {
        ElMessage.warning('请上传轮播图图片')
        return
      }
      if (isEdit.value) {
        const index = tableData.value.findIndex(item => item.id === bannerForm.id)
        if (index !== -1) {
          tableData.value[index] = {
            ...tableData.value[index],
            title: bannerForm.title,
            description: bannerForm.description,
            image: bannerForm.image,
            link: bannerForm.link,
            sort: bannerForm.sort,
            status: bannerForm.status,
            startTime: bannerForm.startTime,
            endTime: bannerForm.endTime
          }
        }
        ElMessage.success('编辑成功')
      } else {
        const newBanner = {
          id: tableData.value.length + 1,
          title: bannerForm.title,
          description: bannerForm.description,
          image: bannerForm.image,
          link: bannerForm.link,
          sort: bannerForm.sort,
          status: bannerForm.status,
          startTime: bannerForm.startTime || '-',
          endTime: bannerForm.endTime || '-'
        }
        tableData.value.push(newBanner)
        tableData.value.sort((a, b) => a.sort - b.sort)
        ElMessage.success('添加成功')
      }
      dialogVisible.value = false
    }
  })
}
</script>

<template>
  <div class="banner-management">
    <div class="page-header">
      <h1 class="page-title">首页轮播图管理</h1>
      <p class="page-desc">管理首页展示的轮播图广告</p>
    </div>
    
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">轮播图列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            添加轮播图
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
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        <el-table-column label="轮播图" width="200" align="center">
          <template #default="scope">
            <div 
              class="banner-image-wrapper"
              @click="handleImagePreview(scope.$index)"
            >
              <img
                v-if="scope.row.image"
                :src="scope.row.image"
                alt="轮播图"
                class="banner-image"
              />
              <div v-else class="placeholder-image">
                <el-icon :size="30" color="#c0c4cc">
                  <Picture />
                </el-icon>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="150">
          <template #default="scope">
            <div class="banner-title">{{ scope.row.title }}</div>
            <div class="banner-desc">{{ scope.row.description }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="link" label="跳转链接" min-width="150" show-overflow-tooltip />
        <el-table-column label="有效期" width="200" align="center">
          <template #default="scope">
            <div class="date-range">
              <span>{{ scope.row.startTime }}</span>
              <span class="date-separator">至</span>
              <span>{{ scope.row.endTime }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTag(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" align="center" fixed="right">
          <template #default="scope">
            <el-button 
              type="primary" 
              link 
              size="small"
              @click="handleMoveUp(scope.row, scope.$index)"
              :disabled="scope.$index === 0"
            >
              <el-icon><Fold /></el-icon>
              上移
            </el-button>
            <el-button 
              type="primary" 
              link 
              size="small"
              @click="handleMoveDown(scope.row, scope.$index)"
              :disabled="scope.$index === tableData.length - 1"
            >
              <el-icon><Expand /></el-icon>
              下移
            </el-button>
            <el-button type="primary" link size="small" @click="handleEdit(scope.row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button 
              :type="scope.row.status === 'active' ? 'warning' : 'success'" 
              link 
              size="small"
              @click="handleToggleStatus(scope.row)"
            >
              {{ scope.row.status === 'active' ? '禁用' : '启用' }}
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(scope.row)">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑轮播图' : '添加轮播图'"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="bannerFormRef"
        :model="bannerForm"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="轮播图标题" prop="title">
          <el-input v-model="bannerForm.title" placeholder="请输入轮播图标题" maxlength="50" show-word-limit />
        </el-form-item>
        <el-form-item label="轮播图描述">
          <el-input
            v-model="bannerForm.description"
            type="textarea"
            :rows="2"
            placeholder="请输入轮播图描述（选填）"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="轮播图图片">
          <el-upload
            ref="fileUploadRef"
            :auto-upload="false"
            :on-change="handleFileChange"
            :limit="1"
            accept="image/*"
            list-type="picture"
          >
            <el-button type="primary">
              <el-icon><Upload /></el-icon>
              上传图片
            </el-button>
            <template #tip>
              <div class="el-upload__tip">
                建议上传尺寸 1920*500px 的图片，支持 jpg、png 格式
              </div>
            </template>
          </el-upload>
          <div v-if="imageUrl" class="image-preview">
            <el-image
              :src="imageUrl"
              :preview-src-list="[imageUrl]"
              fit="cover"
              class="preview-image"
            />
          </div>
        </el-form-item>
        <el-form-item label="跳转链接">
          <el-input v-model="bannerForm.link" placeholder="请输入跳转链接（选填）" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="排序" prop="sort">
              <el-input-number 
                v-model="bannerForm.sort" 
                :min="1" 
                :controls="false"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="开始时间">
              <el-date-picker
                v-model="bannerForm.startTime"
                type="date"
                placeholder="选择开始日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="结束时间">
              <el-date-picker
                v-model="bannerForm.endTime"
                type="date"
                placeholder="选择结束日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="状态">
          <el-radio-group v-model="bannerForm.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">禁用</el-radio>
          </el-radio-group>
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
.banner-management {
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

.table-card {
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

.banner-image-wrapper {
  width: 180px;
  height: 60px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.banner-image {
  width: 180px;
  height: 60px;
  border-radius: 6px;
  object-fit: cover;
  display: block;
}

.placeholder-image {
  width: 180px;
  height: 60px;
  background: #f4f4f5;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.banner-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.banner-desc {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.date-range {
  display: flex;
  flex-direction: column;
  font-size: 13px;
}

.date-separator {
  color: #c0c4cc;
  margin: 2px 0;
}

.image-preview {
  margin-top: 12px;
}

.preview-image {
  width: 100%;
  height: 120px;
  border-radius: 8px;
  border: 1px solid #dcdfe6;
}

@media (max-width: 768px) {
  .banner-image {
    width: 120px;
    height: 40px;
  }
  
  .placeholder-image {
    width: 120px;
    height: 40px;
  }
}
</style>
