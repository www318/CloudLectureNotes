<template>
  <div class="login-container">
    <!-- 左侧插图区域 -->
    <div class="login-illustration">
      <div class="illustration-content">
        <!-- 品牌名称和副标题 -->
        <div class="brand-container">
          <div class="brand-name">云讲义</div>
          <div class="brand-slogan">赋能高效教学，助力知识沉淀</div>
        </div>
        <div class="illustration-items">
          <!-- 核心元素 -->
          <div class="illustration-item laptop">
            <div class="laptop-base"></div>
            <div class="laptop-screen">
              <div class="screen-content"></div>
            </div>
          </div>
          
          <!-- 3本书籍 -->
          <div class="illustration-item book book-1">
            <div class="book-spine"></div>
            <div class="book-cover"></div>
          </div>
          <div class="illustration-item book book-2">
            <div class="book-spine"></div>
            <div class="book-cover"></div>
          </div>
          
          <!-- 基础文档和卡片 -->
          <div class="illustration-item document">
            <div class="document-header"></div>
            <div class="document-content"></div>
          </div>
          <div class="illustration-item card">
            <div class="card-header"></div>
            <div class="card-content"></div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 右侧表单区域 -->
    <div class="login-form-wrapper">
      <!-- 表单标题 -->
      <h2 class="login-title">{{ activeTab === 'login' ? '登录' : '注册' }}</h2>
      
      <!-- 登录表单 -->
      <el-form
        v-if="activeTab === 'login'"
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
      >
        <el-form-item prop="identifier">
          <el-input
            v-model="loginForm.identifier"
            placeholder="学号/手机号"
            prefix-icon="User"
            size="large"
            autocomplete="off"
            class="custom-input"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="密码"
            prefix-icon="Lock"
            size="large"
            show-password
            autocomplete="new-password"
            class="custom-input"
          />
        </el-form-item>
        
        <el-form-item prop="role" label="登录角色" class="role-selector">
          <el-radio-group v-model="loginForm.role" size="large" class="role-radio-group">
            <el-radio-button value="student" class="role-radio">学生</el-radio-button>
            <el-radio-button value="teacher" class="role-radio">教师</el-radio-button>
            <el-radio-button value="admin" class="role-radio">管理员</el-radio-button>
          </el-radio-group>
        </el-form-item>
        
        <div class="input-tips">
          <span @click="activeTab = 'register'">用户注册</span>
        </div>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="login-btn"
            @click="handleLogin"
            :loading="loading"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
      
      <!-- 注册表单 -->
      <el-form
        v-if="activeTab === 'register'"
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        class="login-form"
      >
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="学号"
            prefix-icon="User"
            size="large"
            autocomplete="off"
            class="custom-input"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="密码"
            prefix-icon="Lock"
            size="large"
            show-password
            autocomplete="new-password"
            class="custom-input"
          />
        </el-form-item>
        
        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="确认密码"
            prefix-icon="Lock"
            size="large"
            show-password
            autocomplete="new-password"
            class="custom-input"
          />
        </el-form-item>
        
        <el-form-item prop="phone">
          <el-input
            v-model="registerForm.phone"
            placeholder="手机号"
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
                v-model="registerForm.code"
                placeholder="验证码"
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
        
        <el-form-item prop="role" label="注册角色" class="role-selector">
          <el-radio-group v-model="registerForm.role" size="large" class="role-radio-group">
            <el-radio-button value="student" class="role-radio">学生</el-radio-button>
            <el-radio-button value="teacher" class="role-radio">教师</el-radio-button>
          </el-radio-group>
        </el-form-item>
        
        <div class="input-tips">
          <span @click="activeTab = 'login'">已有账号？立即登录</span>
        </div>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="login-btn"
            @click="handleRegister"
            :loading="loading"
          >
            注册
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '../../store/modules/auth'
import request from '../../utils/request'

const router = useRouter()
const loginFormRef = ref(null)
const registerFormRef = ref(null)
const loading = ref(false)
const authStore = useAuthStore()

