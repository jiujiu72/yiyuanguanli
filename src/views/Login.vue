<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Phone, Document, CircleCheck, Setting } from '@element-plus/icons-vue'
import { login, ROLES } from '../utils/auth'

const router = useRouter()

const activeTab = ref('login')

const isLogin = computed(() => activeTab.value === 'login')

const loginLoading = ref(false)
const registerLoading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  phone: ''
})

const validateUsername = (rule, value, callback) => {
  if (!value || value.trim() === '') {
    callback(new Error('请输入账号'))
  } else if (value.length < 3 || value.length > 20) {
    callback(new Error('账号长度为3-20位字符'))
  } else {
    callback()
  }
}

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6 || value.length > 20) {
    callback(new Error('密码长度为6-20位字符'))
  } else if (!/^[a-zA-Z0-9_]+$/.test(value)) {
    callback(new Error('密码只能包含字母、数字和下划线'))
  } else {
    callback()
  }
}

const validatePhone = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入手机号'))
  } else if (!/^1[3-9]\d{9}$/.test(value)) {
    callback(new Error('请输入正确的手机号'))
  } else {
    callback()
  }
}

const validateConfirmPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请再次输入密码'))
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const loginRules = {
  username: [
    { validator: validateUsername, trigger: 'blur' }
  ],
  password: [
    { validator: validatePassword, trigger: 'blur' }
  ]
}

const registerRules = {
  username: [
    { validator: validateUsername, trigger: 'blur' }
  ],
  password: [
    { validator: validatePassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { validator: validateConfirmPassword, trigger: 'blur' }
  ],
  phone: [
    { validator: validatePhone, trigger: 'blur' }
  ]
}

const loginFormRef = ref(null)
const registerFormRef = ref(null)

const handleLogin = async () => {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loginLoading.value = true
      console.log('登录表单数据:', { ...loginForm })
      
      setTimeout(() => {
        loginLoading.value = false
        
        const token = 'user_token_' + Date.now()
        const userInfo = {
          id: Date.now(),
          username: loginForm.username,
          role: ROLES.USER,
          avatar: '',
          phone: loginForm.username.includes('@') ? '' : loginForm.username
        }
        
        console.log('调用login函数，参数:', { token, userInfo, role: ROLES.USER })
        login(token, userInfo, ROLES.USER)
        
        console.log('登录后localStorage检查:')
        console.log('  - token:', localStorage.getItem('hospital_token'))
        console.log('  - userInfo:', localStorage.getItem('hospital_user_info'))
        console.log('  - role:', localStorage.getItem('hospital_user_role'))
        
        ElMessage.success('登录成功')
        
        console.log('准备跳转到 /dashboard')
        router.push('/dashboard')
          .then(() => {
            console.log('路由跳转成功')
          })
          .catch((error) => {
            console.error('路由跳转失败:', error)
            ElMessage.error('页面跳转失败: ' + (error.message || '未知错误'))
          })
      }, 1500)
    }
  })
}

const handleRegister = async () => {
  if (!registerFormRef.value) return
  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      registerLoading.value = true
      console.log('注册表单数据:', { ...registerForm })
      
      // ========== 后端API接口请求区域 - 开始 ==========
      // 这里可以对接后端注册接口
      // 示例代码结构（实际调用示例）：
      // try {
      //   const response = await api.register({
      //     username: registerForm.username,
      //     password: registerForm.password,
      //     phone: registerForm.phone
      //   })
      //   if (response.code === 200) {
      //     // 注册成功处理
      //   }
      // } catch (error) {
      //   // 错误处理
      // }
      // ========== 后端API接口请求区域 - 结束 ==========
      
      setTimeout(() => {
        registerLoading.value = false
        // ========== 注册成功提示占位 - 开始 ==========
        // 这里可以显示注册成功提示，并可以自动切换到登录页
        ElMessage.success('注册成功，请登录')
        activeTab.value = 'login'
        // 清空注册表单
        registerFormRef.value.resetFields()
        // ========== 注册成功提示占位 - 结束 ==========
      }, 1500)
    }
  })
}

const handleTabChange = (tab) => {
  activeTab.value = tab
  // 切换时清空表单验证状态
  if (tab === 'login' && loginFormRef.value) {
    loginFormRef.value.resetFields()
  } else if (tab === 'register' && registerFormRef.value) {
    registerFormRef.value.resetFields()
  }
}

