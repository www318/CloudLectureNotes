<template>
  <div class="favorites-page">
    <!-- 顶部操作栏 -->
    <div class="favorites-header">
      <h2 class="page-title">我的收藏夹</h2>
      <div class="header-actions">
        <el-button type="primary" @click="createFolder">
          <el-icon><Plus /></el-icon> 新建收藏夹
        </el-button>
        <el-dropdown @command="handleBatchAction">
          <el-button>
            <el-icon><More /></el-icon> 批量操作
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="batchDelete">批量删除</el-dropdown-item>
              <el-dropdown-item command="batchMove">批量移动</el-dropdown-item>
              <el-dropdown-item command="batchExport">批量导出</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-dropdown @command="handleImportExport">
          <el-button>
            <el-icon><Upload /></el-icon> 导入/导出
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="import">导入收藏</el-dropdown-item>
              <el-dropdown-item command="export">导出收藏</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
    
    <!-- 收藏夹列表区 -->
    <div class="folder-tabs">
      <el-tabs
        v-model="activeFolderId"
        @tab-click="handleTabClick"
        class="folder-tabs-container"
        type="card"
      >
        <el-tab-pane
          v-for="folder in folders"
          :key="folder.id"
          :label="folder.name"
          :name="folder.id.toString()"
        >
          <div class="tab-actions" v-if="folder.id !== 'default'">
            <el-button size="small" @click="renameFolder(folder.id)">
              <el-icon><Edit /></el-icon> 重命名
            </el-button>
            <el-button size="small" @click="deleteFolder(folder.id)">
              <el-icon><Delete /></el-icon> 删除
            </el-button>
          </div>
        </el-tab-pane>
        <el-tab-pane label="+ 新建" name="new">
          <div class="create-folder-form">
            <el-input
              v-model="newFolderName"
              placeholder="输入收藏夹名称"
              @keyup.enter="confirmCreateFolder"
            />
            <el-button type="primary" @click="confirmCreateFolder">确认创建</el-button>
            <el-button @click="cancelCreateFolder">取消</el-button>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <!-- 收藏讲义区 -->
    <div class="favorites-content">
      <!-- 列表视图 -->
      <div class="favorites-list" v-if="currentFavorites.length > 0">
        <el-table
          :data="currentFavorites"
          style="width: 100%"
          border
          @row-click="handleLectureClick"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="title" label="讲义名称" min-width="200">
            <template #default="scope">
              <div class="lecture-title">
                {{ scope.row.title }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="teacher" label="教师" width="120" />
          <el-table-column prop="category" label="分类" width="150" />
          <el-table-column prop="addedAt" label="收藏时间" width="180" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="scope">
              <div class="lecture-actions">
                <el-button size="small" @click.stop="handlePreview(scope.row.id)">
                  <el-icon><View /></el-icon> 预览
                </el-button>
                <el-button size="small" @click.stop="removeFromFolder(scope.row.id)">
                  <el-icon><Delete /></el-icon> 移除
                </el-button>
                <el-dropdown @command="(cmd) => handleMove(cmd, scope.row.id)">
                  <el-button size="small">
                    <el-icon><ArrowRight /></el-icon> 转移
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item
                        v-for="folder in folders"
                        :key="folder.id"
                        :command="folder.id.toString()"
                      >
                        {{ folder.name }}
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
      
      <!-- 空状态 -->
      <div class="empty-state" v-else>
        <el-empty
          description="暂无收藏讲义，快去讲义库看看吧~"
          :image-size="120"
        >
          <el-button type="primary" @click="goToLectures">前往讲义库</el-button>
        </el-empty>
      </div>
    </div>
    
    <!-- 新建收藏夹对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="新建收藏夹"
      width="400px"
    >
      <el-form :model="folderForm" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="folderForm.name" placeholder="输入收藏夹名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmCreateFolderDialog">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useLectureStore } from '../../store/modules/lecture'
import { Plus, More, Upload, Edit, Delete, View, ArrowRight } from '@element-plus/icons-vue'

const router = useRouter()
const lectureStore = useLectureStore()

// 状态管理
const activeFolderId = ref('default')
const newFolderName = ref('')
const dialogVisible = ref(false)
const folderForm = ref({ name: '' })

// 模拟收藏夹数据
const folders = ref([
  { id: 'default', name: '默认收藏夹' },
  { id: '1', name: '考研复习' },
  { id: '2', name: '毕业设计' },
  { id: '3', name: '专业课' }
])

// 模拟收藏数据
const favoritesData = ref({
  default: [
    {
      id: 1,
      title: 'SpringBoot实战教程',
      teacher: '张三',
      category: '计算机/本科',
      addedAt: '2026-01-25 14:30'
    },
    {
      id: 2,
      title: 'Vue3前端开发指南',
      teacher: '李四',
      category: '计算机/本科',
      addedAt: '2026-01-24 10:15'
    }
  ],
  '1': [
    {
      id: 3,
      title: '数据结构与算法分析',
      teacher: '钱七',
      category: '计算机/本科',
      addedAt: '2026-01-23 09:45'
    },
    {
      id: 4,
      title: '计算机网络原理',
      teacher: '王五',
      category: '计算机/本科',
      addedAt: '2026-01-22 16:20'
    }
  ],
  '2': [
    {
      id: 5,
      title: 'Java并发编程实战',
      teacher: '孙八',
      category: '计算机/本科',
      addedAt: '2026-01-21 11:30'
    }
  ],
  '3': []
})

