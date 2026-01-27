<template>
  <div class="user-courses">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">我的课程</h2>
      <p class="page-subtitle">探索并管理您的学习课程</p>
    </div>
    
    <!-- 筛选和搜索 -->
    <div class="filter-section">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="8">
          <el-select v-model="selectedCategory" placeholder="课程分类" class="filter-select">
            <el-option label="全部课程" value="all" />
            <el-option label="数学" value="math" />
            <el-option label="物理" value="physics" />
            <el-option label="计算机" value="computer" />
            <el-option label="英语" value="english" />
          </el-select>
        </el-col>
        <el-col :xs="24" :sm="12" :md="8">
          <el-select v-model="selectedStatus" placeholder="学习状态" class="filter-select">
            <el-option label="全部状态" value="all" />
            <el-option label="进行中" value="in-progress" />
            <el-option label="已完成" value="completed" />
            <el-option label="未开始" value="not-started" />
          </el-select>
        </el-col>
        <el-col :xs="24" :sm="24" :md="8">
          <el-input
            v-model="searchQuery"
            placeholder="搜索课程"
            class="search-input"
            prefix-icon="Search"
          />
        </el-col>
      </el-row>
    </div>
    
    <!-- 课程列表 -->
    <div class="courses-section">
      <el-row :gutter="24">
        <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="course in filteredCourses" :key="course.id">
          <el-card class="course-card" shadow="hover">
            <!-- 课程状态标签 -->
            <div class="course-header">
              <div class="course-tag" :class="getCourseTagClass(course.progress)">
                {{ getCourseStatus(course.progress) }}
              </div>
            </div>
            
            <!-- 课程内容 -->
            <div class="course-info">
              <!-- 课程封面 -->
              <div class="course-cover">
                <div class="cover-bg" :style="{ backgroundColor: getRandomColor(course.id) }"></div>
                <el-icon class="cover-icon"><Document /></el-icon>
              </div>
              
              <!-- 课程标题 -->
              <div class="course-title">{{ course.title }}</div>
              
              <!-- 课程教师 -->
              <div class="course-teacher">
                <el-icon class="teacher-icon"><UserFilled /></el-icon>
                {{ course.teacher }}
              </div>
              
              <!-- 课程进度 -->
              <div class="course-progress-section">
                <div class="progress-info">
                  <span class="progress-label">学习进度</span>
                  <span class="progress-percentage">{{ course.progress }}%</span>
                </div>
                <div class="course-progress">
                  <el-progress :percentage="course.progress" :stroke-width="8" :color="getProgressColor(course.progress)" />
                </div>
              </div>
              
              <!-- 课程统计 -->
              <div class="course-stats">
                <span class="course-stat-item">
                  <el-icon><Clock /></el-icon>
                  {{ course.duration }} 小时
                </span>
                <span class="course-stat-item">
                  <el-icon><UserFilled /></el-icon>
                  {{ course.students }} 人学习
                </span>
              </div>
              
              <!-- 课程操作 -->
              <div class="course-actions">
                <el-button type="primary" class="course-btn primary-btn" @click="continueLearning(course.id)">
                  <el-icon><VideoPlay /></el-icon>
                  继续学习
                </el-button>
                <el-button class="course-btn secondary-btn" @click="viewCourseDetails(course.id)">
                  <el-icon><More /></el-icon>
                  课程详情
                </el-button>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <!-- 无课程提示 -->
    <div v-if="filteredCourses.length === 0" class="empty-state">
      <div class="empty-icon">
        <el-icon class="big-icon"><Document /></el-icon>
      </div>
      <h3 class="empty-title">暂无课程</h3>
      <p class="empty-subtitle">您还没有添加任何课程</p>
      <el-button type="primary" @click="exploreCourses">
        <el-icon><Search /></el-icon>
        探索课程
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Clock, UserFilled, Search, Document, VideoPlay, More } from '@element-plus/icons-vue'

// 筛选和搜索
const selectedCategory = ref('all')
const selectedStatus = ref('all')
const searchQuery = ref('')

// 模拟课程数据
const courses = ref([
  {
    id: 1,
    title: '高等数学',
    teacher: '张老师',
    progress: 75,
    duration: 48,
    students: 1200,
    category: 'math'
  },
  {
    id: 2,
    title: '大学物理',
    teacher: '李老师',
    progress: 45,
    duration: 40,
    students: 980,
    category: 'physics'
  },
  {
    id: 3,
    title: '计算机基础',
    teacher: '王老师',
    progress: 90,
    duration: 36,
    students: 1500,
    category: 'computer'
  },
  {
    id: 4,
    title: '英语四级',
    teacher: '刘老师',
    progress: 30,
    duration: 42,
    students: 2000,
    category: 'english'
  },
  {
    id: 5,
    title: '线性代数',
    teacher: '赵老师',
    progress: 60,
    duration: 32,
    students: 850,
    category: 'math'
  },
  {
    id: 6,
    title: '概率论与数理统计',
    teacher: '钱老师',
    progress: 20,
    duration: 38,
    students: 920,
    category: 'math'
  }
])

// 过滤课程
const filteredCourses = computed(() => {
  return courses.value.filter(course => {
    // 分类过滤
    const categoryMatch = selectedCategory.value === 'all' || course.category === selectedCategory.value
    
    // 状态过滤
    let statusMatch = true
    if (selectedStatus.value !== 'all') {
      if (selectedStatus.value === 'completed') statusMatch = course.progress >= 100
      else if (selectedStatus.value === 'in-progress') statusMatch = course.progress > 0 && course.progress < 100
      else if (selectedStatus.value === 'not-started') statusMatch = course.progress === 0
    }
    
    // 搜索过滤
    const searchMatch = course.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                       course.teacher.toLowerCase().includes(searchQuery.value.toLowerCase())
    
    return categoryMatch && statusMatch && searchMatch
  })
})

