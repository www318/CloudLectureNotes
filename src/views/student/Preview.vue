<template>
  <div class="preview-page">
    <!-- 顶部工具栏 -->
    <div class="preview-toolbar">
      <div class="toolbar-left">
        <h3 class="lecture-title">{{ lectureInfo.title }}</h3>
        <div class="page-controls">
          <span class="page-info">
            {{ currentPage }}/{{ totalPages }}
          </span>
          <el-input-number
            v-model="currentPage"
            :min="1"
            :max="totalPages"
            @change="handlePageChange"
            size="small"
            class="page-input"
          />
        </div>
        <div class="zoom-controls">
          <el-button size="small" @click="zoomOut">-</el-button>
          <span class="zoom-level">{{ zoomLevel }}%</span>
          <el-button size="small" @click="zoomIn">+</el-button>
        </div>
      </div>
      <div class="toolbar-center">
        <div class="annotation-tools">
          <el-button
            size="small"
            :type="activeTool === 'text' ? 'primary' : ''"
            @click="setActiveTool('text')"
          >
            <el-icon><Edit /></el-icon> 文字备注
          </el-button>
          <el-button
            size="small"
            :type="activeTool === 'highlight' ? 'primary' : ''"
            @click="setActiveTool('highlight')"
          >
            <el-icon><Brush /></el-icon> 高亮
          </el-button>
          <el-button
            size="small"
            :type="activeTool === 'arrow' ? 'primary' : ''"
            @click="setActiveTool('arrow')"
          >
            <el-icon><ArrowRight /></el-icon> 箭头
          </el-button>
          <el-button
            size="small"
            :type="activeTool === 'note' ? 'primary' : ''"
            @click="setActiveTool('note')"
          >
            <el-icon><Document /></el-icon> 便签
          </el-button>
          <el-button
            size="small"
            :type="activeTool === 'eraser' ? 'primary' : ''"
            @click="setActiveTool('eraser')"
          >
            <el-icon><Delete /></el-icon> 橡皮擦
          </el-button>
        </div>
      </div>
      <div class="toolbar-right">
        <el-button size="small" @click="handleDownload">
          <el-icon><Download /></el-icon> 下载原文件
        </el-button>
        <el-button size="small" @click="handleFavorite">
          <el-icon :class="{ 'is-favorite': isFavorite }">
            {{ isFavorite ? 'StarFilled' : 'Star' }}
          </el-icon> {{ isFavorite ? '已收藏' : '收藏' }}
        </el-button>
        <el-button size="small" @click="handleShare">
          <el-icon><Share /></el-icon> 分享
        </el-button>
        <el-button size="small" @click="handleBack">
          <el-icon><ArrowLeft /></el-icon> 返回列表
        </el-button>
      </div>
    </div>
    
    <!-- 双栏布局 -->
    <div class="preview-container">
      <!-- 左侧：预览区域 -->
      <div class="preview-area">
        <div class="pdf-container" ref="pdfContainer">
          <!-- PDF.js 渲染区域 -->
          <div class="pdf-content" v-if="pdfLoaded">
            <div
              v-for="page in totalPages"
              :key="page"
              class="pdf-page"
              :style="{ transform: `scale(${zoomLevel / 100})` }"
            >
              <!-- PDF.js 渲染的页面内容 -->
              <div class="pdf-canvas-container" ref="pdfPages">
                <!-- PDF.js 将在此处渲染 canvas 元素 -->
                <img :src="`https://via.placeholder.com/800x1131/ffffff/333333?text=PDF+Page+${page}`" :alt="`Page ${page}`" />
              </div>
              <!-- 批注标记示例 -->
              <div class="annotation-marker highlight" v-if="page === 1" style="top: 20%; left: 10%; width: 60%;">
                <div class="annotation-content">这里的自动配置原理需要重点理解</div>
              </div>
            </div>
          </div>
          <div class="pdf-loading" v-else>
            <el-icon class="loading-icon"><Loading /></el-icon>
            <span>加载中...</span>
          </div>
        </div>
      </div>
      
      <!-- 右侧：批注管理区 -->
      <div class="annotation-panel">
        <div class="panel-header">
          <h4>我的批注（共{{ annotations.length }}条）</h4>
          <el-button size="small" @click="togglePanel">{{ panelCollapsed ? '展开' : '收起' }}</el-button>
        </div>
        <div class="panel-content" v-if="!panelCollapsed">
          <div class="annotation-search">
            <el-input
              v-model="annotationSearch"
              placeholder="按页码/内容检索批注"
              @keyup.enter="handleAnnotationSearch"
              prefix-icon="Search"
            />
          </div>
          <div class="annotation-list">
            <div
              v-for="annotation in filteredAnnotations"
              :key="annotation.id"
              class="annotation-item"
              @click="scrollToAnnotation(annotation.page)"
            >
              <div class="annotation-header">
                <span class="annotation-page">第{{ annotation.page }}页</span>
                <span class="annotation-type">{{ getAnnotationTypeText(annotation.type) }}</span>
              </div>
              <div class="annotation-content">{{ annotation.content }}</div>
              <div class="annotation-actions">
                <el-button size="small" @click.stop="editAnnotation(annotation.id)">
                  <el-icon><Edit /></el-icon> 编辑
                </el-button>
                <el-button size="small" @click.stop="deleteAnnotation(annotation.id)">
                  <el-icon><Delete /></el-icon> 删除
                </el-button>
              </div>
            </div>
          </div>
          <div class="annotation-actions-bottom">
            <el-button size="small" @click="batchDeleteAnnotations">
              <el-icon><Delete /></el-icon> 批量删除
            </el-button>
            <el-button size="small" type="primary" @click="exportAnnotations">
              <el-icon><Download /></el-icon> 导出批注
            </el-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 底部状态栏 -->
    <div class="preview-statusbar">
      <div class="status-left">
        <span>第 {{ currentPage }} 页 / 共 {{ totalPages }} 页</span>
      </div>
      <div class="status-center">
        <span>批注数量：{{ annotations.length }} 条</span>
      </div>
      <div class="status-right">
        <span>存储使用：{{ storageUsed }} / {{ storageTotal }} ({{ storagePercentage }}%)</span>
        <el-button size="small" type="text" @click="requestStorageUpgrade">申请扩容</el-button>
      </div>
    </div>
    
    <!-- 移动端底部工具栏 -->
    <div class="mobile-toolbar" v-if="isMobile">
      <el-button size="small" @click="handleBack">
        <el-icon><ArrowLeft /></el-icon> 返回
      </el-button>
      <el-dropdown @command="setActiveTool">
        <el-button size="small">
          <el-icon><Edit /></el-icon> 批注工具
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="text">文字备注</el-dropdown-item>
            <el-dropdown-item command="highlight">高亮</el-dropdown-item>
            <el-dropdown-item command="arrow">箭头</el-dropdown-item>
            <el-dropdown-item command="note">便签</el-dropdown-item>
            <el-dropdown-item command="eraser">橡皮擦</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-button size="small" @click="handleDownload">
        <el-icon><Download /></el-icon> 下载
      </el-button>
      <el-button size="small" @click="handleFavorite">
        <el-icon :class="{ 'is-favorite': isFavorite }">
          {{ isFavorite ? 'StarFilled' : 'Star' }}
        </el-icon>
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useLectureStore } from '../../store/modules/lecture'
import { useAuthStore } from '../../store/modules/auth'
import { Edit, Brush, ArrowRight, Document, Delete, Download, Star, StarFilled, Share, ArrowLeft, Search, Loading } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const lectureStore = useLectureStore()
const authStore = useAuthStore()

