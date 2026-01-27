<template>
  <div class="teacher-lectures">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <h2 class="page-title">我的讲义</h2>
      <div class="page-actions">
        <el-upload
          class="upload-btn"
          action="#"
          :auto-upload="false"
          :on-change="handleFileChange"
          :multiple="true"
        >
          <el-button type="primary" size="small">
            <el-icon><Upload /></el-icon>
            上传讲义
          </el-button>
        </el-upload>
        <el-dropdown>
          <el-button size="small">
            批量操作
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleBatchPublish">批量发布</el-dropdown-item>
              <el-dropdown-item @click="handleBatchUnpublish">批量下架</el-dropdown-item>
              <el-dropdown-item @click="handleBatchDelete">批量删除</el-dropdown-item>
              <el-dropdown-item @click="handleBatchShare">批量分享</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
    
    <!-- 搜索和筛选 -->
    <div class="search-filter">
      <el-card shadow="hover" class="search-card">
        <div class="search-content">
          <div class="search-row">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索讲义名称、标签"
              prefix-icon="Search"
              size="small"
              class="search-input"
            >
              <template #append>
                <el-button size="small" @click="handleSearch">搜索</el-button>
              </template>
            </el-input>
            <el-select
              v-model="categoryFilter"
              placeholder="选择分类"
              size="small"
              class="category-select"
            >
              <el-option label="全部分类" value="" />
              <el-option v-for="category in categories" :key="category.id" :label="category.name" :value="category.id" />
            </el-select>
            <el-select
              v-model="statusFilter"
              placeholder="选择状态"
              size="small"
              class="status-select"
            >
              <el-option label="全部状态" value="" />
              <el-option label="已发布" value="published" />
              <el-option label="未分享" value="unshared" />
              <el-option label="草稿" value="draft" />
            </el-select>
          </div>
          <div class="filter-row">
            <div class="tag-filter">
              <span class="filter-label">标签：</span>
              <el-tag
                v-for="tag in tags"
                :key="tag.id"
                :effect="selectedTags.includes(tag.id) ? 'dark' : 'plain'"
                :class="{ 'selected-tag': selectedTags.includes(tag.id) }"
                @click="toggleTag(tag.id)"
              >
                {{ tag.name }}
              </el-tag>
            </div>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 讲义列表 -->
    <div class="lectures-list">
      <el-card shadow="hover" class="list-card">
        <div class="list-header">
          <div class="list-info">
            共 {{ filteredLectures.length }} 个讲义
          </div>
          <el-select v-model="sortBy" size="small" @change="handleSort">
            <el-option label="最新上传" value="uploadTime" />
            <el-option label="最近修改" value="updateTime" />
            <el-option label="名称排序" value="name" />
          </el-select>
        </div>
        
        <!-- 讲义表格 -->
        <el-table
          :data="filteredLectures"
          style="width: 100%"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="cover" label="封面" width="80">
            <template #default="scope">
              <el-image
                :src="scope.row.cover"
                fit="cover"
                :preview-src-list="[scope.row.cover]"
                style="width: 60px; height: 80px; object-fit: cover"
              />
            </template>
          </el-table-column>
          <el-table-column prop="name" label="讲义名称">
            <template #default="scope">
              <div class="lecture-name">
                <span>{{ scope.row.name }}</span>
                <el-tag v-if="scope.row.status === 'published'" size="small" type="success">已发布</el-tag>
                <el-tag v-else-if="scope.row.status === 'unshared'" size="small" type="warning">未分享</el-tag>
                <el-tag v-else size="small" type="info">草稿</el-tag>
              </div>
              <div class="lecture-meta">
                <span class="meta-item">{{ scope.row.size }}</span>
                <span class="meta-item">{{ scope.row.pages }} 页</span>
                <span class="meta-item">{{ scope.row.uploadTime }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="category" label="分类" width="120">
            <template #default="scope">
              <el-tag size="small">{{ scope.row.category }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="tags" label="标签" width="180">
            <template #default="scope">
              <div class="lecture-tags">
                <el-tag
                  v-for="tag in scope.row.tags"
                  :key="tag"
                  size="small"
                  effect="plain"
                  class="tag-item"
                >
                  {{ tag }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="views" label="浏览量" width="80">
            <template #default="scope">
              <div class="view-count">
                <el-icon><View /></el-icon>
                {{ scope.row.views }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="actions" label="操作" width="200">
            <template #default="scope">
              <div class="action-buttons">
                <el-button size="small" @click="handlePreview(scope.row.id)">
                  预览
                </el-button>
                <el-button size="small" @click="handleEdit(scope.row.id)">
                  编辑
                </el-button>
                <el-button
                  size="small"
                  :type="scope.row.status === 'published' ? 'danger' : 'success'"
                  @click="handlePublish(scope.row.id, scope.row.status === 'published')"
                >
                  {{ scope.row.status === 'published' ? '下架' : '发布' }}
                </el-button>
                <el-button size="small" type="danger" @click="handleDelete(scope.row.id)">
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页 -->
        <div class="pagination">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="filteredLectures.length"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>
    
    <!-- 上传对话框 -->
    <el-dialog
      v-model="uploadDialogVisible"
      title="上传讲义"
      width="500px"
    >
      <div class="upload-dialog">
        <el-upload
          class="upload-area"
          action="#"
          :auto-upload="false"
          :on-change="handleUploadFileChange"
          :multiple="true"
          drag
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">
            拖拽文件到此处，或 <em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              支持 PDF、Word、Excel 格式，单个文件不超过 50MB
            </div>
          </template>
        </el-upload>
        <div v-if="uploadFiles.length > 0" class="upload-files">
          <h4>待上传文件：</h4>
          <el-list>
            <el-list-item v-for="(file, index) in uploadFiles" :key="index">
              <div class="file-info">
                <el-icon><Document /></el-icon>
                <span>{{ file.name }}</span>
                <span class="file-size">{{ formatFileSize(file.size) }}</span>
              </div>
              <el-button size="small" type="danger" circle @click="removeUploadFile(index)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </el-list-item>
          </el-list>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="uploadDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleUploadSubmit">开始上传</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Upload, UploadFilled, ArrowDown, Search, 
  View, Document, Delete 
} from '@element-plus/icons-vue'
import { useAuthStore } from '../../store/modules/auth'

const router = useRouter()
const authStore = useAuthStore()

// 状态变量
const searchKeyword = ref('')
const categoryFilter = ref('')
const statusFilter = ref('')
const selectedTags = ref([])
const sortBy = ref('uploadTime')
const currentPage = ref(1)
const pageSize = ref(10)
const selectedLectures = ref([])
const uploadDialogVisible = ref(false)
const uploadFiles = ref([])

// 分类数据
const categories = ref([
  { id: 1, name: '计算机科学' },
  { id: 2, name: '数学' },
  { id: 3, name: '物理' },
  { id: 4, name: '化学' },
  { id: 5, name: '生物' },
  { id: 6, name: '其他' }
])

// 标签数据
const tags = ref([
  { id: 1, name: '基础' },
  { id: 2, name: '进阶' },
  { id: 3, name: '高级' },
  { id: 4, name: '实验' },
  { id: 5, name: '理论' },
  { id: 6, name: '考试' },
  { id: 7, name: '复习' }
])

// 讲义数据
const lectures = ref([
  {
    id: 1,
    name: 'SpringBoot核心教程 V2.1',
    cover: 'https://cube.elemecdn.com/6/94/4d3ea53c084bad6931a56d5158a48jpeg.jpeg',
    size: '2.3MB',
    pages: 20,
    uploadTime: '2026-01-27 10:30',
    updateTime: '2026-01-27 10:30',
    category: '计算机科学',
    tags: ['基础', '进阶'],
    status: 'published',
    views: 156
  },
  {
    id: 2,
    name: '微服务架构设计',
    cover: 'https://cube.elemecdn.com/9/3f/e358a4c73f4baa3202b6ddf9de670jpeg.jpeg',
    size: '3.1MB',
    pages: 35,
    uploadTime: '2026-01-26 16:45',
    updateTime: '2026-01-26 16:45',
    category: '计算机科学',
    tags: ['高级', '理论'],
    status: 'published',
    views: 89
  },
  {
    id: 3,
    name: '数据库优化指南',
    cover: 'https://cube.elemecdn.com/3/28/30d738379399098404f78be19650fpng.png',
    size: '1.8MB',
    pages: 18,
    uploadTime: '2026-01-25 09:15',
    updateTime: '2026-01-25 09:15',
    category: '计算机科学',
    tags: ['进阶', '实践'],
    status: 'unshared',
    views: 45
  },
  {
    id: 4,
    name: '高等数学上册知识点总结',
    cover: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    size: '1.5MB',
    pages: 25,
    uploadTime: '2026-01-24 14:20',
    updateTime: '2026-01-24 14:20',
    category: '数学',
    tags: ['基础', '复习'],
    status: 'published',
    views: 234
  },
  {
    id: 5,
    name: '大学物理实验指导书',
    cover: 'https://cube.elemecdn.com/1/8e/aeffeb4839c3e780908a3c796426bpng.png',
    size: '2.7MB',
    pages: 42,
    uploadTime: '2026-01-23 11:45',
    updateTime: '2026-01-23 11:45',
    category: '物理',
    tags: ['实验', '基础'],
    status: 'draft',
    views: 0
  }
])

// 过滤后的讲义
const filteredLectures = computed(() => {
  let result = [...lectures.value]
  
  // 搜索关键词过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(lecture => 
      lecture.name.toLowerCase().includes(keyword) ||
      lecture.tags.some(tag => tag.toLowerCase().includes(keyword))
    )
  }
  
  // 分类过滤
  if (categoryFilter.value) {
    result = result.filter(lecture => lecture.category === categoryFilter.value)
  }
  
  // 状态过滤
  if (statusFilter.value) {
    result = result.filter(lecture => lecture.status === statusFilter.value)
  }
  
  // 标签过滤
  if (selectedTags.value.length > 0) {
    result = result.filter(lecture => 
      selectedTags.value.some(tagId => 
        lecture.tags.includes(tags.value.find(t => t.id === tagId)?.name)
      )
    )
  }
  
  // 排序
  result.sort((a, b) => {
    switch (sortBy.value) {
      case 'uploadTime':
        return new Date(b.uploadTime) - new Date(a.uploadTime)
      case 'updateTime':
        return new Date(b.updateTime) - new Date(a.updateTime)
      case 'name':
        return a.name.localeCompare(b.name)
      default:
        return 0
    }
  })
  
  return result
})

// 处理文件上传
const handleFileChange = (file) => {
  uploadFiles.value = [file]
  uploadDialogVisible.value = true
}

const handleUploadFileChange = (file, fileList) => {
  uploadFiles.value = fileList
}

const removeUploadFile = (index) => {
  uploadFiles.value.splice(index, 1)
}

const handleUploadSubmit = () => {
  // 模拟上传
  setTimeout(() => {
    uploadDialogVisible.value = false
    uploadFiles.value = []
    // 这里可以添加上传成功后的逻辑
    console.log('上传成功')
  }, 1000)
}

// 处理搜索
const handleSearch = () => {
  currentPage.value = 1
}

// 处理标签切换
const toggleTag = (tagId) => {
  const index = selectedTags.value.indexOf(tagId)
  if (index > -1) {
    selectedTags.value.splice(index, 1)
  } else {
    selectedTags.value.push(tagId)
  }
}

// 处理排序
const handleSort = () => {
  currentPage.value = 1
}

// 处理选择
const handleSelectionChange = (selection) => {
  selectedLectures.value = selection
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 批量操作
const handleBatchPublish = () => {
  if (selectedLectures.value.length === 0) {
    console.log('请选择要操作的讲义')
    return
  }
  console.log('批量发布', selectedLectures.value)
}

const handleBatchUnpublish = () => {
  if (selectedLectures.value.length === 0) {
    console.log('请选择要操作的讲义')
    return
  }
  console.log('批量下架', selectedLectures.value)
}

const handleBatchDelete = () => {
  if (selectedLectures.value.length === 0) {
    console.log('请选择要操作的讲义')
    return
  }
  console.log('批量删除', selectedLectures.value)
}

const handleBatchShare = () => {
  if (selectedLectures.value.length === 0) {
    console.log('请选择要操作的讲义')
    return
  }
  console.log('批量分享', selectedLectures.value)
}

// 单个操作
const handlePreview = (id) => {
  router.push(`/teacher/preview/${id}`)
}

const handleEdit = (id) => {
  console.log('编辑讲义', id)
}

const handlePublish = (id, isPublished) => {
  console.log(isPublished ? '下架讲义' : '发布讲义', id)
}

const handleDelete = (id) => {
  console.log('删除讲义', id)
}

// 工具函数
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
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
.teacher-lectures {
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

/* 搜索和筛选 */
.search-filter {
  margin-bottom: 24px;
}

.search-content {
  padding: 20px;
}

.search-row {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
  align-items: center;
}

.search-input {
  flex: 1;
}

.category-select,
.status-select {
  width: 150px;
}

.filter-row {
  margin-top: 15px;
}

.tag-filter {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}

.selected-tag {
  background-color: #1A73E8 !important;
  color: white !important;
}

/* 讲义列表 */
.lectures-list {
  margin-bottom: 24px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.list-info {
  font-size: 14px;
  color: #606266;
}

/* 讲义表格 */
.lecture-name {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 5px;
}

.lecture-meta {
  display: flex;
  gap: 15px;
  font-size: 12px;
  color: #909399;
}

.meta-item {
  display: flex;
  align-items: center;
}

.lecture-tags {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.tag-item {
  margin-bottom: 5px;
}

.view-count {
  display: flex;
  align-items: center;
  gap: 5px;
  justify-content: center;
}

.action-buttons {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

/* 分页 */
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 上传对话框 */
.upload-area {
  margin-bottom: 20px;
}

.upload-files {
  margin-top: 20px;
}

.upload-files h4 {
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 500;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
}

.file-size {
  font-size: 12px;
  color: #909399;
  margin-left: auto;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .search-row {
    flex-wrap: wrap;
  }
  
  .search-input {
    flex: 1 1 100%;
  }
  
  .category-select,
  .status-select {
    flex: 1;
    min-width: 120px;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .page-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .tag-filter {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .action-buttons .el-button {
    width: 100%;
    justify-content: center;
  }
}
</style>