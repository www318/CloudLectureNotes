<template>
  <div class="user-profile">
    <!-- 个人资料卡片 -->
    <el-card class="profile-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <h3 class="header-title">个人资料</h3>
          <p class="header-subtitle">更新您的个人信息，让我们更好地为您服务</p>
        </div>
      </template>
      <div class="profile-content">
        <!-- 头像上传区域 -->
        <div class="avatar-section">
          <el-upload
            class="avatar-uploader"
            action="#"
            :show-file-list="false"
            :on-change="handleAvatarChange"
            :before-upload="beforeAvatarUpload"
          >
            <el-avatar :size="120" class="user-avatar">
              {{ userInitial }}
            </el-avatar>
            <div class="avatar-upload-text">
              <el-icon class="upload-icon"><Camera /></el-icon>
              <span>更换头像</span>
            </div>
          </el-upload>
        </div>
        
        <!-- 表单区域 -->
        <el-form :model="userInfo" class="profile-form" label-position="top">
          <el-row :gutter="24">
            <el-col :xs="24" :sm="12">
              <el-form-item label="用户名" class="form-item">
                <el-input v-model="userInfo.username" disabled class="form-input" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item label="姓名" class="form-item">
                <el-input v-model="userInfo.name" class="form-input" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :xs="24" :sm="12">
              <el-form-item label="手机号" class="form-item">
                <el-input v-model="userInfo.phone" class="form-input" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item label="邮箱" class="form-item">
                <el-input v-model="userInfo.email" class="form-input" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :xs="24" :sm="12">
              <el-form-item label="角色" class="form-item">
                <el-input v-model="userInfo.role" disabled class="form-input" />
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="12">
              <el-form-item label="注册时间" class="form-item">
                <el-input v-model="userInfo.registerTime" disabled class="form-input" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item class="form-actions">
            <el-button type="primary" @click="saveProfile" class="action-btn primary-btn">
              <el-icon class="btn-icon"><Check /></el-icon>
              保存修改
            </el-button>
            <el-button @click="resetForm" class="action-btn secondary-btn">
              <el-icon class="btn-icon"><Refresh /></el-icon>
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../../store/modules/auth'
import { ElMessage } from 'element-plus'
import { Camera, Check, Refresh } from '@element-plus/icons-vue'

const authStore = useAuthStore()

// 用户信息
const userInfo = ref({
  username: '',
  name: '',
  phone: '',
  email: '',
  role: '',
  registerTime: ''
})

// 用户名
const userName = computed(() => {
  return authStore.userInfo?.name || '用户'
})

// 用户头像初始化
const userInitial = computed(() => {
  return userName.value.charAt(0).toUpperCase()
})

// 组件挂载时初始化用户信息
onMounted(() => {
  // 从存储中获取用户信息
  const storedUserInfo = authStore.userInfo
  if (storedUserInfo) {
    userInfo.value = {
      username: storedUserInfo.username || '',
      name: storedUserInfo.name || '',
      phone: storedUserInfo.phone || '',
      email: storedUserInfo.email || '',
      role: storedUserInfo.role === 'student' ? '学生' : storedUserInfo.role === 'teacher' ? '教师' : '用户',
      registerTime: '2026-01-01 00:00:00' // 模拟注册时间
    }
  }
})

// 保存修改
const saveProfile = () => {
  // 模拟保存请求
  setTimeout(() => {
    // 更新存储中的用户信息
    authStore.updateUserInfo({
      name: userInfo.value.name,
      phone: userInfo.value.phone,
      email: userInfo.value.email
    })
    
    ElMessage.success('个人资料更新成功')
  }, 1000)
}

// 重置表单
const resetForm = () => {
  // 重置为初始值
  onMounted()
}

// 处理头像上传
const handleAvatarChange = (file) => {
  // 这里可以处理头像上传逻辑
  ElMessage.success('头像上传成功')
}

// 上传前验证
const beforeAvatarUpload = (file) => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isJpgOrPng) {
    ElMessage.error('只能上传 JPG/PNG 格式的图片!')
  }
  if (!isLt2M) {
    ElMessage.error('上传图片大小不能超过 2MB!')
  }
  
  return isJpgOrPng && isLt2M
}
</script>

<style scoped>
.user-profile {
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
}

/* 卡片样式 */
.profile-card {
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.profile-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

/* 卡片头部 */
.card-header {
  text-align: center;
  padding: 20px 0;
}

.header-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.header-subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

/* 内容区域 */
.profile-content {
  padding: 32px;
}

/* 头像区域 */
.avatar-section {
  display: flex;
  justify-content: center;
  margin-bottom: 40px;
}

.avatar-uploader {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.user-avatar {
  background: linear-gradient(135deg, #722ED1 0%, #409EFF 100%);
  color: white;
  font-size: 48px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.user-avatar:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 16px rgba(114, 46, 209, 0.3);
}

.avatar-upload-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #606266;
  cursor: pointer;
  transition: all 0.3s ease;
}

.avatar-upload-text:hover {
  color: #722ED1;
}

.upload-icon {
  font-size: 16px;
}

/* 表单样式 */
.profile-form {
  max-width: 600px;
  margin: 0 auto;
}

.form-item {
  margin-bottom: 24px;
}

.form-item .el-form-item__label {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 8px;
}

.form-input {
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-input:focus {
  border-color: #722ED1;
  box-shadow: 0 0 0 2px rgba(114, 46, 209, 0.2);
}

.form-input:disabled {
  background-color: #f5f7fa;
  border-color: #ebeef5;
}

/* 表单操作按钮 */
.form-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 40px;
}

.action-btn {
  padding: 12px 32px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.primary-btn {
  background-color: #722ED1;
  border-color: #722ED1;
}

.primary-btn:hover {
  background-color: #5a1dab;
  border-color: #5a1dab;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(114, 46, 209, 0.3);
}

.secondary-btn {
  background-color: #f5f7fa;
  border-color: #ebeef5;
  color: #606266;
}

.secondary-btn:hover {
  background-color: #ecf5ff;
  border-color: #d9ecff;
  color: #409eff;
  transform: translateY(-2px);
}

.btn-icon {
  font-size: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-content {
    padding: 24px;
  }
  
  .avatar-section {
    margin-bottom: 32px;
  }
  
  .user-avatar {
    width: 100px !important;
    height: 100px !important;
    font-size: 40px;
  }
  
  .profile-form {
    max-width: 100%;
  }
  
  .form-actions {
    flex-direction: column;
    align-items: center;
    gap: 12px;
    margin-top: 32px;
  }
  
  .action-btn {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .profile-content {
    padding: 16px;
  }
  
  .header-title {
    font-size: 18px;
  }
  
  .header-subtitle {
    font-size: 12px;
  }
  
  .user-avatar {
    width: 80px !important;
    height: 80px !important;
    font-size: 32px;
  }
}
</style>