// 状态管理
const pdfContainer = ref(null)
const currentPage = ref(1)
const totalPages = ref(20)
const zoomLevel = ref(100)
const activeTool = ref('text')
const pdfLoaded = ref(false)
const isFavorite = ref(false)
const panelCollapsed = ref(false)
const annotationSearch = ref('')
const isMobile = ref(false)

// 讲义信息
const lectureInfo = ref({
  title: 'SpringBoot实战教程 V1.0',
  author: '张三',
  pages: 20,
  size: '2.5MB'
})

// 模拟批注数据
const annotations = ref([
  {
    id: 1,
    page: 1,
    type: 'highlight',
    content: '这里的自动配置原理需要重点理解',
    position: { top: '20%', left: '10%' },
    created: '2026-01-27 10:30'
  },
  {
    id: 2,
    page: 3,
    type: 'text',
    content: '注意：此配置在生产环境中需要修改',
    position: { top: '40%', left: '15%' },
    created: '2026-01-27 11:15'
  },
  {
    id: 3,
    page: 5,
    type: 'note',
    content: '推荐使用 application.yml 格式',
    position: { top: '30%', left: '20%' },
    created: '2026-01-27 14:20'
  },
  {
    id: 4,
    page: 8,
    type: 'arrow',
    content: '指向核心配置类',
    position: { top: '50%', left: '25%' },
    created: '2026-01-27 16:45'
  }
])

