<template>
  <div class="lectures-library">
    <div class="library-hero">
      <div class="hero-content">
        <h1>课程库</h1>
        <p>探索所有可用的在线课程，开启学习之旅</p>
        
        <div class="hero-search-box">
          <el-input
            v-model="searchQuery"
            placeholder="搜索课程..."
            class="hero-search"
            clearable
            @keyup.enter="fetchCourses"
          >
            <template #prefix><el-icon :size="20"><Search /></el-icon></template>
            <template #append>
              <el-button type="primary" @click="fetchCourses">搜索</el-button>
            </template>
          </el-input>
        </div>
      </div>
    </div>

    <div class="library-main mt-32">
      <div class="content-area">
        <div class="content-toolbar">
          <div class="toolbar-left">
            <span class="result-count">共找到 <b>{{ total }}</b> 门课程</span>
          </div>
          <div class="toolbar-right">
            <el-select v-model="sortBy" placeholder="排序方式" size="small" style="width: 120px">
              <el-option label="最新" value="new" />
              <el-option label="最热" value="hot" />
              <el-option label="默认" value="default" />
            </el-select>
          </div>
        </div>

        <div v-if="isLoading" class="loading-wrap">
          <el-skeleton :rows="3" animated />
        </div>

        <div v-else-if="courseList.length === 0" class="empty-wrap">
          <el-empty description="暂无课程" />
        </div>

        <div v-else class="course-grid mt-20">
          <div v-for="item in courseList" :key="item.id" class="course-item">
            <div class="item-cover" :style="{ background: getRandomColor() }">
              <el-icon :size="48" color="#fff"><Reading /></el-icon>
              <div class="cover-overlay">
                <el-button type="primary" round @click="viewCourse(item)">查看详情</el-button>
              </div>
            </div>
            <div class="item-body">
              <h3 class="item-title">{{ item.name }}</h3>
              <p class="item-desc">{{ item.description || '暂无描述' }}</p>
              <div class="item-footer">
                <div class="author-info">
                  <el-avatar :size="20" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Teacher" />
                  <span>{{ item.teacherName || '未知教师' }}</span>
                </div>
                <div class="item-stats">
                  <span><el-icon><User /></el-icon> {{ item.studentCount || 0 }}</span>
                </div>
              </div>
              <div class="item-actions">
                <el-button type="primary" size="small" @click="enrollCourse(item.id)" v-if="!isEnrolled(item.id)">
                  立即选课
                </el-button>
                <el-button size="small" disabled v-else>
                  已选课
                </el-button>
              </div>
            </div>
          </div>
        </div>

        <div class="pagination-wrap mt-40" v-if="total > pageSize">
          <el-pagination
            background
            layout="prev, pager, next"
            :total="total"
            v-model:current-page="currentPage"
            :page-size="pageSize"
            @current-change="fetchCourses"
          />
        </div>
      </div>
    </div>

    <el-dialog v-model="showCourseDialog" title="课程详情" width="600px">
      <div v-if="selectedCourse">
        <h2>{{ selectedCourse.name }}</h2>
        <p>{{ selectedCourse.description }}</p>
        <el-divider />
        <div class="course-detail-stats">
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="stat-box">
                <el-icon :size="24"><User /></el-icon>
                <span class="val">{{ selectedCourse.studentCount || 0 }}</span>
                <span class="label">学生数</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-box">
                <el-icon :size="24"><Document /></el-icon>
                <span class="val">{{ selectedCourse.homeworkCount || 0 }}</span>
                <span class="label">作业数</span>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-box">
                <el-icon :size="24"><Timer /></el-icon>
                <span class="val">{{ selectedCourse.teacherName }}</span>
                <span class="label">授课教师</span>
              </div>
            </el-col>
          </el-row>
        </div>
      </div>
      <template #footer>
        <el-button @click="showCourseDialog = false">关闭</el-button>
        <el-button type="primary" @click="enrollCourse(selectedCourse?.id)" :disabled="isEnrolled(selectedCourse?.id)">
          {{ isEnrolled(selectedCourse?.id) ? '已选课' : '立即选课' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Reading, User, Document, Timer } from '@element-plus/icons-vue'
import * as CourseAPI from '@/api/lecture'
import { ElMessage } from 'element-plus'

const router = useRouter()
const searchQuery = ref('')
const sortBy = ref('new')
const courseList = ref<any[]>([])
const myEnrolledCourses = ref<any[]>([])
const isLoading = ref(false)
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(12)
const showCourseDialog = ref(false)
const selectedCourse = ref<any>(null)

const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#00BCD4']

function getRandomColor() {
  return colors[Math.floor(Math.random() * colors.length)]
}

function isEnrolled(courseId: number | undefined) {
  if (!courseId) return false
  return myEnrolledCourses.value.some(c => c.id === courseId || c.courseId === courseId)
}

function viewCourse(course: any) {
  selectedCourse.value = course
  showCourseDialog.value = true
}

async function fetchCourses() {
  try {
    isLoading.value = true
    const res = await CourseAPI.getLectures({ sort: sortBy.value === 'new' ? undefined : sortBy.value })
    let courses = ((res as any)?.data || []).filter((c: any) => c.published || c.status === 'published')

    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      courses = courses.filter((c: any) =>
        (c.name || '').toLowerCase().includes(query) ||
        (c.description || '').toLowerCase().includes(query)
      )
    }

    courseList.value = courses
    total.value = courses.length
  } catch (error: any) {
    console.error('获取课程失败:', error)
    ElMessage.error('获取课程失败')
  } finally {
    isLoading.value = false
  }
}

