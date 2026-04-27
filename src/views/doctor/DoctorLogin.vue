<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, CircleCheck, Setting, Document, Stethoscope } from '@element-plus/icons-vue'
import { login, ROLES } from '../../utils/auth'
import { doctors } from '../../utils/appointmentData'

const router = useRouter()

const loginLoading = ref(false)

const loginForm = reactive({
  username: '',
  password: ''
})

const validateUsername = (rule, value, callback) => {
  if (!value || value.trim() === '') {
    callback(new Error('请输入医生账号'))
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

const loginRules = {
  username: [
    { validator: validateUsername, trigger: 'blur' }
  ],
  password: [
    { validator: validatePassword, trigger: 'blur' }
  ]
}

const loginFormRef = ref(null)

const handleLogin = async () => {
  if (!loginFormRef.value) return
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loginLoading.value = true
      console.log('医生登录表单数据:', { ...loginForm })
      
      setTimeout(() => {
        loginLoading.value = false
        
        const doctor = doctors.find(d => d.name === loginForm.username)
        
        if (doctor && loginForm.password === 'doctor123') {
          const token = 'doctor_token_' + Date.now()
          const userInfo = {
            id: doctor.id,
            username: doctor.name,
            role: ROLES.DOCTOR,
            avatar: doctor.avatar,
            department: doctor.department,
            title: doctor.title,
            email: `${doctor.name.toLowerCase()}@hospital.com`
          }
          
          login(token, userInfo, ROLES.DOCTOR)
          ElMessage.success('医生登录成功')
          router.push('/doctor/dashboard')
        } else {
          ElMessage.error('医生账号或密码错误')
        }
      }, 1500)
    }
  })
}

const goToUserLogin = () => {
  router.push('/login')
}

const goToAdminLogin = () => {
  router.push('/admin/login')
}
</script>

<template>
  <div class="doctor-login-container">
    <div class="doctor-login-wrapper">
      <div class="left-section">
        <div class="doctor-info">
          <div class="logo">
            <el-icon :size="80" color="#ffffff">
              <Stethoscope />
            </el-icon>
          </div>
          <h1 class="system-title">医生工作台</h1>
          <p class="system-subtitle">智慧医院管理系统</p>
          <div class="divider"></div>
          <div class="features">
            <div class="feature-item">
              <el-icon :size="24" color="#ffffff">
                <Document />
              </el-icon>
              <span>预约管理</span>
            </div>
            <div class="feature-item">
              <el-icon :size="24" color="#ffffff">
                <User />
              </el-icon>
              <span>患者信息</span>
            </div>
            <div class="feature-item">
              <el-icon :size="24" color="#ffffff">
                <CircleCheck />
              </el-icon>
              <span>排班调整</span>
            </div>
            <div class="feature-item">
              <el-icon :size="24" color="#ffffff">
                <Setting />
              </el-icon>
              <span>消息通知</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="right-section">
        <div class="form-wrapper">
          <div class="form-header">
            <h2 class="form-title">医生登录</h2>
            <p class="form-desc">请输入医生账号密码登录</p>
          </div>
          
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
                placeholder="请输入医生姓名（如：张明）"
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
          
          <div class="login-tips">
            <p>测试医生账号：张明、李华、王刚、陈静、刘芳、赵伟</p>
            <p>测试密码：doctor123</p>
          </div>
          
          <div class="footer-links">
            <el-button link @click="goToUserLogin">用户登录</el-button>
            <el-button link @click="goToAdminLogin">管理员登录</el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.doctor-login-container {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.doctor-login-wrapper {
  width: 90%;
  max-width: 1200px;
  height: 80vh;
  max-height: 650px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  display: flex;
  overflow: hidden;
}

.left-section {
  width: 45%;
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  padding: 60px 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.doctor-info {
  text-align: center;
  color: #ffffff;
}

.logo {
  margin-bottom: 30px;
  display: flex;
  justify-content: center;
}

.system-title {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 10px;
  letter-spacing: 2px;
}

.system-subtitle {
  font-size: 16px;
  opacity: 0.8;
  margin-bottom: 40px;
}

.divider {
  width: 60px;
  height: 3px;
  background: rgba(255, 255, 255, 0.6);
  margin: 0 auto 40px;
  border-radius: 2px;
}

.features {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.feature-item:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-4px);
}

.feature-item span {
  font-size: 14px;
  opacity: 0.95;
}

.right-section {
  width: 55%;
  padding: 60px 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-wrapper {
  width: 100%;
  max-width: 400px;
}

.form-header {
  margin-bottom: 40px;
}

.form-title {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 8px;
}

.form-desc {
  font-size: 14px;
  color: #909399;
}

.login-form {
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
  box-shadow: 0 0 0 1px #0077b6;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px rgba(0, 119, 182, 0.3);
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
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  border: none;
}

.submit-btn:hover {
  background: linear-gradient(135deg, #00b4d8 0%, #0077b6 100%);
}

.submit-btn:active {
  background: linear-gradient(135deg, #005f8a 0%, #0096c7 100%);
}

:deep(.el-button--primary.is-disabled) {
  background: linear-gradient(135deg, #90e0ef 0%, #caf0f8 100%);
  border-color: #90e0ef;
}

:deep(.el-form-item.is-error .el-input__wrapper) {
  box-shadow: 0 0 0 1px #f56c6c;
}

:deep(.el-form-item__error) {
  font-size: 13px;
  padding-top: 4px;
}

.login-tips {
  margin-top: 20px;
  padding: 12px;
  background: #fdf6ec;
  border-radius: 8px;
  border: 1px solid #faecd8;
}

.login-tips p {
  margin: 0;
  font-size: 13px;
  color: #e6a23c;
}

.login-tips p + p {
  margin-top: 4px;
}

.footer-links {
  margin-top: 20px;
  text-align: center;
}

.footer-links :deep(.el-button) {
  color: #909399;
  font-size: 14px;
}

.footer-links :deep(.el-button:hover) {
  color: #0077b6;
}

@media (max-width: 900px) {
  .doctor-login-wrapper {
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
  
  .system-title {
    font-size: 28px;
  }
  
  .system-subtitle {
    font-size: 14px;
  }
  
  .features {
    gap: 16px;
  }
  
  .feature-item {
    padding: 12px 10px;
  }
  
  .form-title {
    font-size: 24px;
  }
}
</style>