// 当前激活的选项卡
const activeTab = ref('login')

// 登录表单
const loginForm = reactive({
  identifier: '',
  password: '',
  role: 'student', // 默认学生角色
  remember: false
})

// 注册表单
const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  phone: '',
  code: '',
  role: 'student', // 默认学生角色
})

// 验证码倒计时
const countdown = ref(0)



// 登录表单验证规则
const loginRules = {
  identifier: [
    { required: true, message: '请输入学号/手机号', trigger: 'blur' },
    { validator: (rule, value, callback) => {
        // 检查是否为手机号（11位数字，以1开头）或学号（纯数字，6-20位）
        const phoneRegex = /^1[3-9]\d{9}$/
        const studentIdRegex = /^\d{6,20}$/
        if (phoneRegex.test(value) || studentIdRegex.test(value)) {
          callback()
        } else {
          callback(new Error('请输入有效的学号或手机号'))
        }
      }, trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于 6 个字符', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择登录角色', trigger: 'change' }
  ]
}

// 注册表单验证规则
const registerRules = {
  username: [
    { required: true, message: '请输入学号', trigger: 'blur' },
    { pattern: /^[0-9]+$/, message: '学号只能包含数字', trigger: 'blur' },
    { min: 6, max: 20, message: '学号长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于 6 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      }, trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { pattern: /^\d{6}$/, message: '验证码必须为6位数字', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择注册角色', trigger: 'change' }
  ]
}

// 登录方法
const handleLogin = async () => {
  loginFormRef.value.validate((valid) => {
    if (valid) {
      loading.value = true
      
      // 调用真实的登录API
      request.post('/auth/login', {
        identifier: loginForm.identifier,
        password: loginForm.password,
        role: loginForm.role
      })
      .then(async data => {
        if (data && data.token) {
          // 登录成功，保存token和用户信息
          const token = data.token
          
          // 更新状态管理
          authStore.setToken(token)
          await authStore.initUserInfo()
          
          ElMessage.success('登录成功')
          loading.value = false
          
          // 根据角色跳转到不同页面
          const roleRedirectMap = {
            student: '/student/lectures',
            teacher: '/teacher/dashboard',
            admin: '/admin/dashboard'
          }
          router.push(roleRedirectMap[loginForm.role])
        } else {
          ElMessage.error('登录失败')
          loading.value = false
        }
      })
      .catch(error => {
        console.error('登录请求失败:', error)
        // 错误处理已在request拦截器中完成
        loading.value = false
      })
    }
  })
}


