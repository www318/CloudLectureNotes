<template>
  <div class="phone-bind-container">
    <!-- 左侧插图区域 -->
    <div class="bind-illustration">
      <div class="illustration-content">
        <div class="brand-container">
          <div class="brand-name">云讲义</div>
          <div class="brand-slogan">赋能高效教学，助力知识沉淀</div>
        </div>
        <div class="illustration-items">
          <div class="illustration-item phone-icon">
            <div class="phone-outline">
              <div class="phone-screen">
                <div class="screen-content">
                  <div class="screen-dot"></div>
                  <div class="screen-line"></div>
                  <div class="screen-line"></div>
                  <div class="screen-line"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 右侧表单区域 -->
    <div class="bind-form-wrapper">
      <h2 class="bind-title">绑定手机号</h2>
      <p class="bind-subtitle">为了保障您的账号安全，请绑定您的手机号</p>
      
      <el-form
        ref="bindFormRef"
        :model="bindForm"
        :rules="bindRules"
        class="bind-form"
      >
        <el-form-item prop="phone">
          <el-input
            v-model="bindForm.phone"
            placeholder="请输入手机号"
            prefix-icon="Phone"
            size="large"
            autocomplete="off"
            class="custom-input"
          />
        </el-form-item>
        
        <el-form-item prop="code">
          <el-row :gutter="10">
            <el-col :span="17">
              <el-input
                v-model="bindForm.code"
                placeholder="请输入验证码"
                prefix-icon="ChatLineSquare"
                size="large"
                class="custom-input"
              />
            </el-col>
            <el-col :span="7">
              <el-button 
                type="primary" 
                size="large" 
                class="get-code-btn"
                :disabled="countdown > 0"
                @click="getVerificationCode"
              >
                {{ countdown > 0 ? `${countdown}秒后重发` : '获取验证码' }}
              </el-button>
            </el-col>
          </el-row>
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="bind-btn"
            @click="handleBind"
            :loading="loading"
          >
            完成绑定
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '../../store/modules/auth'

const router = useRouter()
const bindFormRef = ref(null)
const loading = ref(false)
const countdown = ref(0)
const authStore = useAuthStore()

// 绑定表单
const bindForm = reactive({
  phone: '',
  code: ''
})

// 绑定表单验证规则
const bindRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { pattern: /^\d{6}$/, message: '验证码必须为6位数字', trigger: 'blur' }
  ]
}

// 获取验证码
const getVerificationCode = () => {
  // 验证手机号
  if (!bindForm.phone) {
    ElMessage.warning('请先输入手机号')
    return
  }
  
  // 验证手机号格式
  const phoneRegex = /^1[3-9]\d{9}$/
  if (!phoneRegex.test(bindForm.phone)) {
    ElMessage.warning('请输入有效的手机号')
    return
  }
  
  // 模拟发送验证码
  ElMessage.success('验证码已发送，请注意查收')
  
  // 开始倒计时
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

// 处理绑定
const handleBind = () => {
  bindFormRef.value.validate((valid) => {
    if (valid) {
      loading.value = true
      
      // 模拟绑定请求
      setTimeout(() => {
        // 更新用户信息，标记已绑定手机号
        authStore.updateUserInfo({
          phone: bindForm.phone,
          phoneBound: true
        })
        
        ElMessage.success('手机号绑定成功')
        loading.value = false
        
        // 跳转到首页
        router.push('/dashboard')
      }, 1500)
    }
  })
}
</script>

<style scoped>
.phone-bind-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  height: 100vh;
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  padding: 0 5%;
  position: relative;
  overflow: hidden;
  
  /* 添加现代化背景装饰 */
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -20%;
    width: 140%;
    height: 200%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
    animation: rotate 30s linear infinite;
    z-index: 0;
  }
  
  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 120%;
    height: 120%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.05) 0%, transparent 60%);
    z-index: 0;
  }
  
  /* 确保在小屏幕上居中显示 */
  @media (max-width: 992px) {
    justify-content: center;
    padding: 0 20px;
  }
}

/* 插图区域 */
.bind-illustration {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  position: relative;
  padding: 0 50px 0 0;
  overflow: hidden;
  z-index: 1;
  
  /* 在小屏幕上隐藏插图，专注于表单 */
  @media (max-width: 992px) {
    display: none;
  }
}

.illustration-content {
  position: relative;
  width: 100%;
  height: 450px;
  max-width: 550px;
  z-index: 1;
  animation: fadeInLeft 0.8s ease-out 0.2s both;
}

.brand-container {
  position: relative;
  z-index: 2;
  text-align: center;
  margin-bottom: 60px;
  animation: fadeInDown 0.8s ease-out 0.2s both;
}

.brand-name {
  font-size: 64px;
  font-weight: 800;
  color: white;
  letter-spacing: 4px;
  margin-bottom: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.8) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.brand-slogan {
  font-size: 22px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.95);
  letter-spacing: 1.5px;
  line-height: 1.8;
  animation: fadeInUp 0.8s ease-out 0.6s both;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.7) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  backdrop-filter: blur(10px);
}

.illustration-items {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 40px;
}

/* 手机图标样式 */
.illustration-item.phone-icon {
  animation: float 3s ease-in-out infinite;
}

.phone-outline {
  width: 180px;
  height: 360px;
  background-color: white;
  border-radius: 32px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  transform: rotate(5deg);
}

