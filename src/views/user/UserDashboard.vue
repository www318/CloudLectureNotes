<template>
  <div class="user-dashboard">
    <!-- 欢迎卡片 -->
    <el-card class="welcome-card" shadow="hover">
      <div class="welcome-content">
        <div class="welcome-text">
          <h2 class="welcome-title">欢迎回来，{{ userName }}！</h2>
          <p class="welcome-subtitle">这是您的个人学习中心，您可以在这里管理您的课程和学习记录。</p>
          <div class="welcome-actions">
            <el-button type="primary" class="welcome-btn" @click="goToCourses">
              <el-icon><Document /></el-icon>
              浏览课程
            </el-button>
            <el-button class="welcome-btn" @click="goToLearningRecord">
              <el-icon><Timer /></el-icon>
              查看学习记录
            </el-button>
          </div>
        </div>
        <div class="welcome-illustration">
          <div class="illustration-bg">
            <div class="illustration-icon">
              <el-icon class="big-icon"><Reading /></el-icon>
            </div>
          </div>
        </div>
      </div>
    </el-card>
    
    <!-- 统计卡片 -->
    <div class="stats-section">
      <el-row :gutter="24">
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon class="stat-icon-inner"><Document /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ courseCount }}</div>
                <div class="stat-label">我的课程</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon class="stat-icon-inner"><Check /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ completedCourses }}</div>
                <div class="stat-label">已完成课程</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon class="stat-icon-inner"><Timer /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ learningHours }}</div>
                <div class="stat-label">学习时长 (小时)</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6" :lg="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon class="stat-icon-inner"><Clock /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-number">{{ recentCourses }}</div>
                <div class="stat-label">最近学习</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <!-- 课程卡片 -->
    <div class="courses-section">
      <div class="section-header">
        <h3 class="section-title">我的课程</h3>
        <el-button type="primary" plain @click="goToCourses">
          <el-icon><More /></el-icon>
          查看全部
        </el-button>
      </div>
      <el-row :gutter="24">
        <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="course in courses" :key="course.id">
          <el-card class="course-card" shadow="hover">
            <div class="course-header">
              <div class="course-tag" :class="getCourseTagClass(course.progress)">
                {{ getCourseStatus(course.progress) }}
              </div>
            </div>
            <div class="course-info">
              <div class="course-title">{{ course.title }}</div>
              <div class="course-teacher">
                <el-icon class="teacher-icon"><UserFilled /></el-icon>
                {{ course.teacher }}
              </div>
              <div class="course-progress-section">
                <div class="progress-info">
                  <span class="progress-label">学习进度</span>
                  <span class="progress-percentage">{{ course.progress }}%</span>
                </div>
                <div class="course-progress">
                  <el-progress :percentage="course.progress" :stroke-width="8" :color="getProgressColor(course.progress)" />
                </div>
              </div>
              <el-button type="primary" class="course-btn" @click="continueLearning(course.id)">
                <el-icon><VideoPlay /></el-icon>
                继续学习
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <!-- 学习建议 -->
    <div class="suggestions-section">
      <el-card class="suggestions-card" shadow="hover">
        <template #header>
          <div class="suggestions-header">
            <h3 class="suggestions-title">
              <el-icon><Star /></el-icon>
              学习建议
            </h3>
          </div>
        </template>
        <div class="suggestions-content">
          <el-list>
            <el-list-item v-for="suggestion in suggestions" :key="suggestion.id" class="suggestion-item">
              <el-icon class="suggestion-icon">{{ suggestion.icon }}</el-icon>
              <div class="suggestion-text">{{ suggestion.text }}</div>
            </el-list-item>
          </el-list>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../store/modules/auth'
import { Document, Check, Timer, Clock, UserFilled, VideoPlay, Reading, More, Star } from '@element-plus/icons-vue'

const router = useRouter()
const authStore = useAuthStore()

// 检查登录状态
const checkLoginStatus = () => {
  if (!authStore.isLoggedIn) {
    // 如果未登录，重定向到登录页面
    router.push('/login')
    return false
  }
  return true
}

// 用户名
const userName = computed(() => {
  return authStore.userInfo?.name || '用户'
})

// 模拟数据
const courseCount = ref(12)
const completedCourses = ref(3)
const learningHours = ref(45)
const recentCourses = ref(5)

// 模拟课程数据
const courses = ref([
  {
    id: 1,
    title: '高等数学',
    teacher: '张老师',
    progress: 75
  },
  {
    id: 2,
    title: '大学物理',
    teacher: '李老师',
    progress: 45
  },
  {
    id: 3,
    title: '计算机基础',
    teacher: '王老师',
    progress: 90
  },
  {
    id: 4,
    title: '英语四级',
    teacher: '刘老师',
    progress: 30
  }
])

