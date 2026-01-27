<template>
  <div class="teacher-recycle">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">回收站</h2>
    </div>
    
    <!-- 回收站提示 -->
    <el-alert
      title="⚠️ 回收站提示：讲义保留30天后自动清除，彻底删除后不可恢复"
      type="warning"
      :closable="false"
      class="recycle-alert"
    />
    
    <!-- 操作按钮 -->
    <div class="recycle-actions">
      <el-checkbox v-model="selectAll" @change="handleSelectAll">全选</el-checkbox>
      <el-button size="small" type="primary" @click="handleBatchRestore" :disabled="selectedLectures.length === 0">
        <el-icon><RefreshLeft /></el-icon>
        批量恢复
      </el-button>
      <el-button size="small" type="danger" @click="handleBatchDelete" :disabled="selectedLectures.length === 0">
        <el-icon><Delete /></el-icon>
        批量彻底删除
      </el-button>
      <el-button size="small" type="danger" @click="handleEmptyRecycle">
        <el-icon><Delete /></el-icon>
        清空回收站
      </el-button>
    </div>
    
    <!-- 回收站列表 -->
    <el-card shadow="hover" class="recycle-list-card">
      <div class="recycle-list">
        <div
          v-for="lecture in recycleLectures"
          :key="lecture.id"
          class="recycle-item"
        >
          <div class="recycle-item-content">
            <div class="recycle-item-checkbox">
              <el-checkbox v-model="selectedLectures" :label="lecture.id" />
            </div>
            <div class="recycle-item-cover">
              <img :src="lecture.cover" alt="讲义封面" class="cover-image" />
            </div>
            <div class="recycle-item-info">
              <h3 class="lecture-title">{{ lecture.title }}</h3>
              <div class="lecture-meta">
                <span class="meta-item">原分类：{{ lecture.category }}</span>
                <span class="meta-item">删除时间：{{ lecture.deleteTime }}</span>
                <span class="meta-item" :class="getDaysClass(lecture.daysLeft)">
                  剩余天数：{{ lecture.daysLeft }}天
                </span>
              </div>
              <div class="lecture-stats">
                <span class="stat-item">
                  <el-icon><View /></el-icon>
                  {{ lecture.views }} 次查看
                </span>
                <span class="stat-item">
                  <el-icon><Download /></el-icon>
                  {{ lecture.downloads }} 次下载
                </span>
                <span class="stat-item">
                  <el-icon><ChatDotRound /></el-icon>
                  {{ lecture.annotations }} 条批注
                </span>
              </div>
            </div>
            <div class="recycle-item-actions">
              <el-button size="small" type="primary" @click="handleRestore(lecture.id)">
                <el-icon><RefreshLeft /></el-icon>
                恢复
              </el-button>
              <el-button size="small" type="danger" @click="handleDeleteForever(lecture.id)">
                <el-icon><Delete /></el-icon>
                彻底删除
              </el-button>
            </div>
          </div>
        </div>
        
        <!-- 空状态 -->
        <div v-if="recycleLectures.length === 0" class="empty-recycle">
          <el-icon class="empty-icon"><Delete /></el-icon>
          <p>回收站为空</p>
          <p class="empty-tip">删除的讲义会在回收站中保留30天</p>
        </div>
      </div>
    </el-card>
    
    <!-- 彻底删除确认对话框 -->
    <el-dialog
      v-model="deleteDialogVisible"
      title="彻底删除确认"
      width="500px"
    >
      <div class="delete-confirm-content">
        <el-alert
          title="⚠️ 警告：彻底删除后不可恢复"
          type="error"
          :closable="false"
          class="delete-alert"
        />
        <div class="delete-form">
          <el-form :model="deleteForm" label-width="120px">
            <el-form-item label="确认删除">
              <el-checkbox v-model="deleteForm.confirm">我确认要彻底删除所选讲义</el-checkbox>
            </el-form-item>
            <el-form-item label="输入密码" v-if="deleteForm.needPassword">
              <el-input
                v-model="deleteForm.password"
                type="password"
                placeholder="请输入密码以确认操作"
              />
            </el-form-item>
          </el-form>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="handleConfirmDelete" :disabled="!deleteForm.confirm">
            确认删除
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  RefreshLeft, Delete, View, Download, ChatDotRound
} from '@element-plus/icons-vue'
import { useAuthStore } from '../../store/modules/auth'

const router = useRouter()
const authStore = useAuthStore()

// 状态变量
const selectAll = ref(false)
const selectedLectures = ref([])
const deleteDialogVisible = ref(false)

// 删除确认表单
const deleteForm = ref({
  confirm: false,
  password: '',
  needPassword: true
})