.phone-screen {
  width: 160px;
  height: 300px;
  background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
  border-radius: 20px;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.screen-content {
  width: 120px;
  height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.screen-dot {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 24px;
  animation: pulse 2s ease-in-out infinite;
}

.screen-line {
  width: 100%;
  height: 8px;
  background-color: #d9d9d9;
  border-radius: 4px;
  animation: wave 1.5s ease-in-out infinite;
}

.screen-line:nth-child(2) {
  animation-delay: 0.2s;
}

.screen-line:nth-child(3) {
  animation-delay: 0.4s;
}

.screen-line:nth-child(4) {
  animation-delay: 0.6s;
}

/* 表单区域 */
.bind-form-wrapper {
  background: rgba(255, 255, 255, 0.98);
  padding: 60px;
  border-radius: 32px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 480px;
  backdrop-filter: blur(40px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 10;
  position: relative;
  animation: slideInRight 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.5s both;
  border: 1px solid rgba(255, 255, 255, 0.3);
  margin-left: 20px;
  
  /* 响应式调整 */
  @media (max-width: 992px) {
    max-width: 500px;
    margin-left: 0;
    padding: 50px;
  }
  
  @media (max-width: 480px) {
    padding: 40px 24px;
    border-radius: 24px;
  }
}

.bind-form-wrapper:hover {
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.bind-title {
  font-size: 32px;
  font-weight: 700;
  text-align: center;
  margin-bottom: 12px;
  color: #1890ff;
  animation: fadeInDown 0.8s ease-out 0.5s both;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  letter-spacing: 0.5px;
  position: relative;
  
  /* 添加现代感装饰线 */
  &::after {
    content: '';
    display: block;
    width: 60px;
    height: 3px;
    background: #1890ff;
    margin: 16px auto 0;
    border-radius: 2px;
  }
}

.bind-subtitle {
  text-align: center;
  color: #666;
  font-size: 16px;
  margin-bottom: 40px;
  animation: fadeInUp 0.8s ease-out 0.7s both;
}

.bind-form {
  width: 100%;
}

/* 调整Element Plus表单项间距 */
.bind-form .el-form-item {
  margin-bottom: 25px;
  animation: fadeInUp 0.5s ease-out;
}

.bind-form .el-form-item:nth-child(1) {
  animation-delay: 0.3s;
  animation-fill-mode: both;
}

.bind-form .el-form-item:nth-child(2) {
  animation-delay: 0.4s;
  animation-fill-mode: both;
}

.bind-form .el-form-item:nth-child(3) {
  animation-delay: 0.5s;
  animation-fill-mode: both;
}

/* 自定义输入框 */
.custom-input {
  border-radius: 20px;
  border: 2px solid #f0f0f0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  height: 56px;
  font-size: 16px;
  background-color: rgba(255, 255, 255, 0.95);
  animation: fadeIn 0.5s ease-out;
  box-shadow: inset 0 3px 6px rgba(0, 0, 0, 0.06);
  overflow: hidden;
  position: relative;
}

.custom-input::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(24, 144, 255, 0.1), transparent);
  transition: left 0.6s ease;
}

.custom-input:focus {
  border-color: #1890ff;
  background-color: white;
  box-shadow: 0 0 0 6px rgba(24, 144, 255, 0.15);
  transform: translateY(-2px);
  box-shadow: 
    inset 0 1px 3px rgba(0, 0, 0, 0.1),
    0 4px 12px rgba(24, 144, 255, 0.15);
}

.custom-input:focus::before {
  left: 100%;
}

/* 输入框占位符样式 */
:deep(.el-input__inner::placeholder) {
  color: #c0c4cc;
  font-size: 15px;
  transition: all 0.3s ease;
}

:deep(.el-input:focus .el-input__inner::placeholder) {
  color: #a0a4ac;
  transform: translateY(-2px);
}

/* 输入框前缀图标样式 */
:deep(.el-input__prefix) {
  color: #909399;
  font-size: 20px;
  transition: all 0.3s ease;
  margin-right: 12px;
}

.custom-input:focus :deep(.el-input__prefix) {
  color: #1890ff;
  transform: scale(1.1);
}

/* 密码可见性切换按钮 */
:deep(.el-input__icon) {
  color: #909399;
  transition: all 0.3s ease;
  font-size: 18px;
}

:deep(.el-input__icon:hover) {
  color: #1890ff;
  transform: scale(1.1);
}

/* 绑定按钮 */
.bind-btn {
  width: 100%;
  height: 56px;
  font-size: 18px;
  font-weight: 600;
  border-radius: 16px;
  background: #1890ff;
  border: none;
  transition: all 0.3s ease;
  color: white;
  margin-top: 16px;
  animation: fadeInUp 0.5s ease-out 0.7s both;
  box-shadow: 0 4px 16px rgba(24, 144, 255, 0.2);
}

.bind-btn:hover {
  background: #40a9ff;
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(24, 144, 255, 0.3);
}

.bind-btn:active {
  background: #096dd9;
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.2);
}

/* 获取验证码按钮 */
.get-code-btn {
  width: 100%;
  height: 56px;
  font-size: 14px;
  font-weight: 500;
  border-radius: 16px;
  background: #1890ff;
  border: none;
  transition: all 0.3s ease;
  color: white;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.2);
}

.get-code-btn:hover:not(:disabled) {
  background: #40a9ff;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(24, 144, 255, 0.3);
}

.get-code-btn:active:not(:disabled) {
  background: #096dd9;
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.2);
}

.get-code-btn:disabled {
  background: #d9d9d9;
  color: #fff;
  cursor: not-allowed;
  box-shadow: none;
}

/* 动画定义 */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInLeft {
  from {
    opacity: 0;
    transform: translateX(-30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(5deg);
  }
  50% {
    transform: translateY(-10px) rotate(5deg);
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

@keyframes wave {
  0%, 100% {
    transform: scaleX(1);
  }
  50% {
    transform: scaleX(0.6);
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>