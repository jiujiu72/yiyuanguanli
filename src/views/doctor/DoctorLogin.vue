<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  User, 
  Lock, 
  Document, 
  Collection, 
  Timer,
  UserFilled,
  InfoFilled,
  Setting
} from '@element-plus/icons-vue'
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
    callback(new Error('请输入医生姓名'))
  } else if (value.length < 2 || value.length > 20) {
    callback(new Error('医生姓名长度为2-20位字符'))
  } else {
    callback()
  }
}

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6 || value.length > 20) {
    callback(new Error('密码长度为6-20位字符'))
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
          ElMessage.success(`欢迎回来，${doctor.title} ${doctor.name}医生`)
          router.push('/doctor/appointments')
        } else {
          ElMessage.error('医生姓名或密码错误')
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
    <div class="background-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
    </div>
    
    <div class="doctor-login-wrapper">
      <div class="left-section">
        <div class="medical-icon">
          <el-icon :size="100" color="#ffffff">
            <UserFilled />
          </el-icon>
        </div>
        
        <h1 class="hospital-name">智慧医院</h1>
        <h2 class="department-name">医生工作平台</h2>
        
        <div class="divider"></div>
        
        <div class="medical-features">
          <div class="feature-card">
            <div class="feature-icon">
              <el-icon :size="28" color="#409eff">
                <Document />
              </el-icon>
            </div>
            <span class="feature-text">挂号管理</span>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">
              <el-icon :size="28" color="#67c23a">
                <Timer />
              </el-icon>
            </div>
            <span class="feature-text">排号管理</span>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">
              <el-icon :size="28" color="#e6a23c">
                <UserFilled />
              </el-icon>
            </div>
            <span class="feature-text">患者管理</span>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">
              <el-icon :size="28" color="#f56c6c">
                <Collection />
              </el-icon>
            </div>
            <span class="feature-text">病历管理</span>
          </div>
        </div>
        
        <div class="welcome-message">
          <p>专业、高效、便捷</p>
          <p>为医生提供一站式工作解决方案</p>
        </div>
      </div>
      
      <div class="right-section">
        <div class="login-card">
          <div class="card-header">
            <div class="card-icon">
              <el-icon :size="36" color="#409eff">
                <UserFilled />
              </el-icon>
            </div>
            <h2 class="card-title">医生专用登录</h2>
            <p class="card-subtitle">请使用医生账号登录系统</p>
          </div>
          
          <el-form
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            class="login-form"
            label-position="top"
          >
            <el-form-item prop="username">
              <label class="form-label">
                <el-icon><User /></el-icon>
                医生姓名
              </label>
              <el-input
                v-model="loginForm.username"
                placeholder="请输入您的姓名"
                size="large"
                class="custom-input"
              >
                <template #prefix>
                  <el-icon class="input-icon">
                    <User />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>
            
            <el-form-item prop="password">
              <label class="form-label">
                <el-icon><Lock /></el-icon>
                登录密码
              </label>
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入您的密码"
                show-password
                size="large"
                class="custom-input"
                @keyup.enter="handleLogin"
              >
                <template #prefix>
                  <el-icon class="input-icon">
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
                class="login-btn"
                size="large"
                @click="handleLogin"
              >
                <el-icon><UserFilled /></el-icon>
                进入医生工作台
              </el-button>
            </el-form-item>
          </el-form>
          
          <div class="test-account-info">
            <div class="info-header">
              <el-icon :size="16" color="#409eff"><InfoFilled /></el-icon>
              <span>测试账号信息</span>
            </div>
            <div class="info-content">
              <p><strong>医生姓名：</strong>张明、李华、王刚、陈静、刘芳、赵伟</p>
              <p><strong>默认密码：</strong>doctor123</p>
            </div>
          </div>
          
          <div class="login-footer">
            <div class="footer-links">
              <el-button link @click="goToUserLogin">
                <el-icon><User /></el-icon>
                用户登录入口
              </el-button>
              <el-button link @click="goToAdminLogin">
                <el-icon><Setting /></el-icon>
                管理员登录入口
              </el-button>
            </div>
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  position: relative;
}

.background-decoration {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 6s ease-in-out infinite;
}

.circle-1 {
  width: 300px;
  height: 300px;
  top: -50px;
  right: -50px;
  animation-delay: 0s;
}

.circle-2 {
  width: 200px;
  height: 200px;
  bottom: 100px;
  left: 100px;
  animation-delay: 2s;
}

.circle-3 {
  width: 150px;
  height: 150px;
  top: 200px;
  left: 50px;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
}

.doctor-login-wrapper {
  width: 90%;
  max-width: 1200px;
  height: 85vh;
  max-height: 700px;
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.3);
  display: flex;
  overflow: hidden;
  position: relative;
  z-index: 1;
}