const goToAdminLogin = () => {
  console.log('跳转到管理员登录页面')
  router.push('/admin/login')
}

const goToDoctorLogin = () => {
  console.log('跳转到医生登录页面')
  router.push('/doctor/login')
}
</script>

<template>
  <div class="login-container">
    <div class="login-wrapper">
      <div class="left-section">
        <div class="hospital-info">
          <div class="logo">
            <el-icon :size="60" color="#409EFF">
              <CircleCheck />
            </el-icon>
          </div>
          <h1 class="hospital-name">智慧医院管理系统</h1>
          <p class="slogan">科技赋能医疗 · 智慧服务健康</p>
          <div class="divider"></div>
          <div class="promo-content">
            <div class="promo-item">
              <el-icon :size="24" color="#409EFF">
                <Document />
              </el-icon>
              <span>智能预约挂号</span>
            </div>
            <div class="promo-item">
              <el-icon :size="24" color="#409EFF">
                <User />
              </el-icon>
              <span>患者信息管理</span>
            </div>
            <div class="promo-item">
              <el-icon :size="24" color="#409EFF">
                <CircleCheck />
              </el-icon>
              <span>诊疗流程优化</span>
            </div>
            <div class="promo-item">
              <el-icon :size="24" color="#409EFF">
                <Lock />
              </el-icon>
              <span>数据安全保障</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="right-section">
        <div class="form-wrapper">
          <el-tabs v-model="activeTab" class="login-tabs" @tab-change="handleTabChange">
            <el-tab-pane label="登 录" name="login">
              <el-form
                ref="loginFormRef"
                :model="loginForm"
                :rules="loginRules"
                class="login-form"
                label-position="top"
              >
                <el-form-item prop="username">
                  <el-input
                    v-model="loginForm.username"
                    placeholder="请输入账号"
                    prefix-icon="User"
                    clearable
                    size="large"
                  >
                    <template #prefix>
                      <el-icon class="el-input__icon">
                        <User />
                      </el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                
                <el-form-item prop="password">
                  <el-input
                    v-model="loginForm.password"
                    type="password"
                    placeholder="请输入密码"
                    prefix-icon="Lock"
                    show-password
                    clearable
                    size="large"
                    @keyup.enter="handleLogin"
                  >
                    <template #prefix>
                      <el-icon class="el-input__icon">
                        <Lock />
                      </el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                
                <el-form-item>
                  <el-button
                    type="primary"
                    :loading="loginLoading"
                    :disabled="loginLoading"
                    class="submit-btn"
                    size="large"
                    @click="handleLogin"
                  >
                    登 录
                  </el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>
            
            <el-tab-pane label="注 册" name="register">
              <el-form
                ref="registerFormRef"
                :model="registerForm"
                :rules="registerRules"
                class="register-form"
                label-position="top"
              >
                <el-form-item prop="username">
                  <el-input
                    v-model="registerForm.username"
                    placeholder="请输入账号（3-20位字符）"
                    prefix-icon="User"
                    clearable
                    size="large"
                  >
                    <template #prefix>
                      <el-icon class="el-input__icon">
                        <User />
                      </el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                
                <el-form-item prop="phone">
                  <el-input
                    v-model="registerForm.phone"
                    placeholder="请输入手机号"
                    prefix-icon="Phone"
                    clearable
                    size="large"
                    maxlength="11"
                  >
                    <template #prefix>
                      <el-icon class="el-input__icon">
                        <Phone />
                      </el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                
                <el-form-item prop="password">
                  <el-input
                    v-model="registerForm.password"
                    type="password"
                    placeholder="请输入密码（6-20位字母、数字、下划线）"
                    prefix-icon="Lock"
                    show-password
                    clearable
                    size="large"
                  >
                    <template #prefix>
                      <el-icon class="el-input__icon">
                        <Lock />
                      </el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                
                <el-form-item prop="confirmPassword">
                  <el-input
                    v-model="registerForm.confirmPassword"
                    type="password"
                    placeholder="请再次输入密码"
                    prefix-icon="Lock"
                    show-password
                    clearable
                    size="large"
                    @keyup.enter="handleRegister"
                  >
                    <template #prefix>
                      <el-icon class="el-input__icon">
                        <Lock />
                      </el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                
                <el-form-item>
                  <el-button
                    type="primary"
                    :loading="registerLoading"
                    :disabled="registerLoading"
                    class="submit-btn"
                    size="large"
                    @click="handleRegister"
                  >
                    注 册
                  </el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>
          </el-tabs>
          
          <div class="entry-section">
            <el-button link icon="Setting" @click="goToAdminLogin">
              管理员登录入口
            </el-button>
            <el-button link icon="Setting" @click="goToDoctorLogin">
              医生登录入口
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 50%, #e0f2fe 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.login-wrapper {
  width: 90%;
  max-width: 1200px;
  height: 80vh;
  max-height: 650px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  display: flex;
  overflow: hidden;
}

