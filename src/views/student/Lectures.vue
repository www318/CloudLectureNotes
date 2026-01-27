<template>
  <div class="lectures-page">
    <!-- 顶部检索栏 -->
    <div class="search-bar">
      <div class="search-left">
        <el-button type="primary" plain @click="toggleAdvancedSearch">
          <el-icon><Filter /></el-icon>
          高级搜索
        </el-button>
        <div class="search-options" v-if="showAdvancedSearch">
          <el-checkbox v-model="searchOptions.byTeacher">按教师搜索</el-checkbox>
          <el-checkbox v-model="searchOptions.byTag">按标签搜索</el-checkbox>
          <el-checkbox v-model="searchOptions.byTime">按更新时间排序</el-checkbox>
        </div>
      </div>
      <div class="search-center">
        <el-input
          v-model="searchKeyword"
          placeholder="输入讲义名称/关键词/教师名"
          @keyup.enter="handleSearch"
          prefix-icon="Search"
          clearable
        >
          <template #append>
            <el-button @click="handleSearch">搜索</el-button>
          </template>
        </el-input>
      </div>
      <div class="search-right">
        <el-dropdown @command="handleFilter">
          <el-button>
            筛选 <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="all">全部类型</el-dropdown-item>
              <el-dropdown-item command="pdf">PDF文档</el-dropdown-item>
              <el-dropdown-item command="ppt">PPT课件</el-dropdown-item>
              <el-dropdown-item command="doc">Word文档</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-dropdown @command="handleSort">
          <el-button>
            {{ sortOptions[sortBy] }} <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="relevance">相关性</el-dropdown-item>
              <el-dropdown-item command="latest">最新上传</el-dropdown-item>
              <el-dropdown-item command="views">最多浏览</el-dropdown-item>
              <el-dropdown-item command="favorites">最多收藏</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
    
    <!-- 分类筛选区 -->
    <div class="filter-section">
      <div class="category-filter">
        <h3>分类筛选</h3>
        <div class="tag-cloud">
          <el-tag
            v-for="tag in hotTags"
            :key="tag.id"
            :type="selectedTags.includes(tag.id) ? 'primary' : ''"
            @click="toggleTag(tag.id)"
            class="tag-item"
          >
            {{ tag.name }}
          </el-tag>
        </div>
      </div>
    </div>
    
    <!-- 讲义列表区 -->
    <div class="lecture-list">
      <div
        v-for="lecture in lectures"
        :key="lecture.id"
        class="lecture-card"
        @click="handleLectureClick(lecture.id)"
      >
        <div class="lecture-cover">
          <img :src="lecture.cover" :alt="lecture.title" />
          <div class="file-type">{{ lecture.type }}</div>
        </div>
        <div class="lecture-info">
          <h4 class="lecture-title">{{ lecture.title }}</h4>
          <div class="lecture-tags">
            <el-tag
              v-for="tag in lecture.tags.slice(0, 3)"
              :key="tag"
              size="small"
              effect="plain"
            >
              #{{ tag }}
            </el-tag>
          </div>
          <div class="lecture-meta">
            <span class="teacher">教师：{{ lecture.teacher }}</span>
            <span class="category">{{ lecture.category }}</span>
          </div>
          <div class="lecture-actions">
            <el-button size="small" @click.stop="handlePreview(lecture.id)">
              <el-icon><View /></el-icon> 预览
            </el-button>
            <el-button size="small" @click.stop="handleFavorite(lecture.id, $event)">
              <el-icon :class="{ 'is-favorite': lecture.isFavorite }">
                {{ lecture.isFavorite ? 'StarFilled' : 'Star' }}
              </el-icon> 收藏
            </el-button>
            <el-button size="small" @click.stop="handleDownload(lecture.id)">
              <el-icon><Download /></el-icon> 下载
            </el-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 空状态 -->
    <div v-if="lectures.length === 0" class="empty-state">
      <el-empty description="暂无符合条件的讲义" />
    </div>
    
    <!-- 分页组件 -->
    <div class="pagination" v-if="lectures.length > 0">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[12, 24, 36, 48]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="totalLectures"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useLectureStore } from '../../store/modules/lecture'
