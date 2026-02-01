<template>
  <div class="favorites-container">
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">我的收藏</h2>
        <span class="page-subtitle">共 {{ totalFavs }} 份讲义存放在 {{ folders.length }} 个收藏夹中</span>
      </div>
      <div class="header-right">
        <el-button type="primary" :icon="Plus" @click="addFolder">新建收藏夹</el-button>
        <el-button :icon="Download">导出书签</el-button>
      </div>
    </div>

    <div class="favorites-layout mt-24">
      <!-- Left: Folder Sidebar -->
      <div class="folder-sidebar">
        <div class="folder-list">
          <div 
            v-for="folder in folders" 
            :key="folder.id" 
            class="folder-item"
            :class="{ active: activeFolder === folder.id }"
            @click="activeFolder = folder.id"
          >
            <el-icon class="folder-icon">
              <FolderOpened v-if="activeFolder === folder.id" />
              <Folder v-else />
            </el-icon>
            <span class="folder-name">{{ folder.name }}</span>
            <span class="item-count">{{ folder.items.length }}</span>
            
            <el-dropdown trigger="click" class="folder-ops">
              <el-icon @click.stop><MoreFilled /></el-icon>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item :icon="Edit">重命名</el-dropdown-item>
                  <el-dropdown-item :icon="Delete" class="text-danger">删除</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>

      <!-- Right: Content Area -->
      <div class="folder-content">
        <div class="content-toolbar">
          <div class="toolbar-left">
            <el-input 
              v-model="searchKey" 
              placeholder="搜索当前目录内容..." 
              prefix-icon="Search" 
              style="width: 240px"
              clearable
            />
          </div>
          <div class="toolbar-right">
            <el-button-group>
              <el-button :icon="Grid" :type="viewMode === 'grid' ? 'primary' : 'default'" @click="viewMode = 'grid'" />
              <el-button :icon="Memo" :type="viewMode === 'list' ? 'primary' : 'default'" @click="viewMode = 'list'" />
            </el-button-group>
          </div>
        </div>

        <div v-if="currentFolderItems.length > 0" class="items-display mt-20" :class="viewMode">
          <template v-if="viewMode === 'grid'">
            <div v-for="item in currentFolderItems" :key="item.id" class="fav-grid-item">
              <div class="item-visual" @click="$router.push('/student/annotate/' + item.id)">
                <el-icon :size="40" color="#f5222d"><Document /></el-icon>
                <div class="item-overlay"><el-button round type="primary" size="small">继续阅读</el-button></div>
              </div>
              <div class="item-info">
                <h4 class="item-title">{{ item.title }}</h4>
                <div class="item-meta">
                  <span>{{ item.teacher }}</span>
                  <span>{{ item.time }}</span>
                </div>
              </div>
            </div>
          </template>

          <el-table v-else :data="currentFolderItems" class="fav-list-table">
            <el-table-column label="讲义名称" min-width="240">
              <template #default="{ row }">
                <div class="name-cell" @click="$router.push('/student/annotate/' + row.id)">
                  <el-icon class="file-icon"><Document /></el-icon>
                  <span>{{ row.title }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="teacher" label="授课教师" width="120" />
            <el-table-column prop="time" label="收藏时间" width="150" />
            <el-table-column label="操作" width="120" align="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="$router.push('/student/annotate/' + row.id)">查看</el-button>
                <el-button link type="danger" @click="handleRemoveFav(row)">移除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div v-else class="empty-state mt-40">
          <el-empty description="此收藏夹空空如也" :image-size="160">
            <el-button type="primary" round @click="$router.push('/student/lectures')">去发现好讲义</el-button>
          </el-empty>
        </div>
      </div>
    </div>

    <!-- New Folder Dialog -->
    <el-dialog
      v-model="folderDialogVisible"
      title="新建收藏夹"
      width="400px"
    >
      <el-form label-position="top">
        <el-form-item label="名称" required>
          <el-input v-model="newFolderName" placeholder="如：操作系统复习、我的毕设参考" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="newFolderDesc" type="textarea" placeholder="可选填" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="folderDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitFolder">确定创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { 
  Plus, Download, Folder, FolderOpened, MoreFilled, 
  Search, Grid, Memo, Document, Edit, Delete 
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as FavoriteAPI from '@/api/favorite'

const activeFolder = ref<any>(null)
const searchKey = ref('')
const viewMode = ref('grid')
const folderDialogVisible = ref(false)
const newFolderName = ref('')
const newFolderDesc = ref('')
const folders = ref<any[]>([])
const isLoading = ref(false)

onMounted(() => {
  fetchFolders()
})

async function fetchFolders() {
  try {
    isLoading.value = true
    const res = await FavoriteAPI.getFavorites()
    folders.value = (res as any[]) || []
    if (folders.value.length > 0 && !activeFolder.value) {
      activeFolder.value = folders.value[0].id
    }
  } finally {
    isLoading.value = false
  }
}

const totalFavs = computed(() => folders.value.reduce((acc, f) => acc + (f.items?.length || 0), 0))

const currentFolderItems = computed(() => {
  const folder = folders.value.find(f => f.id === activeFolder.value)
  if (!folder || !folder.items) return []
  if (!searchKey.value) return folder.items
  const q = searchKey.value.toLowerCase()
  return folder.items.filter((i: any) => i.title?.toLowerCase().includes(q))
})

const addFolder = () => {
  newFolderName.value = ''
  newFolderDesc.value = ''
  folderDialogVisible.value = true
}

const submitFolder = async () => {
  if (!newFolderName.value) return ElMessage.warning('请输入收藏夹名称')
  try {
    await FavoriteAPI.createFavorite({
      name: newFolderName.value,
      description: newFolderDesc.value
    })
    ElMessage.success('收藏夹创建成功')
    folderDialogVisible.value = false
    fetchFolders()
  } catch (err) {}
}

const handleRemoveFav = (item: any) => {
  ElMessageBox.confirm('确定要移除此收藏吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    await FavoriteAPI.uncollectLecture(item.id)
    ElMessage.success('已移除')
    fetchFolders()
  })
}
</script>

<style scoped>
.favorites-container { padding-bottom: 40px; }

.page-header { display: flex; justify-content: space-between; align-items: flex-end; }
.page-title { margin: 0 0 4px 0; font-size: 28px; font-weight: bold; color: #262626; }
.page-subtitle { font-size: 14px; color: #8c8c8c; }

.favorites-layout { display: flex; gap: 24px; min-height: 600px; }

/* Sidebar */
.folder-sidebar { width: 260px; background: #fff; border-radius: 16px; padding: 12px; height: fit-content; }
.folder-list { display: flex; flex-direction: column; gap: 4px; }
.folder-item {
  display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px;
  cursor: pointer; transition: all 0.3s; color: #595959; position: relative;
}
.folder-item:hover { background: #f5f7fa; color: #1890ff; }
.folder-item.active { background: #e6f7ff; color: #1890ff; font-weight: 600; }

.folder-icon { font-size: 18px; }
.folder-name { flex: 1; font-size: 14px; }
.item-count { font-size: 12px; color: #bfbfbf; font-weight: normal; margin-right: 8px; }

.folder-ops { opacity: 0; transition: opacity 0.3s; }
.folder-item:hover .folder-ops { opacity: 1; }

/* Content Area */
.folder-content { flex: 1; background: #fff; border-radius: 16px; padding: 24px; display: flex; flex-direction: column; }

.content-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }

/* Grid View */
.items-display.grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px;
}
.fav-grid-item {
  border-radius: 12px; overflow: hidden; border: 1px solid #f0f0f0; transition: all 0.3s;
}
.fav-grid-item:hover { transform: translateY(-4px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }

.item-visual {
  height: 120px; background: #f8f9fb; display: flex; align-items: center; justify-content: center;
  position: relative; cursor: pointer;
}
.item-overlay {
  position: absolute; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center;
  opacity: 0; transition: all 0.3s;
}
.item-visual:hover .item-overlay { opacity: 1; }

.item-info { padding: 12px; }
.item-title { font-size: 14px; margin: 0 0 8px 0; color: #262626; height: 40px; overflow: hidden; }
.item-meta { display: flex; justify-content: space-between; font-size: 12px; color: #bfbfbf; }

/* List View */
.fav-list-table :deep(.el-table__row) { cursor: pointer; }
.name-cell { display: flex; align-items: center; gap: 12px; color: #1890ff; font-weight: 500; }
.file-icon { color: #f5222d; }

.mt-24 { margin-top: 24px; }
.mt-20 { margin-top: 20px; }
.mt-40 { margin-top: 40px; }
.text-danger { color: #f5222d; }
</style>