// 获取验证码
const getVerificationCode = () => {
  // 验证手机号
  if (!registerForm.phone) {
    ElMessage.warning('请先输入手机号')
    return
  }
  
  // 验证手机号格式
  const phoneRegex = /^1[3-9]\d{9}$/
  if (!phoneRegex.test(registerForm.phone)) {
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

// 显示手机号绑定弹窗
const showPhoneBindDialog = () => {
  // 由于模板字符串中使用Vue指令会导致语法错误，我们简化实现
  ElMessageBox.confirm(
    '为了保障您的账号安全，需要绑定手机号才能继续操作',
    '绑定手机号',
    {
      confirmButtonText: '去绑定',
      cancelButtonText: '取消',
      type: 'warning',
      closeOnClickModal: false,
      closeOnPressEscape: false
    }
  ).then(() => {
    // 跳转到手机号绑定页面
    router.push('/phone-bind')
  }).catch(() => {
    // 用户取消绑定，强制退出登录
    authStore.logout()
    router.push('/login')
  })
}



// 注册方法
const handleRegister = () => {
  registerFormRef.value.validate((valid) => {
    if (valid) {
      loading.value = true
      
      // 模拟注册请求
      setTimeout(() => {
        ElMessage.success('注册成功，请登录')
        loading.value = false
        activeTab.value = 'login' // 注册成功后切换到登录页
        // 重置表单
        registerForm.phone = ''
        registerForm.code = ''
        countdown.value = 0
      }, 1500)
    }
  })
}
</script>

<style scoped>
.login-container {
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
.login-illustration {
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

/* 背景装饰元素 */
.login-illustration::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -20%;
  width: 60%;
  height: 200%;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  z-index: 0;
  animation: rotate 20s linear infinite;
}

.login-illustration::after {
  content: '';
  position: absolute;
  bottom: -30%;
  right: -10%;
  width: 40%;
  height: 120%;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 50%;
  z-index: 0;
  animation: rotate 15s linear infinite reverse;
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

/* 新增浮动动画 */
@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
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

/* 卡片样式 */
.illustration-item.card {
  position: absolute;
  top: 40px;
  left: 80px;
  width: 100px;
  height: 120px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: rotate(-10deg);
  z-index: 2;
}

.card-header {
  width: 100%;
  height: 20px;
  background-color: #ff4d4f;
  border-radius: 8px 8px 0 0;
}

.card-content {
  padding: 10px;
}

.card-content::before,
.card-content::after {
  content: '';
  display: block;
  width: 100%;
  height: 6px;
  background-color: #e8e8e8;
  margin-bottom: 10px;
  border-radius: 3px;
}

.card-content::after {
  width: 70%;
}

/* 文档样式 */
.illustration-item.document {
  position: absolute;
  top: 60px;
  right: 80px;
  width: 80px;
  height: 100px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: rotate(15deg);
  z-index: 1;
}

.document-header {
  width: 100%;
  height: 15px;
  background-color: #e8e8e8;
  border-radius: 8px 8px 0 0;
}

.document-content {
  padding: 10px;
}

.document-content::before,
.document-content::after {
  content: '';
  display: block;
  width: 100%;
  height: 4px;
  background-color: #e8e8e8;
  margin-bottom: 8px;
  border-radius: 2px;
}

.document-content::after {
  width: 50%;
}

/* 笔记本电脑样式 */
.illustration-item.laptop {
  position: absolute;
  bottom: 20px;
  width: 180px;
  height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 3;
}

.laptop-base {
  width: 100%;
  height: 10px;
  background-color: #e8e8e8;
  border-radius: 0 0 8px 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.laptop-screen {
  width: 95%;
  height: 100px;
  background-color: white;
  border-radius: 8px 8px 0 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: center;
  align-items: center;
}

.screen-content {
  width: 80%;
  height: 70%;
  background-color: #e8e8e8;
  border-radius: 4px;
  position: relative;
}

.screen-content::before,
.screen-content::after {
  content: '';
  display: block;
  position: absolute;
  left: 10px;
  width: calc(100% - 20px);
  height: 8px;
  background-color: white;
  border-radius: 4px;
}

.screen-content::before {
  top: 10px;
}

.screen-content::after {
  top: 25px;
  width: 60%;
}

/* 登录表单区域 */
.login-form-wrapper {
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

.login-form-wrapper:hover {
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

/* 新增从左侧淡入动画 */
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

.login-title {
  font-size: 32px;
  font-weight: 700;
  text-align: center;
  margin-bottom: 40px;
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
  
  @media (max-width: 480px) {
    font-size: 28px;
    margin-bottom: 32px;
  }
}

.login-form {
  width: 100%;
}

/* 调整Element Plus表单项间距 */
.login-form .el-form-item {
  margin-bottom: 25px;
  animation: fadeInUp 0.5s ease-out;
}

.login-form .el-form-item:nth-child(1) {
  animation-delay: 0.3s;
  animation-fill-mode: both;
}

.login-form .el-form-item:nth-child(2) {
  animation-delay: 0.4s;
  animation-fill-mode: both;
}

.login-form .el-form-item:nth-child(3) {
  animation-delay: 0.5s;
  animation-fill-mode: both;
}

.login-form .el-form-item:nth-child(4) {
  animation-delay: 0.6s;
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

/* 输入框占位符样式 */
:deep(.el-input__inner::placeholder) {
  color: #bfbfbf;
  font-size: 14px;
}

/* 输入框前缀图标样式 */
:deep(.el-input__prefix) {
  color: #909399;
  font-size: 18px;
  transition: color 0.3s ease;
}

.custom-input:focus :deep(.el-input__prefix) {
  color: #1890ff;
}

/* 输入提示 */
.input-tips {
  text-align: right;
  margin-top: -15px;
  margin-bottom: 30px;
  animation: fadeIn 0.5s ease-out 0.5s both;
}

.input-tips span {
  font-size: 13px;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
}

.input-tips span:hover {
  color: #1890ff;
  text-decoration: underline;
  transform: scale(1.05);
}

/* 角色选择器样式 */
.role-selector {
  margin-bottom: 24px;
}

.role-selector .el-form-item__label {
  color: #666;
  font-weight: 500;
  font-size: 15px;
  margin-bottom: 12px;
  display: block;
  text-align: center;
}

.role-radio-group {
  display: flex;
  justify-content: center;
  gap: 12px;
  width: 100%;
}

.role-radio {
  flex: 1;
  text-align: center;
  font-size: 15px;
  font-weight: 500;
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.role-radio .el-radio-button__inner {
  border-radius: 12px;
  padding: 12px 0;
  height: auto;
  line-height: 1.5;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 2px solid #e8e8e8;
  background-color: rgba(255, 255, 255, 0.9);
  color: #666;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.role-radio .el-radio-button__inner:hover {
  border-color: #1890ff;
  background-color: rgba(236, 245, 255, 0.8);
  color: #1890ff;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
}

.role-radio.is-active .el-radio-button__inner {
  border-color: #1890ff;
  background: #1890ff;
  color: white;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.2);
  transform: translateY(-1px);
}

/* 移除按钮之间的边框重叠 */
:deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  box-shadow: none;
}

:deep(.el-radio-button--default.is-active:not(:first-child):before) {
  background-color: transparent;
  width: 0;
}

.role-radio.is-active .el-radio-button__inner:hover {
  background: #40a9ff;
  border-color: #1890ff;
}

/* 登录按钮 */
.login-btn {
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

/* 获取验证码按钮 */
.get-code-btn {
  width: 100%;
  height: 52px;
  font-size: 14px;
  font-weight: 500;
  border-radius: 16px;
  background: #1890ff;
  border: none;
  transition: all 0.3s ease;
  color: white;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.2);
}

.get-code-btn:hover {
  background: #40a9ff;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(24, 144, 255, 0.3);
}

.get-code-btn:active {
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

.get-code-btn:disabled:hover {
  background: #d9d9d9;
  transform: none;
  box-shadow: none;
}

.login-btn:hover {
  background: #40a9ff;
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(24, 144, 255, 0.3);
}

.login-btn:active {
  background: #096dd9;
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.2);
}

.login-btn:loading {
  background: #40a9ff;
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

/* 品牌名称动画 - 移除发光和脉冲效果 */
.brand-name {
  animation: fadeInDown 0.8s ease-out;
}

/* 插图元素动画 */
.illustration-item {
  animation: float 3s ease-in-out infinite;
}

.illustration-item.card {
  animation-delay: 0s;
}

.illustration-item.document {
  animation-delay: 1s;
}

.illustration-item.laptop {
  animation-delay: 2s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-10px) rotate(2deg);
  }
}

/* 背景装饰动画 */
.login-illustration::before {
  animation: rotate 20s linear infinite;
}

.login-illustration::after {
  animation: rotate 15s linear infinite reverse;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 新增书籍样式 */
.illustration-item.book {
  position: absolute;
  width: 80px;
  height: 100px;
  background-color: white;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 2;
  transform-style: preserve-3d;
}

.book-spine {
  position: absolute;
  top: 0;
  left: 0;
  width: 12px;
  height: 100%;
  background: linear-gradient(180deg, #ff4d4f 0%, #ff7875 100%);
  border-radius: 4px 0 0 4px;
  transform-origin: left center;
  transform: rotateY(-90deg);
  z-index: 1;
}

.book-cover {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%);
  border-radius: 4px;
  z-index: 2;
  overflow: hidden;
}

.book-cover::before {
  content: '';
  display: block;
  width: 60%;
  height: 20px;
  background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  margin: 15px auto 10px;
  border-radius: 2px;
}

.book-cover::after {
  content: '';
  display: block;
  width: 80%;
  height: 8px;
  background-color: #d9d9d9;
  margin: 10px auto;
  border-radius: 2px;
  box-shadow: 0 12px 0 #d9d9d9, 0 24px 0 #d9d9d9;
}

/* 书籍定位和布局 - 3本书美观分布，确保无重叠 */

.book-1 {
  bottom: 50px;
  right: 40px;
  transform: rotate(-15deg) scale(1.1);
  /* 精确尺寸 */
  width: 80px;
  height: 110px;
  z-index: 3;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.book-1 .book-spine {
  background: linear-gradient(180deg, #52c41a 0%, #73d13d 100%);
}

.book-2 {
  top: 120px;
  right: 180px;
  transform: rotate(5deg) scale(1.0);
  /* 精确尺寸 */
  width: 70px;
  height: 95px;
  z-index: 3;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.book-2 .book-spine {
  background: linear-gradient(180deg, #faad14 0%, #ffc53d 100%);
}

/* 优化书籍封面样式 */
.book-cover {
  background: linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%);
  border-radius: 0 4px 4px 0;
  position: relative;
  overflow: hidden;
}

.book-cover::before {
  content: '';
  position: absolute;
  top: 10px;
  left: 10px;
  right: 10px;
  height: 25px;
  background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  border-radius: 3px;
}

.book-cover::after {
  content: '';
  position: absolute;
  top: 50px;
  left: 15px;
  right: 15px;
  height: 8px;
  background-color: #d9d9d9;
  border-radius: 2px;
  box-shadow: 0 15px 0 #d9d9d9, 0 30px 0 #d9d9d9;
}

/* 调整核心元素布局 - 与书籍协调美观 */
.card {
  top: 200px;
  left: 50px;
  transform: rotate(-8deg) scale(1.1);
  z-index: 2;
  /* 精确尺寸 */
  width: 95px;
  height: 115px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.document {
  top: 80px;
  right: 120px;
  transform: rotate(15deg) scale(1.05);
  z-index: 2;
  /* 精确尺寸 */
  width: 85px;
  height: 105px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.document .document-header {
  background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
}

.laptop {
  bottom: 60px;
  left: 50%;
  transform: translateX(-50%) scale(1.2);
  z-index: 4;
  /* 精确尺寸 */
  width: 200px;
  height: 130px;
  /* 确保居中且不与其他元素重叠 */
  margin: 0;
  position: absolute;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.3);
}

.laptop-screen {
  background: linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%);
}

.screen-content {
  background: linear-gradient(135deg, #e8e8e8 0%, #d9d9d9 100%);
}

/* 响应式设计 */
@media (max-width: 992px) {
  .login-illustration {
    display: none;
  }
  
  .login-form-wrapper {
    max-width: 420px;
  }
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-form-wrapper {
    padding: 24px;
  }
  
  .login-title {
    font-size: 20px;
  }
}

/* 手机号绑定弹窗样式 */
.phone-bind-dialog {
  width: 100%;
  max-width: 400px;
}

.phone-bind-dialog .form-item {
  margin-bottom: 15px;
}

.phone-bind-dialog label {
  font-size: 14px;
  color: #303133;
}

.phone-bind-dialog .el-input {
  width: 100%;
}

.phone-bind-dialog .el-button {
  white-space: nowrap;
  min-width: 120px;
}

</style>