// 学习建议
const suggestions = ref([
  {
    id: 1,
    icon: 'Star',
    text: '每天保持至少1小时的学习时间，有助于知识的巩固和记忆。'
  },
  {
    id: 2,
    icon: 'Star',
    text: '定期复习已学内容，加深对知识点的理解。'
  },
  {
    id: 3,
    icon: 'Star',
    text: '参与课程讨论，与同学和老师交流学习心得。'
  },
  {
    id: 4,
    icon: 'Star',
    text: '制定合理的学习计划，提高学习效率。'
  }
])

// 组件挂载时检查登录状态
onMounted(() => {
  checkLoginStatus()
})

// 跳转到课程页面
const goToCourses = () => {
  router.push('/user/courses')
}

// 跳转到学习记录页面
const goToLearningRecord = () => {
  router.push('/user/learning-record')
}

// 继续学习
const continueLearning = (courseId) => {
  // 这里可以根据课程ID跳转到具体的课程学习页面
  router.push('/user/courses')
}

// 获取课程标签类名
const getCourseTagClass = (progress) => {
  if (progress >= 100) return 'tag-completed'
  if (progress >= 60) return 'tag-in-progress'
  return 'tag-started'
}

// 获取课程状态
const getCourseStatus = (progress) => {
  if (progress >= 100) return '已完成'
  if (progress >= 60) return '进行中'
  return '已开始'
}

// 获取进度条颜色
const getProgressColor = (progress) => {
  if (progress >= 100) return '#67c23a'
  if (progress >= 60) return '#409eff'
  return '#e6a23c'
}
</script>

<style scoped>
.user-dashboard {
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 欢迎卡片 */
.welcome-card {
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.welcome-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.welcome-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 40px;
  gap: 40px;
}

.welcome-text {
  flex: 1;
  min-width: 0;
}

.welcome-title {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 12px;
  line-height: 1.3;
}

.welcome-subtitle {
  font-size: 16px;
  color: #606266;
  margin-bottom: 32px;
  line-height: 1.5;
}

.welcome-actions {
  display: flex;
  gap: 16px;
}

.welcome-btn {
  border-radius: 12px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.welcome-illustration {
  flex-shrink: 0;
  width: 200px;
  height: 200px;
}

.illustration-bg {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #f0f5ff 0%, #e6f7ff 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.illustration-icon {
  color: #722ED1;
}

.big-icon {
  font-size: 80px;
}

/* 统计卡片 */
.stats-section {
  margin: 0;
}

.stat-card {
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  height: 100%;
}

.stat-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.stat-content {
  padding: 32px 24px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f0f5ff 0%, #e6f7ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon-inner {
  font-size: 24px;
  color: #722ED1;
}

.stat-info {
  flex: 1;
  min-width: 0;
}

.stat-number {
  font-size: 36px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 4px;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  font-weight: 500;
}

/* 课程卡片 */
.courses-section {
  margin: 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.course-card {
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  height: 100%;
}

.course-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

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

.course-info {
  padding: 24px;
}

.course-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
  line-height: 1.4;
  height: 48px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.course-teacher {
  font-size: 14px;
  color: #606266;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.teacher-icon {
  font-size: 14px;
  color: #909399;
}

.course-progress-section {
  margin-bottom: 24px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.progress-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.progress-percentage {
  font-size: 14px;
  color: #303133;
  font-weight: 600;
}

.course-progress {
  margin: 0;
}

.course-btn {
  width: 100%;
  border-radius: 12px;
  padding: 12px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.course-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(114, 46, 209, 0.2);
}

/* 学习建议 */
.suggestions-section {
  margin: 0;
}

.suggestions-card {
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.suggestions-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.suggestions-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.suggestions-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.suggestions-content {
  padding: 0;
}

.suggestion-item {
  padding: 16px 24px;
  border-bottom: 1px solid #ebeef5;
  transition: all 0.3s ease;
}

.suggestion-item:hover {
  background-color: #f5f7fa;
}

.suggestion-item:last-child {
  border-bottom: none;
}

.suggestion-icon {
  font-size: 16px;
  color: #e6a23c;
  margin-right: 16px;
  flex-shrink: 0;
}

.suggestion-text {
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
  flex: 1;
  min-width: 0;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .welcome-content {
    flex-direction: column;
    align-items: flex-start;
    padding: 24px;
    gap: 24px;
  }
  
  .welcome-title {
    font-size: 24px;
  }
  
  .welcome-actions {
    flex-direction: column;
    width: 100%;
  }
  
  .welcome-btn {
    width: 100%;
    justify-content: center;
  }
  
  .welcome-illustration {
    align-self: center;
  }
  
  .stat-content {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }
  
  .stat-number {
    font-size: 28px;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .course-title {
    font-size: 16px;
    height: 40px;
  }
  
  .course-info {
    padding: 20px;
  }
}

@media (max-width: 480px) {
  .welcome-content {
    padding: 20px;
  }
  
  .welcome-title {
    font-size: 20px;
  }
  
  .stat-content {
    padding: 24px 16px;
  }
  
  .course-info {
    padding: 16px;
  }
}
</style>