.left-section {
  width: 50%;
  background: linear-gradient(135deg, #409eff 0%, #67c23a 100%);
  padding: 60px 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hospital-info {
  text-align: center;
  color: #ffffff;
}

.logo {
  margin-bottom: 30px;
  display: flex;
  justify-content: center;
}

.hospital-name {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 16px;
  letter-spacing: 2px;
}

.slogan {
  font-size: 18px;
  opacity: 0.9;
  margin-bottom: 40px;
  letter-spacing: 1px;
}

.divider {
  width: 80px;
  height: 3px;
  background: rgba(255, 255, 255, 0.6);
  margin: 0 auto 40px;
  border-radius: 2px;
}

.promo-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.promo-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.promo-item:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-4px);
}

.promo-item span {
  font-size: 15px;
  opacity: 0.95;
}

.right-section {
  width: 50%;
  padding: 60px 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-wrapper {
  width: 100%;
  max-width: 400px;
}

.login-tabs {
  width: 100%;
}

.login-tabs :deep(.el-tabs__header) {
  margin-bottom: 40px;
  text-align: center;
}

.login-tabs :deep(.el-tabs__nav-wrap::after) {
  display: none;
}

.login-tabs :deep(.el-tabs__nav) {
  float: none;
  display: inline-flex;
}

.login-tabs :deep(.el-tabs__item) {
  font-size: 20px;
  font-weight: 600;
  color: #909399;
  padding: 0 30px;
  height: 50px;
  line-height: 50px;
}

.login-tabs :deep(.el-tabs__item.is-active) {
  color: #409eff;
}

.login-tabs :deep(.el-tabs__active-bar) {
  background-color: #409eff;
  height: 3px;
}

.login-form,
.register-form {
  width: 100%;
}

:deep(.el-form-item__label) {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
  padding-bottom: 8px;
}

:deep(.el-input__wrapper) {
  border-radius: 8px;
  padding: 12px 16px;
  box-shadow: 0 0 0 1px #dcdfe6;
  transition: all 0.3s ease;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #409eff;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.3);
}

:deep(.el-input__inner) {
  font-size: 15px;
}

.submit-btn {
  width: 100%;
  border-radius: 8px;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 4px;
  height: 50px;
  margin-top: 20px;
  background: linear-gradient(135deg, #409eff 0%, #67c23a 100%);
  border: none;
}

.submit-btn:hover {
  background: linear-gradient(135deg, #66b1ff 0%, #85ce61 100%);
}

.submit-btn:active {
  background: linear-gradient(135deg, #3a8ee6 0%, #5daf34 100%);
}

.entry-section {
  margin-top: 20px;
  text-align: center;
  display: flex;
  justify-content: center;
  gap: 20px;
}

.entry-section :deep(.el-button) {
  color: #909399;
  font-size: 14px;
}

.entry-section :deep(.el-button:hover) {
  color: #e94560;
}

:deep(.el-button--primary.is-disabled) {
  background: linear-gradient(135deg, #a0cfff 0%, #b3e19d 100%);
  border-color: #a0cfff;
}

:deep(.el-form-item.is-error .el-input__wrapper) {
  box-shadow: 0 0 0 1px #f56c6c;
}

:deep(.el-form-item__error) {
  font-size: 13px;
  padding-top: 4px;
}

@media (max-width: 900px) {
  .login-wrapper {
    flex-direction: column;
    height: auto;
    max-height: none;
  }
  
  .left-section {
    width: 100%;
    padding: 40px 20px;
  }
  
  .right-section {
    width: 100%;
    padding: 40px 30px;
  }
  
  .hospital-name {
    font-size: 24px;
  }
  
  .slogan {
    font-size: 16px;
  }
  
  .promo-content {
    gap: 16px;
  }
  
  .promo-item {
    padding: 16px 12px;
  }
}
</style>
