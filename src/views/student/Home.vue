<template>
  <div class="student-home">
    <div class="welcome-banner">
      <div class="welcome-content">
        <h1>学习进步 · 成就达成</h1>
        <p>欢迎回到云讲义学习平台，继续你的学习之旅。</p>
      </div>
      <div class="banner-stats">
        <div class="stat-item">
          <span class="val">{{ overview.totalCourses || 0 }}</span>
          <span class="lab">已选课程</span>
        </div>
        <el-divider direction="vertical" />
        <div class="stat-item">
          <span class="val">{{ overview.averageGrade || 0 }}</span>
          <span class="lab">平均成绩</span>
        </div>
      </div>
    </div>

    <el-row :gutter="24" class="mt-24">
      <el-col :span="16">
        <el-card shadow="never" class="personal-stats-card">
          <div class="card-header">
            <span class="title">我的学习概览</span>
          </div>
          <div class="stats-content">
            <div class="stats-left">
              <div class="main-stat">
                <span class="num">{{ overview.totalCourses || 0 }}</span>
                <span class="unit">门</span>
                <p>已选课程数</p>
              </div>
              <div class="sub-stats">
                <div class="sub-item">
                  <el-icon color="#67C23A"><CircleCheck /></el-icon>
                  <span>平均成绩: {{ overview.averageGrade || 0 }} 分</span>
                </div>
                <div class="sub-item">
                  <el-icon color="#409EFF"><Star /></el-icon>
                  <span>累计学习时长: {{ overview.studyHours || 0 }} 小时</span>
                </div>
              </div>
            </div>
            <div class="stats-right">
              <el-table :data="myGrades" style="width: 100%" max-height="200">
                <el-table-column prop="homeworkTitle" label="作业" width="180" />
                <el-table-column prop="courseName" label="课程" width="120" />
                <el-table-column prop="score" label="成绩" width="80">
                  <template #default="{ row }">
                    <el-tag :type="row.score >= 60 ? 'success' : 'danger'">{{ row.score }}</el-tag>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never" class="quick-card">
          <template #header>快捷操作</template>
          <el-button type="primary" size="large" block @click="$router.push('/student/lectures')" style="margin-bottom: 12px">
            浏览课程
          </el-button>
          <el-button size="large" block @click="$router.push('/student/profile')">
            个人中心
          </el-button>
        </el-card>
      </el-col>
    </el-row>

    <div class="courses-grid mt-24">
      <el-row :gutter="24">
        <el-col :span="24">
          <el-card shadow="never">
            <template #header>
              <div class="card-header">
                <el-icon><Reading /></el-icon>
                <span>我的课程</span>
                <el-button link type="primary" @click="$router.push('/student/lectures')">查看更多</el-button>
              </div>
            </template>
            <div v-if="myCourses.length === 0" class="empty-state">
              <el-empty description="还没有选课，去浏览课程吧" />
              <el-button type="primary" @click="$router.push('/student/lectures')">去选课</el-button>
            </div>
            <el-row v-else :gutter="20">
              <el-col :span="8" v-for="course in myCourses" :key="course.id" style="margin-bottom: 20px">
                <div class="course-card" @click="$router.push('/student/lectures')">
                  <div class="course-cover" :style="{ background: getRandomColor() }">
                    <el-icon :size="40" color="#fff"><Reading /></el-icon>
                  </div>
                  <div class="course-info">
                    <h4>{{ course.courseName || course.name }}</h4>
                    <p class="enroll-time">选课时间: {{ formatDate(course.enrolledAt) }}</p>
                  </div>
                </div>
              </el-col>
            </el-row>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <div class="rank-section mt-24">
      <el-row :gutter="24">
        <el-col :span="12">
          <el-card shadow="never">
            <template #header>
              <div class="card-header">
                <el-icon color="#E6A23C"><Timer /></el-icon>
                <span>热门课程</span>
              </div>
            </template>
            <div v-if="popularCourses.length === 0" class="empty-state">
              <el-empty description="暂无热门课程" />
            </div>
            <div v-else class="rank-list">
              <div v-for="(course, index) in popularCourses.slice(0, 5)" :key="course.id" class="rank-item">
                <div class="rank-num" :class="{ 'top': index < 3 }">{{ index + 1 }}</div>
                <div class="info">
                  <div class="name">{{ course.name }}</div>
                  <div class="meta">教师: {{ course.teacherName }}</div>
                </div>
                <div class="value">{{ course.studentCount }} 人</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="never">
            <template #header>
              <div class="card-header">
                <el-icon color="#409EFF"><Document /></el-icon>
                <span>公告通知</span>
              </div>
            </template>
            <div v-if="announcements.length === 0" class="empty-state">
              <el-empty description="暂无公告" />
            </div>
            <div v-else class="announcement-list">
              <div v-for="anno in announcements.slice(0, 5)" :key="anno.id" class="anno-item">
                <div class="anno-title">{{ anno.title }}</div>
                <div class="anno-time">{{ formatDate(anno.publishedAt) }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, reactive } from 'vue'
