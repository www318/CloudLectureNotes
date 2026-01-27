<template>
  <div class="profile-page">
    <div class="profile-container">
      <!-- 左侧：个人信息卡片 -->
      <div class="profile-sidebar">
        <div class="info-card">
          <!-- 头像区域 -->
          <div class="avatar-section">
            <el-avatar :size="120" :src="userInfo.avatar" class="user-avatar">
              {{ userInfo.name.charAt(0) }}
            </el-avatar>
            <el-button type="primary" size="small" @click="uploadAvatar">
              <el-icon><Upload /></el-icon> 更换头像
            </el-button>
          </div>
          
          <!-- 基本信息 -->
          <div class="basic-info">
            <h3 class="user-name">{{ userInfo.name }}</h3>
            <div class="user-role">{{ userInfo.role }}</div>
            
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">学号</span>
                <span class="info-value">{{ userInfo.studentId }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">班级</span>
                <span class="info-value">{{ userInfo.className }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">邮箱</span>
                <span class="info-value">{{ userInfo.email }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">手机号</span>
                <span class="info-value">{{ userInfo.phone }}</span>
              </div>
            </div>
          </div>
          
          <!-- 存储使用 -->
          <div class="storage-info">
            <h4>存储使用</h4>
            <div class="storage-progress">
              <el-progress 
                :percentage="storageUsage.percentage" 
                :color="storageUsage.color"
                :stroke-width="12"
              />
              <div class="storage-detail">
                <span class="used">{{ storageUsage.used }}</span>
                <span class="total">/ {{ storageUsage.total }}</span>
              </div>
            </div>
            <div class="storage-tip">
              <el-button type="text" size="small" @click="requestStorageUpgrade">
                容量不足可申请扩容 →
              </el-button>
            </div>
          </div>
          
          <!-- 操作按钮 -->
          <div class="action-buttons">
            <el-button type="primary" @click="editProfile">
              <el-icon><Edit /></el-icon> 编辑信息
            </el-button>
            <el-button @click="changePassword">
              <el-icon><Lock /></el-icon> 修改密码
            </el-button>
          </div>
        </div>
      </div>
      
      <!-- 右侧：资产管理标签页 -->
      <div class="profile-content">
        <el-tabs v-model="activeTab" class="asset-tabs">
          <!-- 标签1：我的收藏 -->
          <el-tab-pane label="我的收藏" name="favorites">
            <div class="tab-content">
              <div class="favorites-summary">
                <div class="summary-item">
                  <span class="summary-label">收藏夹数量</span>
                  <span class="summary-value">{{ favoritesStats.folders }}</span>
                </div>
                <div class="summary-item">
                  <span class="summary-label">收藏讲义数量</span>
                  <span class="summary-value">{{ favoritesStats.lectures }}</span>
                </div>
                <el-button type="primary" size="small" @click="goToFavorites">
                  <el-icon><Star /></el-icon> 管理收藏夹
                </el-button>
              </div>
              <div class="recent-favorites">
                <h4>最近收藏</h4>
                <el-table :data="recentFavorites" style="width: 100%" border>
                  <el-table-column prop="title" label="讲义名称" min-width="200" />
                  <el-table-column prop="teacher" label="教师" width="120" />
                  <el-table-column prop="addedAt" label="收藏时间" width="180" />
                  <el-table-column label="操作" width="120">
                    <template #default="scope">
                      <el-button size="small" @click="previewLecture(scope.row.id)">
                        <el-icon><View /></el-icon> 预览
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </el-tab-pane>
          
          <!-- 标签2：我的批注 -->
          <el-tab-pane label="我的批注" name="annotations">
            <div class="tab-content">
              <div class="annotation-header">
                <h4>我的批注</h4>
                <el-input
                  v-model="annotationSearch"
                  placeholder="搜索批注内容"
                  @keyup.enter="searchAnnotations"
                  prefix-icon="Search"
                  class="annotation-search"
                />
              </div>
              <div class="annotation-list">
                <el-collapse v-model="activeAnnotationGroups">
                  <el-collapse-item
                    v-for="group in annotationGroups"
                    :key="group.lectureId"
                    :title="group.lectureTitle"
                  >
                    <div class="annotation-items">
                      <div
                        v-for="annotation in group.annotations"
                        :key="annotation.id"
                        class="annotation-item"
                      >
                        <div class="annotation-meta">
                          <span class="annotation-page">第{{ annotation.page }}页</span>
                          <span class="annotation-time">{{ annotation.created }}</span>
                        </div>
                        <div class="annotation-content">{{ annotation.content }}</div>
                        <div class="annotation-actions">
                          <el-button size="small" @click="previewAnnotation(group.lectureId, annotation.page)">
                            <el-icon><View /></el-icon> 查看
                          </el-button>
                          <el-button size="small" type="danger" @click="deleteAnnotation(annotation.id)">
                            <el-icon><Delete /></el-icon> 删除
                          </el-button>
                        </div>
                      </div>
                    </div>
                  </el-collapse-item>
                </el-collapse>
              </div>
            </div>
          </el-tab-pane>
          
          <!-- 标签3：下载中心 -->
          <el-tab-pane label="下载中心" name="downloads">
            <div class="tab-content">
              <h4>已下载讲义</h4>
              <el-table :data="downloadedLectures" style="width: 100%" border>
                <el-table-column prop="title" label="讲义名称" min-width="200" />
                <el-table-column prop="teacher" label="教师" width="120" />
                <el-table-column prop="downloadTime" label="下载时间" width="180" />
                <el-table-column prop="size" label="文件大小" width="100" />
                <el-table-column label="操作" width="160">
                  <template #default="scope">
                    <div class="download-actions">
                      <el-button size="small" @click="openFile(scope.row.id)">
                        <el-icon><Folder /></el-icon> 打开文件
                      </el-button>
                      <el-button size="small" type="danger" @click="deleteDownload(scope.row.id)">
                        <el-icon><Delete /></el-icon> 删除
                      </el-button>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-tab-pane>
          
          <!-- 标签4：浏览历史 -->
          <el-tab-pane label="浏览历史" name="history">
            <div class="tab-content">
              <div class="history-header">
                <h4>最近浏览</h4>
                <el-button size="small" @click="goToHistory">
                  <el-icon><Clock /></el-icon> 查看全部
                </el-button>
              </div>
              <el-table :data="recentHistory" style="width: 100%" border>
                <el-table-column prop="title" label="讲义名称" min-width="200" />
                <el-table-column prop="teacher" label="教师" width="120" />
                <el-table-column prop="viewTime" label="浏览时间" width="180" />
                <el-table-column prop="duration" label="停留时长" width="100" />
                <el-table-column label="操作" width="120">
                  <template #default="scope">
                    <el-button size="small" @click="previewLecture(scope.row.lectureId)">
                      <el-icon><View /></el-icon> 再次预览
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
    
    <!-- 编辑信息对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑个人信息"
      width="600px"
    >
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="姓名">
          <el-input v-model="editForm.name" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="editForm.email" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="editForm.phone" />
        </el-form-item>
        <el-form-item label="班级">
          <el-input v-model="editForm.className" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveProfile">保存</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 修改密码对话框 -->
    <el-dialog
      v-model="passwordDialogVisible"
      title="修改密码"
      width="400px"
    >
      <el-form :model="passwordForm" label-width="100px">
        <el-form-item label="当前密码">
          <el-input v-model="passwordForm.oldPassword" type="password" />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="passwordForm.newPassword" type="password" />
        </el-form-item>
        <el-form-item label="确认密码">
          <el-input v-model="passwordForm.confirmPassword" type="password" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="passwordDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="savePassword">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../store/modules/auth'
import { Upload, Edit, Lock, Star, View, Delete, Folder, Clock, Search } from '@element-plus/icons-vue'

const router = useRouter()
const authStore = useAuthStore()

// 状态管理
const userInfo = ref({
  name: '张三',
  role: '学生',
  studentId: '2025001',
  className: '计算机科学与技术1班',
  email: 'zhangsan@example.com',
  phone: '138****1234',
  avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
})

const storageUsage = ref({
  used: '2.3GB',
  total: '5GB',
  percentage: 46,
  color: '#1890ff'
})

const activeTab = ref('favorites')
const annotationSearch = ref('')
const activeAnnotationGroups = ref([])
const editDialogVisible = ref(false)
const passwordDialogVisible = ref(false)

// 编辑表单
const editForm = reactive({
  name: '',
  email: '',
  phone: '',
  className: ''
})

// 密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 模拟数据：收藏统计
const favoritesStats = ref({
  folders: 3,
  lectures: 12
})

// 模拟数据：最近收藏
const recentFavorites = ref([
  {
    id: 1,
    title: 'SpringBoot实战教程',
    teacher: '张三',
    addedAt: '2026-01-25 14:30'
  },
  {
    id: 2,
    title: 'Vue3前端开发指南',
    teacher: '李四',
    addedAt: '2026-01-24 10:15'
  },
  {
    id: 3,
    title: '数据结构与算法分析',
    teacher: '钱七',
    addedAt: '2026-01-23 09:45'
  }
])

// 模拟数据：批注分组
const annotationGroups = ref([
  {
    lectureId: 1,
    lectureTitle: 'SpringBoot实战教程',
    annotations: [
      {
        id: 1,
        page: 1,
        content: '这里的自动配置原理需要重点理解',
        created: '2026-01-27 10:30'
      },
      {
        id: 2,
        page: 3,
        content: '注意：此配置在生产环境中需要修改',
        created: '2026-01-27 11:15'
      }
    ]
  },
  {
    lectureId: 3,
    lectureTitle: '数据结构与算法分析',
    annotations: [
      {
        id: 3,
        page: 5,
        content: '这个算法的时间复杂度分析很重要',
        created: '2026-01-26 14:20'
      }
    ]
  }
])

// 模拟数据：已下载讲义
const downloadedLectures = ref([
  {
    id: 1,
    title: 'SpringBoot实战教程',
    teacher: '张三',
    downloadTime: '2026-01-25 14:30',
    size: '2.5MB'
  },
  {
    id: 2,
    title: 'Vue3前端开发指南',
    teacher: '李四',
    downloadTime: '2026-01-24 10:15',
    size: '1.8MB'
  },
  {
    id: 3,
    title: '数据结构与算法分析',
    teacher: '钱七',
    downloadTime: '2026-01-23 09:45',
    size: '3.2MB'
  }
])

// 模拟数据：最近浏览
const recentHistory = ref([
  {
    id: 1,
    title: 'SpringBoot实战教程',
    teacher: '张三',
    viewTime: '2026-01-27 15:30',
    duration: '01:20',
    lectureId: 1
  },
  {
    id: 2,
    title: '计算机网络原理',
    teacher: '王五',
    viewTime: '2026-01-27 09:15',
    duration: '00:45',
    lectureId: 3
  },
  {
    id: 3,
    title: 'Vue3前端开发指南',
    teacher: '李四',
    viewTime: '2026-01-26 16:45',
    duration: '01:10',
    lectureId: 2
  }
])

// 方法
const uploadAvatar = () => {
  console.log('Upload avatar')
  // 处理头像上传逻辑
}

const editProfile = () => {
  // 初始化编辑表单
  editForm.name = userInfo.value.name
  editForm.email = userInfo.value.email
  editForm.phone = userInfo.value.phone
  editForm.className = userInfo.value.className
  editDialogVisible.value = true
}

const saveProfile = () => {
  // 保存个人信息
  userInfo.value.name = editForm.name
  userInfo.value.email = editForm.email
  userInfo.value.phone = editForm.phone
  userInfo.value.className = editForm.className
  editDialogVisible.value = false
  console.log('Saved profile:', editForm)
}

const changePassword = () => {
  passwordDialogVisible.value = true
}

const savePassword = () => {
  // 保存密码
  passwordDialogVisible.value = false
  console.log('Changed password')
}

const requestStorageUpgrade = () => {
  console.log('Request storage upgrade')
  // 处理申请扩容逻辑
}

const goToFavorites = () => {
  router.push('/student/favorites')
}

const goToHistory = () => {
  router.push('/student/recent')
}

const previewLecture = (id) => {
  router.push(`/student/preview/${id}`)
}

const searchAnnotations = () => {
  console.log('Search annotations:', annotationSearch.value)
  // 处理批注搜索逻辑
}

const previewAnnotation = (lectureId, page) => {
  router.push(`/student/preview/${lectureId}?page=${page}`)
}

const deleteAnnotation = (id) => {
  console.log('Delete annotation:', id)
  // 处理删除批注逻辑
}

const openFile = (id) => {
  console.log('Open file:', id)
  // 处理打开本地文件逻辑
}

const deleteDownload = (id) => {
  console.log('Delete download:', id)
  // 处理删除下载文件逻辑
}

// 生命周期
onMounted(() => {
  // 初始化数据
  console.log('Profile page mounted')
})
</script>

<style scoped>
.profile-page {
  padding: 20px 0;
}

.profile-container {
  display: flex;
  gap: 30px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 左侧：个人信息卡片 */
.profile-sidebar {
  width: 320px;
  flex-shrink: 0;
}

.info-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 30px;
}

/* 头像区域 */
.avatar-section {
  text-align: center;
  margin-bottom: 30px;
}

.user-avatar {
  margin-bottom: 15px;
}

/* 基本信息 */
.basic-info {
  margin-bottom: 30px;
}

.user-name {
  margin: 0 0 10px 0;
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  text-align: center;
}

.user-role {
  text-align: center;
  color: #606266;
  font-size: 14px;
  margin-bottom: 20px;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.info-label {
  color: #606266;
}

.info-value {
  color: #303133;
  font-weight: 500;
}

/* 存储使用 */
.storage-info {
  margin-bottom: 30px;
}

.storage-info h4 {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.storage-progress {
  margin-bottom: 10px;
}

.storage-detail {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #606266;
  margin-top: 5px;
}

.storage-tip {
  text-align: center;
  margin-top: 10px;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 10px;
  flex-direction: column;
}

/* 右侧：资产管理标签页 */
.profile-content {
  flex: 1;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  min-height: 600px;
}

.asset-tabs {
  height: 100%;
}

.tab-content {
  padding: 20px;
}

/* 收藏摘要 */
.favorites-summary {
  display: flex;
  align-items: center;
  gap: 30px;
  margin-bottom: 30px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.summary-label {
  font-size: 14px;
  color: #606266;
}

.summary-value {
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
}

/* 最近收藏 */
.recent-favorites {
  margin-top: 30px;
}

.recent-favorites h4 {
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

/* 批注搜索 */
.annotation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.annotation-search {
  width: 300px;
}

/* 批注列表 */
.annotation-list {
  margin-top: 20px;
}

.annotation-item {
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  margin-bottom: 10px;
}

.annotation-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
  margin-bottom: 10px;
}

.annotation-content {
  font-size: 14px;
  color: #303133;
  line-height: 1.4;
  margin-bottom: 10px;
}

.annotation-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

/* 下载中心 */
.download-actions {
  display: flex;
  gap: 8px;
}

/* 历史记录 */
.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .profile-container {
    flex-direction: column;
    align-items: stretch;
  }
  
  .profile-sidebar {
    width: 100%;
  }
  
  .info-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .action-buttons {
    flex-direction: row;
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .profile-container {
    padding: 0 10px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .favorites-summary {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .annotation-header {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  
  .annotation-search {
    width: 100%;
  }
  
  .history-header {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
}
</style>