import { Search, Filter, ArrowDown, ArrowUp, View, Star, StarFilled, Download } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const lectureStore = useLectureStore()

// 状态管理
const searchKeyword = ref('')
const showAdvancedSearch = ref(false)
const searchOptions = reactive({
  byTeacher: false,
  byTag: false,
  byTime: false
})
const sortBy = ref('relevance')
const currentPage = ref(1)
const pageSize = ref(12)
const selectedTags = ref([])
const selectedCategory = ref(null)

// 排序选项
const sortOptions = {
  relevance: '相关性',
  latest: '最新上传',
  views: '最多浏览',
  favorites: '最多收藏'
}

// 热门标签
const hotTags = ref([
  { id: 1, name: '考研' },
  { id: 2, name: '毕业设计' },
  { id: 3, name: '公开课' },
  { id: 4, name: '期末复习' },
  { id: 5, name: '实验指导' },
  { id: 6, name: '习题解答' },
  { id: 7, name: '课件' },
  { id: 8, name: '讲义' }
])

// 模拟讲义数据
const lectures = ref([
  {
    id: 1,
    title: 'SpringBoot实战教程',
    cover: 'https://via.placeholder.com/300x200/1890ff/ffffff?text=PDF',
    type: 'PDF',
    tags: ['Java', '框架', '毕业设计'],
    teacher: '张三',
    category: '计算机/本科',
    isFavorite: false
  },
  {
    id: 2,
    title: 'Vue3前端开发指南',
    cover: 'https://via.placeholder.com/300x200/52c41a/ffffff?text=PPT',
    type: 'PPT',
    tags: ['Vue', '前端', '框架'],
    teacher: '李四',
    category: '计算机/本科',
    isFavorite: true
  },
  {
    id: 3,
    title: '计算机网络原理',
    cover: 'https://via.placeholder.com/300x200/faad14/ffffff?text=PDF',
    type: 'PDF',
    tags: ['计算机网络', '考研', '期末复习'],
    teacher: '王五',
    category: '计算机/本科',
    isFavorite: false
  },
  {
    id: 4,
    title: '高等数学上册习题解答',
    cover: 'https://via.placeholder.com/300x200/f5222d/ffffff?text=PDF',
    type: 'PDF',
    tags: ['数学', '习题解答', '期末复习'],
    teacher: '赵六',
    category: '数学/本科',
    isFavorite: false
  },
  {
    id: 5,
    title: '数据结构与算法分析',
    cover: 'https://via.placeholder.com/300x200/722ed1/ffffff?text=PDF',
    type: 'PDF',
    tags: ['数据结构', '算法', '考研'],
    teacher: '钱七',
    category: '计算机/本科',
    isFavorite: true
  },
  {
    id: 6,
    title: 'Java并发编程实战',
    cover: 'https://via.placeholder.com/300x200/13c2c2/ffffff?text=PDF',
    type: 'PDF',
    tags: ['Java', '并发', '高级'],
    teacher: '孙八',
    category: '计算机/本科',
    isFavorite: false
  },
  {
    id: 7,
    title: '操作系统原理课件',
    cover: 'https://via.placeholder.com/300x200/eb2f96/ffffff?text=PPT',
    type: 'PPT',
    tags: ['操作系统', '课件', '期末复习'],
    teacher: '周九',
    category: '计算机/本科',
    isFavorite: false
  },
  {
    id: 8,
    title: '数据库系统概论',
    cover: 'https://via.placeholder.com/300x200/fa8c16/ffffff?text=PDF',
    type: 'PDF',
    tags: ['数据库', 'SQL', '期末复习'],
    teacher: '吴十',
    category: '计算机/本科',
    isFavorite: false
  }
])

const totalLectures = ref(120)

// 方法
const toggleAdvancedSearch = () => {
  showAdvancedSearch.value = !showAdvancedSearch.value
}