.left-section {
  width: 45%;
  background: linear-gradient(180deg, #409eff 0%, #667eea 100%);
  padding: 60px 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.left-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="1" fill="rgba(255,255,255,0.1)"/></svg>');
  opacity: 0.5;
  pointer-events: none;
}

.medical-icon {
  margin-bottom: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 140px;
  height: 140px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
  position: relative;
}

.medical-icon .el-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.02);
  }
}

.hospital-name {
  font-size: 42px;
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 10px 0;
  letter-spacing: 4px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.department-name {
  font-size: 20px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 30px 0;
  letter-spacing: 2px;
}

.divider {
  width: 80px;
  height: 4px;
  background: rgba(255, 255, 255, 0.6);
  margin: 0 auto 40px;
  border-radius: 2px;
}

.medical-features {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 40px;
}

.feature-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px 16px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.feature-card:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.feature-icon {
  width: 60px;
  height: 60px;
  background: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
  position: relative;
}

.feature-icon .el-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
}

.feature-text {
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
  letter-spacing: 1px;
}

.welcome-message {
  text-align: center;
  color: rgba(255, 255, 255, 0.8);
}

.welcome-message p {
  margin: 5px 0;
  font-size: 14px;
  letter-spacing: 1px;
}

.welcome-message p:first-child {
  font-weight: 600;
  font-size: 16px;
}

.right-section {
  width: 55%;
  padding: 40px 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.card-header {
  text-align: center;
  margin-bottom: 40px;
}

.card-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #409eff 0%, #667eea 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  box-shadow: 0 4px 15px rgba(64, 158, 255, 0.3);
  position: relative;
}

.card-icon .el-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
}

.card-title {
  font-size: 26px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 8px 0;
}

.card-subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.login-form {
  width: 100%;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 10px;
}

.custom-input {
  --el-input-bg-color: #f8fafc;
  --el-input-border-color: #e4e7ed;
  --el-input-hover-border-color: #409eff;
  --el-input-focus-border-color: #409eff;
}

:deep(.custom-input .el-input__wrapper) {
  border-radius: 10px;
  padding: 14px 16px;
  background: #f8fafc;
  border: 1px solid #e4e7ed;
  box-shadow: none;
  transition: all 0.3s ease;
}

:deep(.custom-input .el-input__wrapper:hover) {
  border-color: #409eff;
  background: #ffffff;
}

:deep(.custom-input .el-input__wrapper.is-focus) {
  border-color: #409eff;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.1);
}

:deep(.custom-input .el-input__inner) {
  font-size: 15px;
  color: #303133;
}

.input-icon {
  color: #c0c4cc;
  transition: color 0.3s ease;
}

:deep(.custom-input:focus-within .input-icon) {
  color: #409eff;
}

.login-btn {
  width: 100%;
  height: 52px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 2px;
  margin-top: 20px;
  background: linear-gradient(135deg, #409eff 0%, #667eea 100%);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(64, 158, 255, 0.3);
}

.login-btn:hover {
  background: linear-gradient(135deg, #667eea 0%, #409eff 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
}

.login-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 10px rgba(64, 158, 255, 0.3);
}

:deep(.login-btn.is-loading) {
  background: linear-gradient(135deg, #90caf9 0%, #bbdefb 100%);
  box-shadow: none;
}

.test-account-info {
  margin-top: 30px;
  padding: 16px;
  background: #ecf5ff;
  border-radius: 10px;
  border: 1px solid #b3d8ff;
}

.info-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #409eff;
}

.info-content p {
  margin: 6px 0;
  font-size: 13px;
  color: #606266;
  line-height: 1.6;
}

.info-content strong {
  color: #303133;
}

.login-footer {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.footer-links {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.footer-links :deep(.el-button) {
  color: #909399;
  font-size: 13px;
  padding: 8px 12px;
  transition: all 0.3s ease;
}

.footer-links :deep(.el-button:hover) {
  color: #409eff;
  background: #ecf5ff;
  border-radius: 6px;
}

@media (max-width: 1024px) {
  .doctor-login-wrapper {
    flex-direction: column;
    height: auto;
    max-height: none;
    margin: 20px;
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
    font-size: 32px;
  }
  
  .department-name {
    font-size: 16px;
  }
  
  .medical-features {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  
  .feature-card {
    padding: 16px 12px;
  }
  
  .login-card {
    padding: 30px 20px;
  }
}

@media (max-width: 600px) {
  .medical-features {
    grid-template-columns: 1fr;
  }
  
  .footer-links {
    flex-direction: column;
    gap: 10px;
  }
}
</style>