// 回收站数据
const recycleLectures = ref([
  {
    id: 1,
    title: '微服务架构设计',
    category: '研究生课程',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=microservices%20architecture%20textbook%20cover&image_size=square',
    deleteTime: '2026-01-15',
    daysLeft: 6,
    views: 156,
    downloads: 42,
    annotations: 18
  },
  {
    id: 2,
    title: '数据库优化指南',
    category: '本科课程',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=database%20optimization%20guide%20book%20cover&image_size=square',
    deleteTime: '2026-01-20',
    daysLeft: 11,
    views: 98,
    downloads: 25,
    annotations: 12
  },
  {
    id: 3,
    title: '前端工程化实践',
    category: '专业技能',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=frontend%20engineering%20practice%20book%20cover&image_size=square',
    deleteTime: '2026-01-10',
    daysLeft: 1,
    views: 210,
    downloads: 58,
    annotations: 25
  },
  {
    id: 4,
    title: '人工智能导论',
    category: '通识教育',
    cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=artificial%20intelligence%20introduction%20book%20cover&image_size=square',
    deleteTime: '2026-01-18',
    daysLeft: 9,
    views: 187,
    downloads: 45,
    annotations: 22
  }
])

// 处理全选
const handleSelectAll = (value) => {
  if (value) {
    selectedLectures.value = recycleLectures.value.map(lecture => lecture.id)
  } else {
    selectedLectures.value = []
  }
}

// 处理批量恢复
const handleBatchRestore = () => {
  if (selectedLectures.value.length === 0) return
  
  ElMessage({
    message: `已恢复 ${selectedLectures.value.length} 个讲义`,
    type: 'success'
  })
  
  // 模拟恢复操作
  recycleLectures.value = recycleLectures.value.filter(
    lecture => !selectedLectures.value.includes(lecture.id)
  )
  selectedLectures.value = []
  selectAll.value = false
}

// 处理批量删除
const handleBatchDelete = () => {
  if (selectedLectures.value.length === 0) return
  deleteDialogVisible.value = true
}

// 处理清空回收站
const handleEmptyRecycle = () => {
  if (recycleLectures.value.length === 0) return
  
  ElMessageBox.confirm(
    '确定要清空回收站吗？所有讲义将被彻底删除且不可恢复。',
    '清空回收站',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    }
  ).then(() => {
    recycleLectures.value = []
    selectedLectures.value = []
    selectAll.value = false
    ElMessage({
      message: '回收站已清空',
      type: 'success'
    })
  }).catch(() => {
    // 取消操作
  })
}

// 处理单个恢复
const handleRestore = (id) => {
  ElMessage({
    message: '讲义已恢复',
    type: 'success'
  })
  
  // 模拟恢复操作
  recycleLectures.value = recycleLectures.value.filter(lecture => lecture.id !== id)
}

// 处理单个彻底删除
const handleDeleteForever = (id) => {
  selectedLectures.value = [id]
  deleteDialogVisible.value = true
}

// 处理确认删除
const handleConfirmDelete = () => {
  if (!deleteForm.confirm) return
  
  // 模拟删除操作
  recycleLectures.value = recycleLectures.value.filter(
    lecture => !selectedLectures.value.includes(lecture.id)
  )
  
  ElMessage({
    message: `已彻底删除 ${selectedLectures.value.length} 个讲义`,
    type: 'success'
  })
  
  selectedLectures.value = []
  selectAll.value = false
  deleteDialogVisible.value = false
  deleteForm.value = {
    confirm: false,
    password: '',
    needPassword: true
  }
}

// 获取剩余天数样式类
const getDaysClass = (days) => {
  if (days <= 3) return 'days-critical'
  if (days <= 7) return 'days-warning'
  return 'days-normal'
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
.teacher-recycle {
  padding: 20px 0;
}

/* 页面标题 */
.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

/* 回收站提示 */
.recycle-alert {
  margin-bottom: 24px;
}

/* 操作按钮 */
.recycle-actions {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

/* 回收站列表 */
.recycle-list-card {
  margin-bottom: 24px;
}

.recycle-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.recycle-item {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.recycle-item:hover {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.recycle-item-content {
  display: flex;
  align-items: center;
  padding: 20px;
  gap: 20px;
  flex-wrap: wrap;
}

.recycle-item-checkbox {
  flex-shrink: 0;
}

.recycle-item-cover {
  flex-shrink: 0;
  width: 80px;
  height: 100px;
  overflow: hidden;
  border-radius: 4px;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.recycle-item-info {
  flex: 1;
  min-width: 300px;
}

.lecture-title {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
  margin: 0 0 12px 0;
}

.lecture-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 12px;
}

.meta-item {
  font-size: 14px;
  color: #606266;
}

.meta-item.days-critical {
  color: #f56c6c;
  font-weight: 500;
}

.meta-item.days-warning {
  color: #e6a23c;
  font-weight: 500;
}

.meta-item.days-normal {
  color: #67c23a;
}

.lecture-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #909399;
}

.recycle-item-actions {
  flex-shrink: 0;
  display: flex;
  gap: 10px;
}

/* 空状态 */
.empty-recycle {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  color: #909399;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-recycle p {
  margin: 5px 0;
}

.empty-tip {
  font-size: 12px;
  color: #c0c4cc;
}

/* 删除确认对话框 */
.delete-confirm-content {
  padding: 20px 0;
}

.delete-alert {
  margin-bottom: 20px;
}

.delete-form {
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .recycle-actions {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .recycle-item-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
    padding: 15px;
  }
  
  .recycle-item-info {
    width: 100%;
    min-width: 0;
  }
  
  .recycle-item-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .lecture-meta,
  .lecture-stats {
    gap: 10px;
  }
}
</style>