<script setup>
import { ref, computed, onMounted } from 'vue'
import { 
  Lock, 
  UserFilled, 
  Plus, 
  Edit, 
  Delete, 
  Check,
  Close,
  Search,
  Refresh,
  Setting
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getRoles, 
  getAdminUsers, 
  getPermissions,
  createRole,
  updateRole,
  deleteRole,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  updateAdminUserStatus
} from '../../../utils/rbacData'

const activeTab = ref('roles')
const loading = ref(false)

const roles = ref([])
const adminUsers = ref([])
const permissions = ref({})

const searchKeyword = ref('')

const roleDialogVisible = ref(false)
const roleEditMode = ref(false)
const currentRole = ref({
  id: null,
  name: '',
  code: '',
  description: '',
  permissions: []
})

const userDialogVisible = ref(false)
const userEditMode = ref(false)
const currentUser = ref({
  id: null,
  username: '',
  realName: '',
  email: '',
  phone: '',
  roleId: null,
  password: ''
})

const permissionAssignVisible = ref(false)
const assignedPermissions = ref([])
const currentRoleForAssign = ref(null)

const checkedPermissions = ref([])
const indeterminatePermissions = ref(new Set())

const loadData = () => {
  loading.value = true
  setTimeout(() => {
    roles.value = getRoles()
    adminUsers.value = getAdminUsers()
    permissions.value = getPermissions()
    loading.value = false
  }, 300)
}

const filteredRoles = computed(() => {
  if (!searchKeyword.value) return roles.value
  const keyword = searchKeyword.value.toLowerCase()
  return roles.value.filter(role => 
    role.name.toLowerCase().includes(keyword) ||
    role.code.toLowerCase().includes(keyword) ||
    role.description.toLowerCase().includes(keyword)
  )
})

const filteredUsers = computed(() => {
  if (!searchKeyword.value) return adminUsers.value
  const keyword = searchKeyword.value.toLowerCase()
  return adminUsers.value.filter(user => 
    user.username.toLowerCase().includes(keyword) ||
    user.realName.toLowerCase().includes(keyword) ||
    user.email.toLowerCase().includes(keyword) ||
    user.phone.includes(keyword)
  )
})

const handleAddRole = () => {
  roleEditMode.value = false
  currentRole.value = {
    id: null,
    name: '',
    code: '',
    description: '',
    permissions: []
  }
  roleDialogVisible.value = true
}

const handleEditRole = (role) => {
  roleEditMode.value = true
  currentRole.value = { ...role }
  roleDialogVisible.value = true
}