async function fetchMyCourses() {
  try {
    const res = await CourseAPI.getLectures()
    myEnrolledCourses.value = ((res as any)?.data || [])
  } catch (error) {
    console.error('获取已选课程失败:', error)
  }
}

async function enrollCourse(courseId: number | undefined) {
  if (!courseId) return
  try {
    await CourseAPI.enrollCourse(courseId)
    ElMessage.success('选课成功')
    showCourseDialog.value = false
    fetchMyCourses()
  } catch (error: any) {
    ElMessage.error(error.message || '选课失败')
  }
}

onMounted(() => {
  fetchCourses()
  fetchMyCourses()
})
</script>

<style scoped>
.lectures-library { padding-bottom: 40px; }

.library-hero {
  background: linear-gradient(135deg, #1d39c4 0%, #409eff 100%);
  border-radius: 24px;
  padding: 60px 40px;
  color: #fff;
  text-align: center;
}

.hero-content { max-width: 600px; margin: 0 auto; }
.hero-title { font-size: 42px; font-weight: 800; margin: 0 0 16px; }
.hero-subtitle { font-size: 18px; opacity: 0.9; margin-bottom: 32px; }

.hero-search-box { max-width: 500px; margin: 0 auto; }
.hero-search { height: 54px; }

.library-main { display: flex; gap: 32px; }
.content-area { flex: 1; }

.content-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}
.result-count { font-size: 14px; color: #8c8c8c; }
.result-count b { color: #262626; margin: 0 4px; }

.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.course-item {
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s;
  border: 1px solid #f0f0f0;
}
.course-item:hover { transform: translateY(-8px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1); }

.item-cover {
  height: 140px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.cover-overlay {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: all 0.3s;
}
.course-item:hover .cover-overlay { opacity: 1; }

.item-body { padding: 20px; }
.item-title {
  font-size: 18px;
  font-weight: bold;
  color: #262626;
  margin: 0 0 8px 0;
}
.item-desc { font-size: 14px; color: #8c8c8c; margin: 0 0 16px 0; line-height: 1.5; height: 42px; overflow: hidden; }

.item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #f5f5f5;
}
.author-info { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #595959; }
.item-stats { display: flex; gap: 12px; font-size: 12px; color: #bfbfbf; }
.item-stats span { display: flex; align-items: center; gap: 4px; }

.item-actions { margin-top: 16px; }

.loading-wrap, .empty-wrap { padding: 60px 0; text-align: center; }

.pagination-wrap { display: flex; justify-content: center; }

.stat-box {
  text-align: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}
.stat-box .val { display: block; font-size: 20px; font-weight: bold; margin-top: 8px; }
.stat-box .label { font-size: 12px; color: #8c8c8c; }

.mt-32 { margin-top: 32px; }
.mt-20 { margin-top: 20px; }
.mt-40 { margin-top: 40px; }
</style>
