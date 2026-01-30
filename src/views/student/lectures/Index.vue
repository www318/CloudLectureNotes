<template>
  <div class="lectures-library">
    <!-- Header Hero Section -->
    <div class="library-hero">
      <div class="hero-content">
        <h1 class="hero-title">知识宝库</h1>
        <p class="hero-subtitle">探索 2,000+ 份优质学术讲义，开启你的智慧之旅</p>
        
        <div class="hero-search-box">
          <el-autocomplete
            v-model="searchQuery"
            :fetch-suggestions="querySearch"
            placeholder="搜讲义、找老师、查知识点..."
            class="hero-search"
            clearable
            @select="handleSearch"
          >
            <template #prefix><el-icon :size="20"><Search /></el-icon></template>
            <template #append>
              <el-button type="primary" class="search-btn">搜索</el-button>
            </template>
          </el-autocomplete>
          
          <div class="hero-hot-words">
            <span>热搜：</span>
            <a v-for="word in hotWords" :key="word" @click="searchQuery = word">{{ word }}</a>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Layout -->
    <div class="library-main mt-32">
      <!-- Left: Sidebar Filter -->
      <div class="sidebar-filter">
        <div class="filter-section">
          <h3 class="section-title">学科分类</h3>
          <div class="category-list">
            <div 
              v-for="cat in categories" 
              :key="cat.id" 
              class="cat-item"
              :class="{ active: activeCategory === cat.id }"
              @click="activeCategory = cat.id"
            >
              <el-icon><component :is="cat.icon" /></el-icon>
              <span>{{ cat.name }}</span>
              <span class="count">{{ cat.count }}</span>
            </div>
          </div>
        </div>

        <div class="filter-section mt-24">
          <h3 class="section-title">快捷筛选</h3>
          <el-checkbox-group v-model="quickFilters" class="vertical-checkbox">
            <el-checkbox label="isPdf">仅看 PDF</el-checkbox>
            <el-checkbox label="hasAnno">有我的批注</el-checkbox>
            <el-checkbox label="isNew">一周内更新</el-checkbox>
          </el-checkbox-group>
        </div>
      </div>

      <!-- Right: Content Area -->
      <div class="content-area">
        <!-- Breadcrumb & Sub-categories -->
        <div class="category-header mb-24">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/student/lectures' }">全部讲义</el-breadcrumb-item>
            <el-breadcrumb-item v-if="activeCategory !== 'all'">
              {{ categories.find(c => c.id === activeCategory)?.name }}
            </el-breadcrumb-item>
          </el-breadcrumb>
          
          <div class="sub-categories mt-16" v-if="activeCategory !== 'all'">
            <span class="label">二级分类：</span>
            <div class="sub-tags">
              <el-tag 
                v-for="sub in subCategories[activeCategory]" 
                :key="sub" 
                :effect="activeSubCategory === sub ? 'dark' : 'plain'"
                class="sub-tag"
                @click="activeSubCategory = sub"
              >
                {{ sub }}
              </el-tag>
            </div>
          </div>
        </div>

        <!-- Toolbar -->
        <div class="content-toolbar">
          <div class="toolbar-left">
            <span class="result-count">共找到 <b>128</b> 份相关讲义</span>
          </div>
          <div class="toolbar-right">
            <el-radio-group v-model="sortBy" size="small">
              <el-radio-button label="rel">相关性</el-radio-button>
              <el-radio-button label="new">最新</el-radio-button>
              <el-radio-button label="view">最热</el-radio-button>
            </el-radio-group>
            
            <el-divider direction="vertical" />
            
            <div class="view-switch">
              <el-button :type="viewMode === 'grid' ? 'primary' : 'default'" :icon="Grid" circle size="small" @click="viewMode = 'grid'" />
              <el-button :type="viewMode === 'list' ? 'primary' : 'default'" :icon="Memo" circle size="small" @click="viewMode = 'list'" />
            </div>
          </div>
        </div>

        <!-- Lecture List/Grid -->
        <div :class="['lecture-container', viewMode === 'list' ? 'is-list' : 'is-grid']" class="mt-20">
          <div v-for="item in lectureList" :key="item.id" class="lecture-item">
            <div class="item-cover" :style="{ background: item.color + '15' }">
              <el-icon :size="40" :style="{ color: item.color }">
                <component :is="item.type === 'pdf' ? Document : Collection" />
              </el-icon>
              <div class="file-badge">{{ item.type.toUpperCase() }}</div>
              
              <div class="cover-overlay">
                <el-button type="primary" round @click="$router.push('/student/annotate/' + item.id)">立即学习</el-button>
              </div>
            </div>

            <div class="item-body">
              <div class="item-header">
                <h3 class="item-title">{{ item.title }}</h3>
                <el-button link :icon="item.isFav ? StarFilled : Star" :style="{ color: item.isFav ? '#ffc53d' : '' }" @click="toggleFavorite(item)" />
              </div>
              <p class="item-desc">{{ item.desc }}</p>
              
              <div class="item-tags">
                <el-tag v-for="tag in item.tags" :key="tag" size="small" effect="light" round>{{ tag }}</el-tag>
              </div>

              <div class="item-footer">
                <div class="author-info">
                  <el-avatar :size="20" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Teacher" />
                  <span>{{ item.teacher }}</span>
                </div>
                <div class="item-stats">
                  <span><el-icon><View /></el-icon> {{ item.views }}</span>
                  <span><el-icon><ChatLineRound /></el-icon> {{ item.annos }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="pagination-wrap mt-40">
          <el-pagination background layout="prev, pager, next" :total="100" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { 
  Search, Grid, Memo, Document, Collection, 
  View, ChatLineRound, Star, StarFilled, 
  Monitor, Connection, Management, Notebook 
} from '@element-plus/icons-vue'
import * as LectureAPI from '@/api/lecture'
import * as FavoriteAPI from '@/api/favorite'
import { ElMessage } from 'element-plus'

const searchQuery = ref('')
const sortBy = ref('rel')
const viewMode = ref('grid')
const activeCategory = ref('all')
const activeSubCategory = ref('全部')
const quickFilters = ref([])
const lectureList = ref<any[]>([])
const isLoading = ref(false)
const total = ref(0)

onMounted(() => {
  fetchLectures()
})

watch([activeCategory, activeSubCategory, sortBy, quickFilters], () => {
  fetchLectures()
})

async function fetchLectures() {
  try {
    isLoading.value = true
    const res = await LectureAPI.getLectures({
      q: searchQuery.value,
      category: activeCategory.value === 'all' ? undefined : activeCategory.value,
      subCategory: activeSubCategory.value === '全部' ? undefined : activeSubCategory.value,
      sort: sortBy.value,
      filters: quickFilters.value
    })
    lectureList.value = (res as any).data || []
    total.value = (res as any).total || 0
  } finally {
    isLoading.value = false
  }
}

async function toggleFavorite(item: any) {
  try {
    if (item.isFav) {
      await FavoriteAPI.uncollectLecture(item.id)
      item.isFav = false
      ElMessage.success('已从收藏夹移除')
    } else {
      // 默认收藏到第一个文件夹，实际应弹出选择框
      await FavoriteAPI.collectLecture(item.id, 'default')
      item.isFav = true
      ElMessage.success('已添加到收藏夹')
    }
  } catch (err) {
    // 接口已处理
  }
}

const subCategories: Record<string, string[]> = {
  cs: ['全部', '编程语言', '算法', '数据库', '人工智能', '网络安全'],
  econ: ['全部', '金融学', '管理学', '市场营销', '国际贸易'],
  social: ['全部', '文学', '历史', '哲学', '法学', '心理学'],
  science: ['全部', '数学', '物理', '化学', '生物'],
  gen: ['全部', '英语', '体育', '艺术', '思修']
}

const hotWords = ['SpringBoot', 'Vue3', '算法模型', '考研真题', '操作系统']

const categories = [
  { id: 'all', name: '全部分类', icon: Notebook, count: 1258 },
  { id: 'cs', name: '计算机科学', icon: Monitor, count: 456 },
  { id: 'econ', name: '经济管理', icon: Management, count: 320 },
  { id: 'social', name: '人文社科', icon: Notebook, count: 215 },
  { id: 'science', name: '理工基础', icon: Connection, count: 184 },
  { id: 'gen', name: '公共课', icon: Collection, count: 125 }
]

const querySearch = (queryString: string, cb: any) => {
  cb([{ value: 'SpringBoot 3.0 新特性' }, { value: '算法设计与分析' }])
}
const handleSearch = () => {
  fetchLectures()
}
</script>

<style scoped>
.library-hero {
  background: linear-gradient(135deg, #1d39c4 0%, #434343 100%);
  background-image: url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?ixlib=rb-1.2.1&auto=format&fit=crop&w=2000&q=80');
  background-size: cover;
  background-position: center;
  border-radius: 24px;
  padding: 80px 40px;
  color: #fff;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.library-hero::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.4);
}

.hero-content { position: relative; z-index: 1; max-width: 800px; margin: 0 auto; }
.hero-title { font-size: 48px; font-weight: 800; margin: 0 0 16px; letter-spacing: 2px; }
.hero-subtitle { font-size: 18px; opacity: 0.9; margin-bottom: 48px; }

.hero-search-box {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  padding: 32px;
  border-radius: 20px;
  border: 1px solid rgba(255,255,255,0.2);
}

.hero-search :deep(.el-input__wrapper) {
  height: 54px;
  border-radius: 12px 0 0 12px;
  font-size: 16px;
}
.search-btn {
  height: 54px; width: 100px; border-radius: 0 12px 12px 0; font-size: 16px;
}

.hero-hot-words {
  margin-top: 16px; display: flex; gap: 16px; justify-content: center; font-size: 13px;
}
.hero-hot-words a { color: rgba(255,255,255,0.8); cursor: pointer; }
.hero-hot-words a:hover { color: #fff; text-decoration: underline; }

.library-main { display: flex; gap: 32px; align-items: flex-start; }

/* Left Sidebar */
.sidebar-filter { width: 240px; position: sticky; top: 20px; }
.section-title { font-size: 16px; font-weight: bold; color: #262626; margin-bottom: 16px; padding-left: 8px; }

.category-list { display: flex; flex-direction: column; gap: 4px; }
.cat-item {
  display: flex; align-items: center; gap: 12px; padding: 12px 16px;
  border-radius: 10px; cursor: pointer; transition: all 0.3s;
  color: #595959; font-size: 14px;
}
.cat-item:hover { background: #f0f2f5; color: #1890ff; }
.cat-item.active { background: #e6f7ff; color: #1890ff; font-weight: 600; }
.cat-item .count { margin-left: auto; font-size: 12px; color: #bfbfbf; font-weight: normal; }

.vertical-checkbox { display: flex; flex-direction: column; gap: 12px; padding-left: 16px; }

/* Right Content Area */
.content-area { flex: 1; }
.content-toolbar {
  display: flex; justify-content: space-between; align-items: center;
  padding: 0 4px 16px; border-bottom: 1px solid #f0f0f0;
}
.result-count { font-size: 14px; color: #8c8c8c; }
.result-count b { color: #262626; margin: 0 4px; }

.toolbar-right { display: flex; align-items: center; gap: 16px; }

.category-header { background: #fff; padding: 20px; border-radius: 12px; border: 1px solid #f0f0f0; }
.sub-categories { display: flex; align-items: center; gap: 12px; }
.sub-categories .label { font-size: 13px; color: #8c8c8c; }
.sub-tags { display: flex; gap: 8px; flex-wrap: wrap; }
.sub-tag { cursor: pointer; transition: all 0.2s; }
.sub-tag:hover { border-color: #409eff; color: #409eff; }

/* Grid View */
.lecture-container.is-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

.lecture-item {
  background: #fff; border-radius: 16px; overflow: hidden;
  transition: all 0.3s; border: 1px solid #f0f0f0;
}
.lecture-item:hover { transform: translateY(-8px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1); }

.item-cover {
  height: 160px; display: flex; align-items: center; justify-content: center;
  position: relative; transition: all 0.3s;
}
.file-badge {
  position: absolute; top: 12px; left: 12px;
  background: rgba(0,0,0,0.4); color: #fff; font-size: 10px;
  padding: 2px 6px; border-radius: 4px; backdrop-filter: blur(4px);
}
.cover-overlay {
  position: absolute; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4); display: flex; align-items: center;
  justify-content: center; opacity: 0; transition: all 0.3s;
}
.lecture-item:hover .cover-overlay { opacity: 1; }

.item-body { padding: 20px; }
.item-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.item-title { 
  font-size: 16px; font-weight: bold; color: #262626; margin: 0;
  line-height: 1.4; height: 44px; overflow: hidden;
}
.item-desc { font-size: 13px; color: #8c8c8c; margin: 12px 0; line-height: 1.5; }
.item-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 20px; }

.item-footer {
  display: flex; justify-content: space-between; align-items: center;
  padding-top: 16px; border-top: 1px solid #f5f5f5;
}
.author-info { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #595959; }
.item-stats { display: flex; gap: 12px; font-size: 12px; color: #bfbfbf; }
.item-stats span { display: flex; align-items: center; gap: 4px; }

/* List View overrides */
.lecture-container.is-list { display: flex; flex-direction: column; gap: 16px; }
.is-list .lecture-item { display: flex; height: 160px; }
.is-list .item-cover { width: 220px; height: 100%; border-radius: 0; }
.is-list .item-body { flex: 1; display: flex; flex-direction: column; }
.is-list .item-footer { margin-top: auto; }

.pagination-wrap { display: flex; justify-content: center; }

.mt-32 { margin-top: 32px; }
.mt-20 { margin-top: 20px; }
.mt-24 { margin-top: 24px; }
.mt-40 { margin-top: 40px; }
</style>