<template>
  <div class="teacher-profile">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">个人中心</h2>
      <div class="page-actions">
        <el-button size="small" @click="handleRefresh">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <!-- 个人信息卡片 -->
    <el-card shadow="hover" class="profile-card">
      <div class="profile-info">
        <div class="avatar-section">
          <el-upload
            class="avatar-upload"
            action="#"
            :auto-upload="false"
            :on-change="handleAvatarUpload"
            accept="image/*"
          >
            <el-avatar :size="80" :src="userInfo.avatar" class="profile-avatar">
              {{ userInfo.name.charAt(0).toUpperCase() }}
            </el-avatar>
            <div class="avatar-upload-text">更换头像</div>
          </el-upload>
        </div>
        
        <div class="info-section">
          <div class="info-header">
            <h3 class="user-name">{{ userInfo.name }} <el-icon class="edit-icon"><Edit /></el-icon></h3>
            <el-tag :type="getRoleTagType()" effect="dark">{{ userInfo.role }}</el-tag>
          </div>
          <div class="info-details">
            <div class="info-row">
              <span class="info-label">工号：</span>
              <span class="info-value">{{ userInfo.employeeId }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">任教科目：</span>
              <span class="info-value">{{ userInfo.subject }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">邮箱：</span>
              <span class="info-value">{{ userInfo.email }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">手机号：</span>
              <span class="info-value">{{ userInfo.phone }}</span>
            </div>
          </div>
          
          <div class="info-actions">
            <el-button size="small" @click="handleChangePassword">修改密码</el-button>
            <el-button size="small" @click="handleBindWechat">绑定微信</el-button>
          </div>
        </div>
      </div>
      
      <!-- 存储空间 -->
      <div class="storage-info">
        <div class="storage-header">
          <el-icon><Monitor /></el-icon>
          <span>存储空间</span>
        </div>
        <div class="storage-details">
          <div class="storage-text">
            已用 {{ usedStorage }}GB / {{ totalStorage }}GB ({{ storagePercentage }}%)
          </div>
          <div class="storage-bar">
            <div 
              class="storage-progress" 
              :style="{ width: storagePercentage + '%' }"
            ></div>
          </div>
          <div class="storage-status">
            <span class="status-text">容量充足（剩余 {{ remainingStorage }}GB）</span>
            <el-button size="small" type="primary" plain @click="handleUpgradeStorage">
              申请扩容至20GB
            </el-button>
          </div>
          <div class="storage-tip">
            <el-icon><InfoFilled /></el-icon>
            温馨提示：回收站文件不计入已用空间
          </div>
        </div>
      </div>
    </el-card>
    
    <!-- 标签页内容 -->
    <el-card shadow="hover" class="content-card">
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <!-- 我的上传 -->
        <el-tab-pane label="我的上传" name="uploads">
          <div class="tab-content">
            <div class="uploads-header">
              <span>讲义管理</span>
              <el-button size="small" @click="handleUploadLecture">
                <el-icon><Upload /></el-icon>
                上传讲义
              </el-button>
            </div>
            <el-table
              :data="uploadedLectures"
              style="width: 100%"
              class="uploads-table"
            >
              <el-table-column prop="name" label="讲义名称" />
              <el-table-column prop="size" label="大小" width="100" />
              <el-table-column prop="uploadTime" label="上传时间" width="180" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="scope.row.status === 'published' ? 'success' : 'info'">
                    {{ scope.row.status === 'published' ? '已发布' : '未发布' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="actions" label="操作" width="150">
                <template #default="scope">
                  <div class="action-buttons">
                    <el-button size="small" @click="handlePreviewLecture(scope.row.id)">预览</el-button>
                    <el-button size="small" @click="handleEditLecture(scope.row.id)">编辑</el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <!-- 我的批注 -->
        <el-tab-pane label="我的批注" name="annotations">
          <div class="tab-content">
            <div class="annotations-list">
              <div
                v-for="annotation in annotations"
                :key="annotation.id"
                class="annotation-item"
              >
                <div class="annotation-header">
                  <span class="annotation-lecture">{{ annotation.lectureName }}</span>
                  <span class="annotation-time">{{ annotation.time }}</span>
                </div>
                <div class="annotation-content">{{ annotation.content }}</div>
                <div class="annotation-page">第 {{ annotation.page }} 页</div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 收藏夹 -->
        <el-tab-pane label="收藏夹" name="favorites">
          <div class="tab-content">
            <div class="favorites-header">
              <span>收藏管理</span>
              <el-button size="small" @click="handleCreateFolder">
                <el-icon><FolderAdd /></el-icon>
                创建文件夹
              </el-button>
            </div>
            <div class="favorites-content">
              <div class="folder-list">
                <div
                  v-for="folder in folders"
                  :key="folder.id"
                  class="folder-item"
                >
                  <el-icon class="folder-icon"><Folder /></el-icon>
                  <span class="folder-name">{{ folder.name }}</span>
                  <span class="folder-count">({{ folder.count }}个文件)</span>
                </div>
              </div>
              <div class="favorites-list">
                <div
                  v-for="favorite in favorites"
                  :key="favorite.id"
                  class="favorite-item"
                >
                  <el-icon class="favorite-icon"><Document /></el-icon>
                  <span class="favorite-name">{{ favorite.name }}</span>
                  <span class="favorite-date">{{ favorite.date }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 浏览历史 -->
        <el-tab-pane label="浏览历史" name="history">
          <div class="tab-content">
            <div class="history-header">
              <span>最近浏览</span>
              <el-button size="small" type="danger" @click="handleClearHistory">
                清空历史
              </el-button>
            </div>
            <div class="history-list">
              <div
                v-for="history in browsingHistory"
                :key="history.id"
                class="history-item"
              >
                <el-icon class="history-icon"><Clock /></el-icon>
                <div class="history-info">
                  <span class="history-name">{{ history.name }}</span>
                  <span class="history-time">{{ history.time }}</span>
                </div>
              </div>
            </div>
            <div class="history-tip">
              <el-icon><InfoFilled /></el-icon>
              浏览历史将在7天后自动清理
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Refresh, Edit, Monitor, InfoFilled, 
  Upload, FolderAdd, Folder, Document, Clock 
} from '@element-plus/icons-vue'
import { useAuthStore } from '../../store/modules/auth'

const router = useRouter()
const authStore = useAuthStore()

// 状态变量
const activeTab = ref('uploads')

// 用户信息
const userInfo = ref({
  name: '李老师',
  role: '教师',
  employeeId: 'JS2025001',
  subject: '计算机科学',
  email: 'li****@xxx.com',
  phone: '139****6789',
  avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
})

// 存储空间
const usedStorage = ref('2.8')
const totalStorage = ref('10')
const storagePercentage = computed(() => {
  return Math.round((parseFloat(usedStorage.value) / parseFloat(totalStorage.value)) * 100)
})
const remainingStorage = computed(() => {
  return (parseFloat(totalStorage.value) - parseFloat(usedStorage.value)).toFixed(1)
})

// 上传的讲义
const uploadedLectures = ref([
  {
    id: 1,
    name: 'SpringBoot核心教程 V2.1',
    size: '2.3MB',
    uploadTime: '2026-01-27 10:30',
    status: 'published'
  },
  {
    id: 2,
    name: '微服务架构设计',
    size: '3.1MB',
    uploadTime: '2026-01-26 16:45',
    status: 'published'
  },
  {
    id: 3,
    name: '数据库优化指南',
    size: '1.8MB',
    uploadTime: '2026-01-25 09:15',
    status: 'unpublished'
  }
])

// 批注记录
const annotations = ref([
  {
    id: 1,
    lectureName: 'SpringBoot核心教程 V2.1',
    content: 'IOC容器是Spring的核心概念，需要重点理解',
    page: 5,
    time: '2026-01-27 14:30'
  },
  {
    id: 2,
    lectureName: '微服务架构设计',
    content: '服务发现机制的实现方式有多种，需要对比学习',
    page: 12,
    time: '2026-01-26 10:15'
  }
])

// 收藏夹
const folders = ref([
  { id: 1, name: '教学资料', count: 12 },
  { id: 2, name: '参考书籍', count: 8 },
  { id: 3, name: '课件模板', count: 5 }
])

const favorites = ref([
  {
    id: 1,
    name: 'Java核心技术',
    date: '2026-01-25'
  },
  {
    id: 2,
    name: 'Spring Cloud实战',
    date: '2026-01-24'
  }
])

// 浏览历史
const browsingHistory = ref([
  {
    id: 1,
    name: 'SpringBoot核心教程 V2.1',
    time: '2026-01-27 10:30'
  },
  {
    id: 2,
    name: '微服务架构设计',
    time: '2026-01-26 16:45'
  },
  {
    id: 3,
    name: '数据库优化指南',
    time: '2026-01-25 09:15'
  }
])

// 获取角色标签类型
const getRoleTagType = () => {
  return 'primary'
}

// 处理头像上传
const handleAvatarUpload = (file) => {
  console.log('上传头像:', file)
  // 这里可以添加头像上传逻辑
}

// 处理修改密码
const handleChangePassword = () => {
  console.log('修改密码')
  // 这里可以添加修改密码逻辑
}

// 处理绑定微信
const handleBindWechat = () => {
  console.log('绑定微信')
  // 这里可以添加绑定微信逻辑
}

// 处理申请扩容
const handleUpgradeStorage = () => {
  console.log('申请扩容')
  // 这里可以添加申请扩容逻辑
}

// 处理刷新
const handleRefresh = () => {
  console.log('刷新个人信息')
  // 这里可以添加刷新逻辑
}

// 处理标签页切换
const handleTabClick = (tab) => {
  activeTab.value = tab.props.name
}

// 处理上传讲义
const handleUploadLecture = () => {
  console.log('上传讲义')
  // 这里可以添加上传讲义逻辑
}

// 处理预览讲义
const handlePreviewLecture = (id) => {
  console.log('预览讲义:', id)
  // 这里可以添加预览讲义逻辑
}

// 处理编辑讲义
const handleEditLecture = (id) => {
  console.log('编辑讲义:', id)
  // 这里可以添加编辑讲义逻辑
}

// 处理创建文件夹
const handleCreateFolder = () => {
  console.log('创建文件夹')
  // 这里可以添加创建文件夹逻辑
}

// 处理清空历史
const handleClearHistory = () => {
  console.log('清空历史')
  // 这里可以添加清空历史逻辑
}

// 检查登录状态
const checkLoginStatus = () => {
  if (!authStore.isLoggedIn) {
    router.push('/login')
    return false
  }
  return true
}

// 组件挂载
onMounted(() => {
  checkLoginStatus()
})
</script>

<style scoped>
.teacher-profile {
  padding: 20px 0;
}

/* 页面标题 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.page-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

/* 个人信息卡片 */
.profile-card {
  margin-bottom: 24px;
}

.profile-info {
  display: flex;
  gap: 40px;
  margin-bottom: 40px;
  padding: 30px;
  background-color: #f5f7fa;
  border-radius: 12px;
}

.avatar-section {
  flex-shrink: 0;
}

.avatar-upload {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.profile-avatar {
  margin-bottom: 10px;
  transition: all 0.3s ease;
}

.avatar-upload:hover .profile-avatar {
  transform: scale(1.05);
}

.avatar-upload-text {
  font-size: 12px;
  color: #606266;
}

.info-section {
  flex: 1;
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.user-name {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.edit-icon {
  font-size: 16px;
  color: #606266;
  cursor: pointer;
}

.info-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.info-row {
  display: flex;
  gap: 15px;
}

.info-label {
  font-size: 14px;
  color: #606266;
  width: 80px;
  flex-shrink: 0;
}

.info-value {
  font-size: 14px;
  color: #303133;
}

.info-actions {
  display: flex;
  gap: 10px;
}

/* 存储空间 */
.storage-info {
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
}

.storage-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.storage-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.storage-text {
  font-size: 14px;
  color: #606266;
}

.storage-bar {
  width: 100%;
  height: 8px;
  background-color: #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}

.storage-progress {
  height: 100%;
  background-color: #1A73E8;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.storage-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-text {
  font-size: 14px;
  color: #67c23a;
}

.storage-tip {
  font-size: 12px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 5px;
}

/* 内容卡片 */
.content-card {
  margin-bottom: 24px;
}

/* 标签页内容 */
.tab-content {
  padding: 20px 0;
}

/* 上传内容 */
.uploads-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.uploads-header span {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.uploads-table {
  margin-top: 20px;
}

/* 批注内容 */
.annotations-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.annotation-item {
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
  border-left: 4px solid #1A73E8;
}

.annotation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.annotation-lecture {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.annotation-time {
  font-size: 12px;
  color: #909399;
}

.annotation-content {
  font-size: 14px;
  color: #606266;
  margin-bottom: 10px;
  line-height: 1.5;
}

.annotation-page {
  font-size: 12px;
  color: #909399;
  text-align: right;
}

/* 收藏夹 */
.favorites-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.favorites-header span {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.folder-list {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.folder-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.folder-item:hover {
  background-color: #ecf5ff;
}

.folder-icon {
  color: #1A73E8;
}

.folder-name {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.folder-count {
  font-size: 12px;
  color: #909399;
}

.favorites-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.favorite-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 12px 20px;
  background-color: #fafafa;
  border-radius: 8px;
}

.favorite-icon {
  color: #f56c6c;
}

.favorite-name {
  font-size: 14px;
  color: #303133;
  flex: 1;
}

.favorite-date {
  font-size: 12px;
  color: #909399;
}

/* 浏览历史 */
.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.history-header span {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 12px 20px;
  background-color: #fafafa;
  border-radius: 8px;
}

.history-icon {
  color: #e6a23c;
}

.history-info {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.history-name {
  font-size: 14px;
  color: #303133;
}

.history-time {
  font-size: 12px;
  color: #909399;
}

.history-tip {
  font-size: 12px;
  color: #909399;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 10px 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .profile-info {
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 30px;
  }
  
  .info-header {
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  
  .info-row {
    justify-content: center;
  }
  
  .info-actions {
    justify-content: center;
  }
  
  .storage-status {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .folder-list {
    justify-content: center;
  }
}
</style>