// 获取课程标签类名
const getCourseTagClass = (progress) => {
  if (progress >= 100) return 'tag-completed'
  if (progress >= 60) return 'tag-in-progress'
  if (progress > 0) return 'tag-started'
  return 'tag-not-started'
}

// 获取课程状态
const getCourseStatus = (progress) => {
  if (progress >= 100) return '已完成'
  if (progress >= 60) return '进行中'
  if (progress > 0) return '已开始'
  return '未开始'
}

// 获取进度条颜色
const getProgressColor = (progress) => {
  if (progress >= 100) return '#67c23a'
  if (progress >= 60) return '#409eff'
  if (progress > 0) return '#e6a23c'
  return '#909399'
}

// 获取随机颜色
const getRandomColor = (id) => {
  const colors = [
    '#722ED1', '#409EFF', '#67c23a', '#e6a23c',
    '#f56c6c', '#909399', '#1989fa', '#5cb85c'
  ]
  return colors[id % colors.length]
}

// 继续学习
const continueLearning = (courseId) => {
  // 这里可以跳转到具体的课程学习页面
  console.log('继续学习课程:', courseId)
}

// 查看课程详情
const viewCourseDetails = (courseId) => {
  // 这里可以跳转到课程详情页面
  console.log('查看课程详情:', courseId)
}

// 探索课程
const exploreCourses = () => {
  // 这里可以跳转到课程列表页面
  console.log('探索课程')
}
</script>

<style scoped>
.user-courses {
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

/* 页面标题 */
.page-header {
  text-align: center;
  padding: 20px 0;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 16px;
  color: #909399;
  margin: 0;
}

/* 筛选区域 */
.filter-section {
  background-color: #ffffff;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.filter-select,
.search-input {
  width: 100%;
  border-radius: 12px;
}

/* 课程区域 */
.courses-section {
  margin: 0;
}

/* 课程卡片 */
.course-card {
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  height: 100%;
  background-color: #ffffff;
}

.course-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

/* 课程头部 */
.course-header {
  display: flex;
  justify-content: flex-end;
  padding: 16px 16px 0;
}

.course-tag {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  text-align: center;
}

.tag-completed {
  background-color: #f6ffed;
  color: #67c23a;
  border: 1px solid #b7eb8f;
}

.tag-in-progress {
  background-color: #ecf5ff;
  color: #409eff;
  border: 1px solid #91d5ff;
}

.tag-started {
  background-color: #fff7e6;
  color: #e6a23c;
  border: 1px solid #ffd591;
}

.tag-not-started {
  background-color: #f5f7fa;
  color: #909399;
  border: 1px solid #ebeef5;
}

/* 课程信息 */
.course-info {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 课程封面 */
.course-cover {
  width: 100%;
  height: 120px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.cover-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0.1;
  transition: all 0.3s ease;
}

.course-card:hover .cover-bg {
  opacity: 0.2;
}

.cover-icon {
  font-size: 48px;
  color: #722ED1;
  transition: all 0.3s ease;
}

.course-card:hover .cover-icon {
  transform: scale(1.1);
}

/* 课程标题 */
.course-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  line-height: 1.4;
  height: 48px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* 课程教师 */
.course-teacher {
  font-size: 14px;
  color: #606266;
  display: flex;
  align-items: center;
  gap: 6px;
}

.teacher-icon {
  font-size: 14px;
  color: #909399;
}

/* 课程进度 */
.course-progress-section {
  margin: 8px 0;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.progress-label {
  font-size: 12px;
  color: #909399;
  font-weight: 500;
}

.progress-percentage {
  font-size: 12px;
  color: #303133;
  font-weight: 600;
}

.course-progress {
  margin: 0;
}

/* 课程统计 */
.course-stats {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
  margin: 8px 0;
}

.course-stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 课程操作 */
.course-actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.course-btn {
  flex: 1;
  border-radius: 12px;
  padding: 10px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.primary-btn {
  background-color: #722ED1;
  border-color: #722ED1;
}

.primary-btn:hover {
  background-color: #5a1dab;
  border-color: #5a1dab;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(114, 46, 209, 0.3);
}

.secondary-btn {
  background-color: #f5f7fa;
  border-color: #ebeef5;
  color: #606266;
}

.secondary-btn:hover {
  background-color: #ecf5ff;
  border-color: #d9ecff;
  color: #409eff;
  transform: translateY(-1px);
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 64px 24px;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.empty-icon {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f0f5ff 0%, #e6f7ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
}

.big-icon {
  font-size: 48px;
  color: #722ED1;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.empty-subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0 0 24px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-courses {
    gap: 24px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .filter-section {
    padding: 16px;
  }
  
  .course-info {
    padding: 20px;
  }
  
  .course-actions {
    flex-direction: column;
  }
  
  .course-stats {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .empty-state {
    padding: 48px 16px;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 20px;
  }
  
  .page-subtitle {
    font-size: 14px;
  }
  
  .filter-section {
    padding: 12px;
  }
  
  .course-info {
    padding: 16px;
  }
  
  .course-title {
    font-size: 14px;
    height: 40px;
  }
  
  .course-cover {
    height: 100px;
  }
  
  .cover-icon {
    font-size: 40px;
  }
}
</style>