const handleSearch = () => {
  console.log('Search:', searchKeyword.value)
  // 处理搜索逻辑
  currentPage.value = 1
  // 这里可以调用API获取数据
}

const handleFilter = (command) => {
  console.log('Filter:', command)
  // 处理筛选逻辑
  currentPage.value = 1
}

const handleSort = (command) => {
  sortBy.value = command
  console.log('Sort by:', command)
  // 处理排序逻辑
}

const toggleTag = (tagId) => {
  const index = selectedTags.value.indexOf(tagId)
  if (index > -1) {
    selectedTags.value.splice(index, 1)
  } else {
    selectedTags.value.push(tagId)
  }
  console.log('Selected tags:', selectedTags.value)
  // 处理标签筛选逻辑
  currentPage.value = 1
}

const handleLectureClick = (id) => {
  router.push(`/student/preview/${id}`)
}

const handlePreview = (id) => {
  router.push(`/student/preview/${id}`)
}

const handleFavorite = (id, event) => {
  event.stopPropagation()
  const lecture = lectures.value.find(l => l.id === id)
  if (lecture) {
    lecture.isFavorite = !lecture.isFavorite
    console.log('Toggle favorite:', id, lecture.isFavorite)
  }
}

const handleDownload = (id) => {
  console.log('Download:', id)
  // 处理下载逻辑
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  // 重新获取数据
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  // 重新获取数据
}

// 生命周期
onMounted(() => {
  // 初始化数据
  // 从路由参数中获取搜索条件
  const keyword = route.query.keyword
  const category = route.query.category
  if (keyword) {
    searchKeyword.value = keyword
    handleSearch()
  }
  if (category) {
    selectedCategory.value = category
    // 处理分类筛选
  }
})
</script>

<style scoped>
.lectures-page {
  padding: 20px 0;
}

/* 顶部检索栏 */
.search-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.search-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.search-options {
  display: flex;
  gap: 20px;
  align-items: center;
}

.search-center {
  flex: 1;
  max-width: 600px;
  margin: 0 30px;
}

.search-right {
  display: flex;
  gap: 10px;
}

/* 分类筛选区 */
.filter-section {
  margin-bottom: 30px;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.category-filter h3 {
  margin: 0 0 15px 0;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tag-item {
  cursor: pointer;
  transition: all 0.3s;
}

.tag-item:hover {
  transform: translateY(-2px);
}

/* 讲义列表区 */
.lecture-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.lecture-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
  overflow: hidden;
  cursor: pointer;
}

.lecture-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.lecture-cover {
  position: relative;
  height: 180px;
  overflow: hidden;
}

.lecture-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.lecture-card:hover .lecture-cover img {
  transform: scale(1.05);
}

.file-type {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 4px 12px;
  background-color: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 12px;
  border-radius: 4px;
}

.lecture-info {
  padding: 15px;
}

.lecture-title {
  margin: 0 0 10px 0;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.lecture-tags {
  margin-bottom: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.lecture-meta {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #606266;
  margin-bottom: 15px;
}

.lecture-actions {
  display: flex;
  gap: 8px;
}

.lecture-actions .el-button {
  flex: 1;
}

.is-favorite {
  color: #f56c6c;
}

/* 空状态 */
.empty-state {
  padding: 60px 0;
  text-align: center;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  margin-bottom: 30px;
}

/* 分页组件 */
.pagination {
  display: flex;
  justify-content: center;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .lecture-list {
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  }
}

@media (max-width: 768px) {
  .search-bar {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  
  .search-center {
    margin: 0;
    max-width: none;
  }
  
  .search-right {
    justify-content: center;
  }
  
  .lecture-list {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 15px;
  }
  
  .lecture-cover {
    height: 140px;
  }
  
  .lecture-actions {
    flex-direction: column;
  }
  
  .lecture-actions .el-button {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .lecture-list {
    grid-template-columns: 1fr;
  }
  
  .filter-section {
    padding: 15px;
  }
  
  .tag-cloud {
    justify-content: center;
  }
}
</style>