import { Reading, CircleCheck, Star, Document, Timer } from '@element-plus/icons-vue'
import * as UserAPI from '@/api/user'
import * as CourseAPI from '@/api/lecture'
import * as AnnouncementAPI from '@/api/announcement'
import { ElMessage } from 'element-plus'

const myCourses = ref<any[]>([])
const myGrades = ref<any[]>([])
const popularCourses = ref<any[]>([])
const announcements = ref<any[]>([])
const isLoading = ref(false)

const overview = reactive({
  totalCourses: 0,
  completedCourses: 0,
  averageGrade: 0,
  studyHours: 0
})

const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399']

function getRandomColor() {
  return colors[Math.floor(Math.random() * colors.length)]
}

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchData()
})

async function fetchData() {
  try {
    isLoading.value = true
    const [coursesRes, gradesRes, progressRes, popularRes, annoRes] = await Promise.all([
      UserAPI.getMyCourses(),
      UserAPI.getMyGrades(),
      UserAPI.getStudentProgress(),
      UserAPI.getPopularCourses(),
      AnnouncementAPI.getCourseAnnouncements(1).catch(() => ({ data: [] }))
    ])

    myCourses.value = (coursesRes as any[]) || []
    const gradesData = (gradesRes as any[]) || []
    myGrades.value = gradesData.slice(0, 5)

    const progressData = (progressRes as any) || {}
    Object.assign(overview, progressData)

    popularCourses.value = (popularRes as any[]) || []
    announcements.value = ((annoRes as any[]) || []).slice(0, 5)
  } catch (error: any) {
    console.error('获取数据失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.student-home { padding-bottom: 40px; }

.welcome-banner {
  background: linear-gradient(135deg, #1d39c4 0%, #409eff 100%);
  border-radius: 20px;
  padding: 40px;
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-content h1 { font-size: 32px; margin: 0 0 12px 0; }
.welcome-content p { font-size: 16px; opacity: 0.9; margin: 0; }

.banner-stats { display: flex; align-items: center; gap: 40px; }
.stat-item { display: flex; flex-direction: column; align-items: center; }
.stat-item .val { font-size: 28px; font-weight: bold; }
.stat-item .lab { font-size: 13px; opacity: 0.8; margin-top: 4px; }

.personal-stats-card { border-radius: 20px; border: none; min-height: 280px; }
.card-header { display: flex; align-items: center; gap: 8px; font-weight: bold; }

.stats-content { display: flex; gap: 24px; }
.stats-left { width: 35%; border-right: 1px solid #f0f2f5; padding-right: 24px; }
.main-stat .num { font-size: 42px; font-weight: 800; color: #409EFF; }
.main-stat .unit { font-size: 14px; color: #8c8c8c; margin-left: 4px; }
.main-stat p { margin: 4px 0 0; color: #8c8c8c; font-size: 13px; }

.sub-stats { margin-top: 20px; display: flex; flex-direction: column; gap: 8px; }
.sub-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #595959; }

.stats-right { flex: 1; }

.quick-card { border-radius: 20px; border: none; }

.course-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #f0f0f0;
  cursor: pointer;
  transition: all 0.3s;
}
.course-card:hover { transform: translateY(-4px); box-shadow: 0 8px 16px rgba(0,0,0,0.1); }

.course-cover {
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.course-info { padding: 16px; }
.course-info h4 { margin: 0 0 8px 0; font-size: 14px; color: #262626; }
.course-info .enroll-time { margin: 0; font-size: 12px; color: #8c8c8c; }

.rank-list { display: flex; flex-direction: column; }
.rank-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f5f7fa;
}
.rank-item:last-child { border-bottom: none; }

.rank-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f0f2f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 12px;
  color: #8c8c8c;
  margin-right: 12px;
}
.rank-num.top { background: #409EFF; color: #fff; }

.rank-item .info { flex: 1; }
.rank-item .name { font-weight: 600; font-size: 14px; color: #262626; }
.rank-item .meta { font-size: 12px; color: #8c8c8c; margin-top: 2px; }
.rank-item .value { font-weight: bold; color: #409EFF; }

.announcement-list { display: flex; flex-direction: column; }
.anno-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f5f7fa;
}
.anno-item:last-child { border-bottom: none; }
.anno-title { font-size: 14px; color: #262626; }
.anno-time { font-size: 12px; color: #8c8c8c; }

.empty-state { padding: 40px 0; text-align: center; }

.mt-24 { margin-top: 24px; }
</style>