const handleDeleteRole = (role) => {
  if (role.userCount > 0) {
    ElMessage.warning('该角色下还有用户，无法删除')
    return
  }
  
  ElMessageBox.confirm(
    `确定要删除角色"${role.name}"吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    deleteRole(role.id)
    loadData()
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleSaveRole = () => {
  if (!currentRole.value.name || !currentRole.value.code) {
    ElMessage.warning('请填写角色名称和角色代码')
    return
  }
  
  if (roleEditMode.value) {
    updateRole(currentRole.value.id, currentRole.value)
    ElMessage.success('更新成功')
  } else {
    createRole(currentRole.value)
    ElMessage.success('创建成功')
  }
  
  roleDialogVisible.value = false
  loadData()
}

const handleAddUser = () => {
  userEditMode.value = false
  currentUser.value = {
    id: null,
    username: '',
    realName: '',
    email: '',
    phone: '',
    roleId: null,
    password: ''
  }
  userDialogVisible.value = true
}

const handleEditUser = (user) => {
  userEditMode.value = true
  currentUser.value = { ...user, password: '' }
  userDialogVisible.value = true
}

const handleDeleteUser = (user) => {
  ElMessageBox.confirm(
    `确定要删除管理员"${user.realName}"吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    deleteAdminUser(user.id)
    loadData()
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const handleToggleUserStatus = (user) => {
  const newStatus = user.status === 'active' ? 'inactive' : 'active'
  updateAdminUserStatus(user.id, newStatus)
  loadData()
  ElMessage.success(`已${newStatus === 'active' ? '启用' : '禁用'}用户`)
}

const handleSaveUser = () => {
  if (!currentUser.value.username || !currentUser.value.realName || !currentUser.value.roleId) {
    ElMessage.warning('请填写用户名、姓名并选择角色')
    return
  }
  
  if (!userEditMode.value && !currentUser.value.password) {
    ElMessage.warning('请设置密码')
    return
  }
  
  if (userEditMode.value) {
    updateAdminUser(currentUser.value.id, currentUser.value)
    ElMessage.success('更新成功')
  } else {
    createAdminUser(currentUser.value)
    ElMessage.success('创建成功')
  }
  
  userDialogVisible.value = false
  loadData()
}

const handleAssignPermission = (role) => {
  currentRoleForAssign.value = role
  assignedPermissions.value = [...role.permissions]
  checkedPermissions.value = [...role.permissions]
  indeterminatePermissions.value = new Set()
  permissionAssignVisible.value = true
}

const handleCheckAll = (moduleId, children) => {
  const childIds = Object.values(children).map(c => c.id)
  const allChecked = childIds.every(id => checkedPermissions.value.includes(id))
  
  if (allChecked) {
    checkedPermissions.value = checkedPermissions.value.filter(id => id !== moduleId && !childIds.includes(id))
  } else {
    const idsToAdd = [moduleId, ...childIds].filter(id => !checkedPermissions.value.includes(id))
    checkedPermissions.value = [...checkedPermissions.value, ...idsToAdd]
  }
}

const handleCheckChild = (moduleId, childId, children) => {
  if (checkedPermissions.value.includes(childId)) {
    checkedPermissions.value = checkedPermissions.value.filter(id => id !== childId)
  } else {
    checkedPermissions.value = [...checkedPermissions.value, childId]
  }
  
  const childIds = Object.values(children).map(c => c.id)
  const checkedCount = childIds.filter(id => checkedPermissions.value.includes(id)).length
  
  if (checkedCount === 0) {
    checkedPermissions.value = checkedPermissions.value.filter(id => id !== moduleId)
    indeterminatePermissions.value.delete(moduleId)
  } else if (checkedCount === childIds.length) {
    if (!checkedPermissions.value.includes(moduleId)) {
      checkedPermissions.value = [...checkedPermissions.value, moduleId]
    }
    indeterminatePermissions.value.delete(moduleId)
  } else {
    checkedPermissions.value = checkedPermissions.value.filter(id => id !== moduleId)
    indeterminatePermissions.value.add(moduleId)
  }
}

const isModuleChecked = (moduleId, children) => {
  const childIds = Object.values(children).map(c => c.id)
  return childIds.every(id => checkedPermissions.value.includes(id))
}

const isModuleIndeterminate = (moduleId, children) => {
  const childIds = Object.values(children).map(c => c.id)
  const checkedCount = childIds.filter(id => checkedPermissions.value.includes(id)).length
  return checkedCount > 0 && checkedCount < childIds.length
}

const handleSavePermissions = () => {
  const newPermissions = [...checkedPermissions.value]
  updateRole(currentRoleForAssign.value.id, { permissions: newPermissions })
  permissionAssignVisible.value = false
  loadData()
  ElMessage.success('权限分配成功')
}

const getStatusTag = (status) => {
  if (status === 'active') return { type: 'success', text: '启用' }
  return { type: 'info', text: '禁用' }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="rbac-container">
    <div class="header">
      <div class="header-left">
        <h1 class="page-title">权限管理</h1>
        <p class="page-desc">RBAC角色权限管理系统</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="loadData" :loading="loading">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <el-card class="main-card">
      <el-tabs v-model="activeTab" class="main-tabs">
        <el-tab-pane label="角色管理" name="roles">
          <div class="tab-content">
            <div class="tab-header">
              <el-input 
                v-model="searchKeyword" 
                placeholder="搜索角色名称或代码..." 
                clearable
                style="width: 300px"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-button type="primary" @click="handleAddRole">
                <el-icon><Plus /></el-icon>
                新增角色
              </el-button>
            </div>
            
            <el-table :data="filteredRoles" v-loading="loading" stripe>
              <el-table-column prop="name" label="角色名称" min-width="150">
                <template #default="{ row }">
                  <div class="role-name">
                    <el-icon><Lock /></el-icon>
                    <span>{{ row.name }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="code" label="角色代码" width="150">
                <template #default="{ row }">
                  <el-tag size="small" type="info">{{ row.code }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
              <el-table-column prop="userCount" label="用户数" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.userCount > 0 ? 'primary' : 'info'" size="small">
                    {{ row.userCount }} 人
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag 
                    :type="getStatusTag(row.status).type" 
                    size="small"
                  >
                    {{ getStatusTag(row.status).text }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="创建时间" width="180" />
              <el-table-column label="操作" width="240" fixed="right">
                <template #default="{ row }">
                  <el-button 
                    type="primary" 
                    text 
                    size="small"
                    @click="handleAssignPermission(row)"
                  >
                    <el-icon><Setting /></el-icon>
                    分配权限
                  </el-button>
                  <el-button 
                    type="primary" 
                    text 
                    size="small"
                    @click="handleEditRole(row)"
                  >
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-button 
                    type="danger" 
                    text 
                    size="small"
                    @click="handleDeleteRole(row)"
                    :disabled="row.code === 'super_admin'"
                  >
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="管理员用户" name="users">
          <div class="tab-content">
            <div class="tab-header">
              <el-input 
                v-model="searchKeyword" 
                placeholder="搜索用户名、姓名、邮箱、手机号..." 
                clearable
                style="width: 350px"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-button type="primary" @click="handleAddUser">
                <el-icon><Plus /></el-icon>
                新增管理员
              </el-button>
            </div>
            
            <el-table :data="filteredUsers" v-loading="loading" stripe>
              <el-table-column prop="username" label="用户名" width="120">
                <template #default="{ row }">
                  <div class="user-name">
                    <el-icon><UserFilled /></el-icon>
                    <span>{{ row.username }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="realName" label="姓名" width="100" />
              <el-table-column prop="email" label="邮箱" width="200" />
              <el-table-column prop="phone" label="手机号" width="130" />
              <el-table-column prop="roleName" label="角色" width="120">
                <template #default="{ row }">
                  <el-tag type="primary" size="small">{{ row.roleName }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag 
                    :type="getStatusTag(row.status).type" 
                    size="small"
                  >
                    {{ getStatusTag(row.status).text }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="lastLoginTime" label="最后登录" width="180" />
              <el-table-column prop="createTime" label="创建时间" width="180" />
              <el-table-column label="操作" width="240" fixed="right">
                <template #default="{ row }">
                  <el-button 
                    :type="row.status === 'active' ? 'warning' : 'success'" 
                    text 
                    size="small"
                    @click="handleToggleUserStatus(row)"
                  >
                    <el-icon v-if="row.status === 'active'"><Close /></el-icon>
                    <el-icon v-else><Check /></el-icon>
                    {{ row.status === 'active' ? '禁用' : '启用' }}
                  </el-button>
                  <el-button 
                    type="primary" 
                    text 
                    size="small"
                    @click="handleEditUser(row)"
                  >
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-button 
                    type="danger" 
                    text 
                    size="small"
                    @click="handleDeleteUser(row)"
                  >
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    
    <el-dialog 
      v-model="roleDialogVisible" 
      :title="roleEditMode ? '编辑角色' : '新增角色'"
      width="500px"
    >
      <el-form label-width="100px">
        <el-form-item label="角色名称" required>
          <el-input 
            v-model="currentRole.name" 
            placeholder="请输入角色名称"
          />
        </el-form-item>
        <el-form-item label="角色代码" required>
          <el-input 
            v-model="currentRole.code" 
            placeholder="请输入角色代码（英文）"
          />
        </el-form-item>
        <el-form-item label="描述">
          <el-input 
            v-model="currentRole.description" 
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveRole">确定</el-button>
      </template>
    </el-dialog>
    
    <el-dialog 
      v-model="userDialogVisible" 
      :title="userEditMode ? '编辑管理员' : '新增管理员'"
      width="500px"
    >
      <el-form label-width="100px">
        <el-form-item label="用户名" required>
          <el-input 
            v-model="currentUser.username" 
            placeholder="请输入用户名"
            :disabled="userEditMode"
          />
        </el-form-item>
        <el-form-item label="姓名" required>
          <el-input 
            v-model="currentUser.realName" 
            placeholder="请输入真实姓名"
          />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input 
            v-model="currentUser.email" 
            placeholder="请输入邮箱"
          />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input 
            v-model="currentUser.phone" 
            placeholder="请输入手机号"
          />
        </el-form-item>
        <el-form-item label="角色" required>
          <el-select 
            v-model="currentUser.roleId" 
            placeholder="请选择角色"
            style="width: 100%"
          >
            <el-option 
              v-for="role in roles" 
              :key="role.id" 
              :label="role.name" 
              :value="role.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="userEditMode ? '新密码' : '密码'" :required="!userEditMode">
          <el-input 
            v-model="currentUser.password" 
            type="password"
            :placeholder="userEditMode ? '不修改请留空' : '请输入密码'"
            show-password
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="userDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveUser">确定</el-button>
      </template>
    </el-dialog>
    
    <el-dialog 
      v-model="permissionAssignVisible" 
      :title="`分配权限 - ${currentRoleForAssign?.name}`"
      width="700px"
    >
      <div class="permission-tree">
        <div 
          v-for="(module, moduleKey) in permissions" 
          :key="moduleKey"
          class="permission-module"
        >
          <div class="module-header">
            <el-checkbox 
              :value="isModuleChecked(module.id, module.children)"
              :indeterminate="isModuleIndeterminate(module.id, module.children)"
              @change="handleCheckAll(module.id, module.children)"
            >
              <span class="module-name">{{ module.name }}</span>
            </el-checkbox>
          </div>
          <div class="module-children">
            <el-checkbox-group v-model="checkedPermissions">
              <div class="children-grid">
                <el-checkbox 
                  v-for="(child, childKey) in module.children" 
                  :key="childKey"
                  :label="child.id"
                  @change="handleCheckChild(module.id, child.id, module.children)"
                >
                  {{ child.name }}
                </el-checkbox>
              </div>
            </el-checkbox-group>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="permissionAssignVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSavePermissions">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.rbac-container {
  min-height: 100vh;
  background: #f5f7fa;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header-left {
  display: flex;
  flex-direction: column;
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

.main-card {
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.main-tabs {
  padding: 0;
}

.tab-content {
  padding: 16px 0;
}

.tab-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.role-name,
.user-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.permission-tree {
  max-height: 500px;
  overflow-y: auto;
}

.permission-module {
  margin-bottom: 16px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.module-header {
  margin-bottom: 12px;
}

.module-name {
  font-weight: 600;
  color: #303133;
  font-size: 15px;
}

.module-children {
  padding-left: 24px;
}

.children-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

@media (max-width: 768px) {
  .tab-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .tab-header .el-input,
  .tab-header .el-button {
    width: 100%;
  }
  
  .children-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