// 存储使用情况
const storageUsed = ref('2.3GB')
const storageTotal = ref('5GB')
const storagePercentage = ref(46)

// 计算属性
const filteredAnnotations = computed(() => {
  if (!annotationSearch.value.trim()) {
    return annotations.value
  }
  const keyword = annotationSearch.value.toLowerCase()
  return annotations.value.filter(annotation => 
    annotation.content.toLowerCase().includes(keyword) || 
    annotation.page.toString().includes(keyword)
  )
})

// 方法
const handlePageChange = (page) => {
  console.log('Page changed:', page)
  // 处理页码变化逻辑
}

const zoomIn = () => {
  if (zoomLevel.value < 200) {
    zoomLevel.value += 10
  }
}

const zoomOut = () => {
  if (zoomLevel.value > 50) {
    zoomLevel.value -= 10
  }
}

const setActiveTool = (tool) => {
  activeTool.value = tool
  console.log('Active tool:', tool)
}

const handleDownload = () => {
  console.log('Download original file')
  // 处理下载逻辑
}

const handleFavorite = () => {
  isFavorite.value = !isFavorite.value
  console.log('Toggle favorite:', isFavorite.value)
}

const handleShare = () => {
  console.log('Share lecture')
  // 处理分享逻辑
}

const handleBack = () => {
  router.push('/student/lectures')
}

const togglePanel = () => {
  panelCollapsed.value = !panelCollapsed.value
}

const handleAnnotationSearch = () => {
  console.log('Search annotations:', annotationSearch.value)
}

const scrollToAnnotation = (page) => {
  currentPage.value = page
  console.log('Scroll to annotation on page:', page)
}

const getAnnotationTypeText = (type) => {
  const typeMap = {
    text: '文字备注',
    highlight: '高亮',
    arrow: '箭头',
    note: '便签',
    eraser: '橡皮擦'
  }
  return typeMap[type] || type
}

const editAnnotation = (id) => {
  console.log('Edit annotation:', id)
  // 处理编辑批注逻辑
}

const deleteAnnotation = (id) => {
  const index = annotations.value.findIndex(a => a.id === id)
  if (index > -1) {
    annotations.value.splice(index, 1)
    console.log('Delete annotation:', id)
  }
}

const batchDeleteAnnotations = () => {
  console.log('Batch delete annotations')
  // 处理批量删除逻辑
}

const exportAnnotations = () => {
  console.log('Export annotations')
  // 处理导出批注逻辑
}

const requestStorageUpgrade = () => {
  console.log('Request storage upgrade')
  // 处理申请扩容逻辑
}

const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
}

// 模拟PDF加载
const loadPDF = () => {
  pdfLoaded.value = false
  setTimeout(() => {
    pdfLoaded.value = true
  }, 1500)
}

