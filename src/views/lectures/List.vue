<template>
  <div class="lectures-container">
    <!-- Search & Filter Bar -->
    <el-card shadow="never" class="filter-card">
      <div class="filter-header">
        <div class="left">
          <el-input
            v-model="searchQuery"
            placeholder="搜索讲义名称、标签或版本备注..."
            :prefix-icon="Search"
            style="width: 320px"
            clearable
          />
          <el-button :icon="Filter" @click="showAdvancedFilter = !showAdvancedFilter" class="ml-10">
            高级筛选
            <el-icon class="el-icon--right"><ArrowDown v-if="!showAdvancedFilter"/><ArrowUp v-else /></el-icon>
          </el-button>
        </div>
        <div class="right">
          <el-button type="primary" :icon="Upload" @click="uploadDialogVisible = true">上传讲义</el-button>
          <el-button :icon="Refresh" circle @click="refreshList" />
        </div>
      </div>

      <el-collapse-transition>
        <div v-show="showAdvancedFilter" class="advanced-filter">
          <el-form :inline="true" size="default">
            <el-form-item label="课程分类">
              <el-select v-model="filter.category" placeholder="请选择" style="width: 160px">
                <el-option label="计算机/本科" value="1" />
                <el-option label="软件工程" value="2" />
              </el-select>
            </el-form-item>
            <el-form-item label="分享状态">
              <el-checkbox-group v-model="filter.status">
                <el-checkbox label="published">已发布</el-checkbox>
                <el-checkbox label="unshared">未分享</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="更新时间">
              <el-date-picker v-model="filter.date" type="daterange" range-separator="-" style="width: 240px" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" link>重置筛选</el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-collapse-transition>
    </el-card>

    <!-- Main Content -->
    <div class="content-wrapper mt-20">
      <div class="view-header">
        <div class="view-info">
          <span class="total-text">全部讲义 ({{ lectures.length }})</span>
          <el-divider direction="vertical" />
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button label="table"><el-icon><Menu /></el-icon></el-radio-button>
            <el-radio-button label="card"><el-icon><Grid /></el-icon></el-radio-button>
          </el-radio-group>
        </div>
        <div class="view-sort">
          <span>排序方式：</span>
          <el-select v-model="sortBy" size="small" style="width: 120px">
            <el-option label="最近更新" value="update" />
            <el-option label="访问最多" value="views" />
            <el-option label="文件大小" value="size" />
          </el-select>
        </div>
      </div>

      <!-- Table View -->
      <el-card v-if="viewMode === 'table'" shadow="never" class="table-card mt-10">
        <el-table 
          :data="lectures" 
          style="width: 100%" 
          @selection-change="handleSelectionChange"
          highlight-current-row
        >
          <el-table-column type="selection" width="50" />
          <el-table-column label="讲义封面" width="90">
            <template #default="{ row }">
              <div class="table-cover">
                <el-image :src="row.cover" fit="cover" />
                <div class="format-tag">{{ row.format }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="基本信息" min-width="250">
            <template #default="{ row }">
              <div class="info-cell">
                <div class="title-row">
                  <span class="lecture-title" @click="handlePreview(row)">{{ row.title }}</span>
                  <el-tag v-if="row.isNew" size="small" type="danger" effect="dark" class="ml-4">NEW</el-tag>
                </div>
                <div class="tag-row">
                  <el-tag v-for="t in row.tags" :key="t" size="small" class="mr-4">{{ t }}</el-tag>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="version" label="当前版本" width="100">
            <template #default="{ row }">
              <el-tooltip content="点击查看历史版本" placement="top">
                <el-button link type="primary" @click="showVersionHistory(row)">{{ row.version }}</el-button>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column label="活跃数据" width="180">
            <template #default="{ row }">
              <div class="data-cell">
                <div class="data-item"><el-icon><View /></el-icon> {{ row.views }}</div>
                <div class="data-item"><el-icon><ChatDotSquare /></el-icon> {{ row.comments }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-badge :is-dot="row.status === '已发布'" :type="getStatusType(row.status)">
                <span class="status-text">{{ row.status }}</span>
              </el-badge>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <div class="action-btns">
                <el-button link type="primary" :icon="View" @click="handlePreview(row)">预览</el-button>
                <el-button link type="primary" :icon="MagicStick" @click="handleOnlineEdit(row)">在线修改</el-button>
                <el-button link type="primary" :icon="Edit" @click="handleEdit(row)">属性</el-button>
                <el-dropdown trigger="click">
                  <el-button link type="primary" :icon="MoreFilled" />
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item :icon="Share" @click="handleShare(row)">分享讲义</el-dropdown-item>
                      <el-dropdown-item :icon="Download">下载源文件</el-dropdown-item>
                      <el-dropdown-item divided type="danger" :icon="Delete">彻底删除</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- Card View -->
      <div v-else class="card-grid mt-10">
        <el-row :gutter="20">
          <el-col v-for="item in lectures" :key="item.id" :span="6">
            <el-card shadow="hover" class="lecture-card" :body-style="{ padding: '0px' }">
              <div class="card-media">
                <el-image :src="item.cover" fit="cover" class="main-img" />
                <div class="card-overlay">
                  <el-button type="primary" circle :icon="View" @click="handlePreview(item)" />
                  <el-button type="success" circle :icon="Edit" @click="handleEdit(item)" />
                </div>
                <div class="format-badge">{{ item.format }}</div>
              </div>
              <div class="card-body">
                <h4 class="card-title">{{ item.title }}</h4>
                <div class="card-meta">
                  <span>{{ item.version }}</span>
                  <span>{{ item.views }} 访问</span>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>

    <!-- Batch Action Float Bar -->
    <transition name="el-zoom-in-bottom">
      <div v-if="selection.length > 0" class="batch-bar">
        <div class="selection-info">已选择 <b>{{ selection.length }}</b> 份讲义</div>
        <div class="batch-actions">
          <el-button type="primary" :icon="Share">批量分享</el-button>
          <el-button type="warning" :icon="FolderOpened">转移分类</el-button>
          <el-button type="danger" :icon="Delete">批量删除</el-button>
          <el-divider direction="vertical" />
          <el-button link @click="clearSelection">取消选择</el-button>
        </div>
      </div>
    </transition>

    <!-- Upload Dialog -->
    <el-dialog
      v-model="uploadDialogVisible"
      title="上传新讲义"
      width="600px"
      @closed="resetUploadForm"
    >
      <el-form :model="uploadForm" label-width="100px" label-position="top">
        <el-form-item label="讲义文件" required>
          <el-upload
            class="lecture-uploader"
            drag
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            :limit="1"
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或 <em>点击上传</em>
              <div class="el-upload__tip">支持 PDF, Word, PPT 格式，文件不超过 50MB</div>
            </div>
          </el-upload>
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="讲义标题" required>
              <el-input v-model="uploadForm.title" placeholder="如：Java核心技术卷一" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属课程" required>
              <el-select v-model="uploadForm.course" placeholder="请选择课程" style="width: 100%">
                <el-option label="计算机科学" value="cs" />
                <el-option label="软件工程" value="se" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="标签设置">
          <el-select
            v-model="uploadForm.tags"
            multiple
            filterable
            allow-create
            default-first-option
            placeholder="为讲义添加标签，方便搜索"
            style="width: 100%"
          >
            <el-option label="基础课" value="基础" />
            <el-option label="考研" value="考研" />
            <el-option label="实战" value="实战" />
          </el-select>
        </el-form-item>

        <el-form-item label="分享权限">
          <el-radio-group v-model="uploadForm.privacy">
            <el-radio label="private">仅自己可见</el-radio>
            <el-radio label="shared">公开分享</el-radio>
            <el-radio label="class">指定班级可见</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="isUploading" @click="submitUpload">
          开始上传并解析
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Search, Filter, Refresh, Upload, Menu, Grid, View, Edit, 
  Share, Download, Delete, MoreFilled, ArrowDown, ArrowUp,
  ChatDotSquare, FolderOpened, MagicStick, UploadFilled
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as LectureAPI from '@/api/lecture'

const router = useRouter()
const viewMode = ref('table')
const searchQuery = ref('')
const showAdvancedFilter = ref(false)
const uploadDialogVisible = ref(false)
const isUploading = ref(false)
const sortBy = ref('update')
const selection = ref<any[]>([])
const lectures = ref<any[]>([])
const isLoading = ref(false)

const uploadForm = reactive({
  title: '',
  course: '',
  tags: [],
  privacy: 'private',
  file: null as File | null
})

onMounted(() => {
  refreshList()
})

const refreshList = async () => {
  try {
    isLoading.value = true
    const res = await LectureAPI.getLectures({ 
      q: searchQuery.value,
      sort: sortBy.value,
      ...filter
    })
    lectures.value = (res as any[]) || []
  } finally {
    isLoading.value = false
  }
}

const handleFileChange = (file: any) => {
  uploadForm.file = file.raw
}

const submitUpload = async () => {
  if (!uploadForm.file) {
    ElMessage.warning('请选择要上传的文件')
    return
  }
  
  try {
    isUploading.value = true
    const formData = new FormData()
    formData.append('file', uploadForm.file)
    formData.append('title', uploadForm.title)
    formData.append('course', uploadForm.course)
    formData.append('tags', JSON.stringify(uploadForm.tags))
    formData.append('privacy', uploadForm.privacy)
    
    await LectureAPI.uploadLecture(formData)
    ElMessage.success('讲义上传并解析成功')
    uploadDialogVisible.value = false
    refreshList()
  } finally {
    isUploading.value = false
  }
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('确定要永久删除这份讲义吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    await LectureAPI.deleteLecture(row.id)
    ElMessage.success('删除成功')
    refreshList()
  })
}

const resetUploadForm = () => {
  uploadForm.title = ''
  uploadForm.course = ''
  uploadForm.tags = []
  uploadForm.privacy = 'private'
  uploadForm.file = null
}

const filter = reactive({
  category: '',
  status: [],
  date: null
})

const getStatusType = (status: string) => {
  return status === '已发布' ? 'success' : 'info'
}

const handleSelectionChange = (val: any[]) => {
  selection.value = val
}

const clearSelection = () => {
  selection.value = []
}

const handlePreview = (row: any) => router.push(`/teacher/annotate/${row.id}`)
const handleShare = (row: any) => router.push(`/teacher/share/${row.id}`)
const handleOnlineEdit = (row: any) => router.push(`/teacher/editor/${row.id}`)
const handleEdit = (row: any) => { /* 属性编辑逻辑 */ }
const showVersionHistory = (row: any) => { /* 版本历史逻辑 */ }
</script>

<style scoped>
.lectures-container { padding-bottom: 80px; }

.filter-card { border: none; border-radius: 12px; }
.filter-header { display: flex; justify-content: space-between; align-items: center; }
.filter-header .left { display: flex; align-items: center; }

.advanced-filter { margin-top: 20px; padding-top: 20px; border-top: 1px solid #f2f6fc; }

.view-header { display: flex; justify-content: space-between; align-items: center; padding: 0 4px; }
.view-info { display: flex; align-items: center; gap: 12px; }
.total-text { font-size: 14px; font-weight: 600; color: #303133; }
.view-sort { font-size: 13px; color: #909399; }

.table-card { border: none; border-radius: 12px; }

.table-cover {
  width: 64px; height: 84px; border-radius: 4px; overflow: hidden; position: relative;
  background: #f5f7fa; border: 1px solid #ebeef5;
}
.format-tag {
  position: absolute; bottom: 0; left: 0; right: 0; background: rgba(0,0,0,0.6);
  color: #fff; font-size: 10px; text-align: center; padding: 2px 0;
}

.lecture-title { font-weight: 600; color: #409EFF; cursor: pointer; }
.lecture-title:hover { text-decoration: underline; }

.tag-row { margin-top: 8px; }

.data-cell { display: flex; flex-direction: column; gap: 4px; }
.data-item { font-size: 12px; color: #909399; display: flex; align-items: center; gap: 4px; }

.status-text { font-size: 13px; }

.batch-bar {
  position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
  background: #1a1a1a; color: #fff; padding: 12px 24px; border-radius: 40px;
  display: flex; align-items: center; gap: 32px; z-index: 1000;
  box-shadow: 0 8px 24px rgba(0,0,0,0.2);
}
.selection-info b { color: #409EFF; }
.batch-actions { display: flex; align-items: center; gap: 8px; }

.lecture-uploader :deep(.el-upload-dragger) {
  padding: 40px;
}

/* Card styles inherited and slightly tweaked for width */
.card-grid .lecture-card { border: none; transition: all 0.3s; }
.card-media { position: relative; height: 220px; overflow: hidden; }
.card-overlay { 
  position: absolute; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center;
  gap: 12px; opacity: 0; transition: opacity 0.3s;
}
.card-media:hover .card-overlay { opacity: 1; }
.format-badge { position: absolute; top: 10px; right: 10px; background: #fff; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; }

.card-body { padding: 16px; }
.card-title { margin: 0 0 8px 0; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.card-meta { display: flex; justify-content: space-between; font-size: 12px; color: #909399; }

.ml-10 { margin-left: 10px; }
.ml-4 { margin-left: 4px; }
.mr-4 { margin-right: 4px; }
.mt-10 { margin-top: 10px; }
.mt-20 { margin-top: 20px; }
</style>