// 计算当前收藏夹的讲义
const currentFavorites = computed(() => {
  return favoritesData.value[activeFolderId.value] || []
})

// 方法
const createFolder = () => {
  dialogVisible.value = true
  folderForm.value.name = ''
}

const confirmCreateFolderDialog = () => {
  if (folderForm.value.name.trim()) {
    const newId = (folders.value.length + 1).toString()
    folders.value.push({
      id: newId,
      name: folderForm.value.name
    })
    favoritesData.value[newId] = []
    activeFolderId.value = newId
    dialogVisible.value = false
    console.log('Created folder:', folderForm.value.name)
  }
}

const confirmCreateFolder = () => {
  // 处理标签页新建
  if (newFolderName.value.trim()) {
    const newId = (folders.value.length + 1).toString()
    folders.value.push({
      id: newId,
      name: newFolderName.value
    })
    favoritesData.value[newId] = []
    activeFolderId.value = newId
    newFolderName.value = ''
    console.log('Created folder:', newFolderName.value)
  }
}

const cancelCreateFolder = () => {
  newFolderName.value = ''
  activeFolderId.value = folders.value[0].id.toString()
}

const handleTabClick = (tab) => {
  console.log('Tab clicked:', tab.props.name)
}

const renameFolder = (folderId) => {
  const folder = folders.value.find(f => f.id === folderId)
  if (folder && folder.id !== 'default') {
    const newName = prompt('请输入新的收藏夹名称:', folder.name)
    if (newName && newName.trim()) {
      folder.name = newName.trim()
      console.log('Rename folder:', folderId, newName)
    }
  }
}

const deleteFolder = (folderId) => {
  if (folderId === 'default') {
    alert('默认收藏夹不能删除')
    return
  }
  if (confirm('确定要删除这个收藏夹吗？')) {
    const index = folders.value.findIndex(f => f.id === folderId)
    if (index > -1) {
      folders.value.splice(index, 1)
      delete favoritesData.value[folderId]
      if (activeFolderId.value === folderId) {
        activeFolderId.value = folders.value[0].id.toString()
      }
      console.log('Delete folder:', folderId)
    }
  }
}

const handleBatchAction = (command) => {
  console.log('Batch action:', command)
  // 处理批量操作逻辑
}

const handleImportExport = (command) => {
  console.log('Import/export:', command)
  // 处理导入/导出逻辑
}

const handleLectureClick = (row) => {
  router.push(`/student/preview/${row.id}`)
}

const handlePreview = (id) => {
  router.push(`/student/preview/${id}`)
}

const removeFromFolder = (id) => {
  const folderId = activeFolderId.value
  const folderData = favoritesData.value[folderId]
  if (folderData) {
    const index = folderData.findIndex(item => item.id === id)
    if (index > -1) {
      folderData.splice(index, 1)
      console.log('Remove from folder:', id, folderId)
    }
  }
}

const handleMove = (targetFolderId, lectureId) => {
  const sourceFolderId = activeFolderId.value
  if (sourceFolderId !== targetFolderId) {
    const sourceData = favoritesData.value[sourceFolderId]
    const targetData = favoritesData.value[targetFolderId]
    if (sourceData && targetData) {
      const index = sourceData.findIndex(item => item.id === lectureId)
      if (index > -1) {
        const lecture = sourceData.splice(index, 1)[0]
        targetData.push(lecture)
        console.log('Move lecture:', lectureId, 'from', sourceFolderId, 'to', targetFolderId)
      }
    }
  }
}

const goToLectures = () => {
  router.push('/student/lectures')
}

// 生命周期
onMounted(() => {
  // 初始化数据
  console.log('Favorites page mounted')
})
</script>

<style scoped>
.favorites-page {
  padding: 20px 0;
}

/* 顶部操作栏 */
.favorites-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

/* 收藏夹列表区 */
.folder-tabs {
  margin-bottom: 30px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 10px;
}

.folder-tabs-container {
  border-bottom: 1px solid #ebeef5;
}

.tab-actions {
  display: flex;
  gap: 10px;
  padding: 10px 0;
  justify-content: flex-end;
}

.create-folder-form {
  padding: 20px;
  display: flex;
  gap: 10px;
  align-items: center;
}

.create-folder-form .el-input {
  flex: 1;
}

/* 收藏讲义区 */
.favorites-content {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  min-height: 400px;
}

.favorites-list {
  padding: 20px;
}

.lecture-title {
  font-weight: 500;
  color: #303133;
  line-height: 1.4;
}

.lecture-actions {
  display: flex;
  gap: 8px;
}

/* 空状态 */
.empty-state {
  padding: 60px 0;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .favorites-header {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  
  .header-actions {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .create-folder-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .lecture-actions {
    flex-direction: column;
  }
  
  .lecture-actions .el-button {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .favorites-content {
    padding: 10px;
  }
  
  .favorites-list {
    padding: 10px;
  }
  
  .el-table {
    font-size: 12px;
  }
  
  .el-table .el-button {
    padding: 4px 8px;
    font-size: 12px;
  }
}
</style>