// 生命周期
onMounted(() => {
  // 检查是否为移动设备
  checkMobile()
  window.addEventListener('resize', checkMobile)
  
  // 加载PDF
  loadPDF()
  
  // 获取讲义ID
  const id = route.params.id
  console.log('Lecture ID:', id)
  
  // 这里可以调用API获取讲义详情
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>

<style scoped>
.preview-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

/* 顶部工具栏 */
.preview-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: #fff;
  border-bottom: 1px solid #ebeef5;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  flex-wrap: wrap;
  gap: 15px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.lecture-title {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 300px;
}

.page-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-info {
  font-size: 14px;
  color: #606266;
}

.page-input {
  width: 80px;
}

.zoom-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.zoom-level {
  font-size: 14px;
  color: #606266;
  min-width: 50px;
  text-align: center;
}

.toolbar-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.annotation-tools {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

/* 双栏布局 */
.preview-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* 左侧：预览区域 */
.preview-area {
  flex: 8;
  background-color: #f5f7fa;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  justify-content: center;
}

.pdf-container {
  width: 100%;
  max-width: 800px;
}

.pdf-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.pdf-page {
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-radius: 4px;
  overflow: hidden;
  transform-origin: top left;
  margin: 0 auto;
  width: 800px;
  height: 1131px;
  position: relative;
}

.pdf-page img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.pdf-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  gap: 15px;
}

.loading-icon {
  font-size: 48px;
  color: #1890ff;
  animation: spin 2s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 批注标记 */
.annotation-marker {
  position: absolute;
  border-radius: 4px;
  cursor: pointer;
}

.annotation-marker.highlight {
  background-color: rgba(255, 255, 0, 0.3);
  border: 1px solid rgba(255, 255, 0, 0.5);
}

.annotation-marker .annotation-content {
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  background-color: rgba(0, 0, 0, 0.8);
  color: #fff;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 8px;
  z-index: 10;
}

/* 右侧：批注管理区 */
.annotation-panel {
  width: 320px;
  background-color: #fff;
  border-left: 1px solid #ebeef5;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #ebeef5;
}

.panel-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.panel-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.annotation-search {
  padding: 15px 20px;
  border-bottom: 1px solid #ebeef5;
}

.annotation-list {
  flex: 1;
  overflow-y: auto;
  padding: 15px 20px;
}

.annotation-item {
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.annotation-item:hover {
  border-color: #1890ff;
  box-shadow: 0 2px 4px rgba(24, 144, 255, 0.1);
}

.annotation-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 12px;
  color: #909399;
}

.annotation-content {
  font-size: 14px;
  color: #303133;
  margin-bottom: 10px;
  line-height: 1.4;
}

.annotation-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.annotation-actions-bottom {
  padding: 15px 20px;
  border-top: 1px solid #ebeef5;
  display: flex;
  justify-content: space-between;
}

/* 底部状态栏 */
.preview-statusbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  background-color: #fff;
  border-top: 1px solid #ebeef5;
  font-size: 14px;
  color: #606266;
}

.status-left,
.status-center,
.status-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 移动端工具栏 */
.mobile-toolbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: #fff;
  border-top: 1px solid #ebeef5;
  padding: 10px 20px;
  display: flex;
  justify-content: space-around;
  align-items: center;
  z-index: 100;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .annotation-panel {
    width: 280px;
  }
  
  .preview-area {
    flex: 7;
  }
}

@media (max-width: 768px) {
  .preview-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
    padding: 10px;
  }
  
  .toolbar-left,
  .toolbar-center,
  .toolbar-right {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .lecture-title {
    max-width: none;
    text-align: center;
  }
  
  .preview-container {
    flex-direction: column;
  }
  
  .annotation-panel {
    width: 100%;
    height: 300px;
    border-left: none;
    border-top: 1px solid #ebeef5;
  }
  
  .preview-statusbar {
    display: none;
  }
  
  .pdf-page {
    width: 100%;
    height: auto;
  }
  
  .pdf-page img {
    width: 100%;
    height: auto;
  }
}

@media (min-width: 769px) {
  .mobile-toolbar {
    display: none;
  }
}

.is-favorite {
  color: #f56c6c;
}
</style>