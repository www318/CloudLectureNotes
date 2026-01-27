<template>
  <div class="teacher-analytics">
    <!-- 页面标题和操作栏 -->
    <div class="page-header">
      <h2 class="page-title">学生数据</h2>
      <div class="page-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          size="small"
        />
        <el-button size="small" @click="handleRefresh">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
        <el-button type="primary" size="small" @click="handleExport">
          <el-icon><Download /></el-icon>
          导出数据
        </el-button>
      </div>
    </div>
    
    <!-- 数据概览卡片 -->
    <div class="overview-cards">
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <div class="card-title">活跃学生数</div>
          <div class="card-value">{{ activeStudents }}</div>
          <div class="card-trend positive">+15.2% <span>较上周</span></div>
        </div>
      </el-card>
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <div class="card-title">平均学习时长</div>
          <div class="card-value">{{ averageStudyTime }}</div>
          <div class="card-trend positive">+8.7% <span>较上周</span></div>
        </div>
      </el-card>
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <div class="card-title">讲义查看量</div>
          <div class="card-value">{{ lectureViews }}</div>
          <div class="card-trend positive">+23.1% <span>较上周</span></div>
        </div>
      </el-card>
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <div class="card-title">批注数量</div>
          <div class="card-value">{{ annotationCount }}</div>
          <div class="card-trend negative">-3.2% <span>较上周</span></div>
        </div>
      </el-card>
    </div>
    
    <!-- 主要内容区 -->
    <div class="main-content">
      <!-- 左侧学生列表 -->
      <div class="student-list-section">
        <el-card shadow="hover" class="list-card">
          <div class="card-header">
            <span>学生列表</span>
            <el-input
              v-model="studentSearchKeyword"
              placeholder="搜索学生姓名、学号"
              prefix-icon="Search"
              size="small"
              class="student-search"
            >
              <template #append>
                <el-button size="small" @click="handleStudentSearch">搜索</el-button>
              </template>
            </el-input>
          </div>
          <el-table
            :data="filteredStudents"
            style="width: 100%"
            @row-click="handleStudentClick"
            :highlight-current-row="true"
            class="student-table"
          >
            <el-table-column prop="id" label="学号" width="120" />
            <el-table-column prop="name" label="姓名" width="100" />
            <el-table-column prop="className" label="班级" width="120" />
            <el-table-column prop="studyTime" label="学习时长" width="120">
              <template #default="scope">
                <div class="study-time">{{ scope.row.studyTime }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="viewCount" label="查看量" width="80">
              <template #default="scope">
                <div class="view-count">{{ scope.row.viewCount }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="annotationCount" label="批注数" width="80">
              <template #default="scope">
                <div class="annotation-count">{{ scope.row.annotationCount }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="lastActive" label="最近活跃" width="150">
              <template #default="scope">
                <div class="last-active">{{ scope.row.lastActive }}</div>
              </template>
            </el-table-column>
          </el-table>
          <div class="pagination">
            <el-pagination
              v-model:current-page="studentCurrentPage"
              v-model:page-size="studentPageSize"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              :total="filteredStudents.length"
              @size-change="handleStudentSizeChange"
              @current-change="handleStudentCurrentChange"
            />
          </div>
        </el-card>
      </div>
      
      <!-- 右侧学生详情 -->
      <div class="student-detail-section">
        <el-card shadow="hover" class="detail-card" v-if="selectedStudent">
          <div class="card-header">
            <span>学生详情 - {{ selectedStudent.name }}</span>
            <el-button size="small" @click="handleViewFullProfile">
              查看完整档案
            </el-button>
          </div>
          
          <!-- 基本信息 -->
          <div class="student-info">
            <el-avatar :size="64" :src="selectedStudent.avatar" class="student-avatar" />
            <div class="info-details">
              <div class="info-row">
                <span class="info-label">姓名：</span>
                <span class="info-value">{{ selectedStudent.name }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">学号：</span>
                <span class="info-value">{{ selectedStudent.id }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">班级：</span>
                <span class="info-value">{{ selectedStudent.className }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">最近活跃：</span>
                <span class="info-value">{{ selectedStudent.lastActive }}</span>
              </div>
            </div>
          </div>
          
          <!-- 学习时长趋势 -->
          <div class="study-trend">
            <h3>学习时长趋势</h3>
            <div ref="studyTimeChartRef" class="chart" style="height: 300px;"></div>
          </div>
          
          <!-- 详细记录 -->
          <div class="detailed-records">
            <h3>详细记录</h3>
            <el-table
              :data="selectedStudent.records"
              style="width: 100%"
              class="records-table"
            >
              <el-table-column prop="time" label="时间" width="180" />
              <el-table-column prop="action" label="操作" />
              <el-table-column prop="duration" label="停留时长" width="100" />
              <el-table-column prop="lecture" label="讲义名称" width="200" />
            </el-table>
          </div>
        </el-card>
        <el-card shadow="hover" class="detail-card empty" v-else>
          <div class="empty-content">
            <el-icon class="empty-icon"><UserFilled /></el-icon>
            <p>请选择一个学生查看详情</p>
          </div>
        </el-card>
      </div>
    </div>
    
    <!-- 活跃度排行 -->
    <div class="ranking-section">
      <el-card shadow="hover" class="ranking-card">
        <div class="card-header">
          <span>活跃度排行</span>
          <el-select v-model="rankingType" size="small">
            <el-option label="学习时长" value="studyTime" />
            <el-option label="查看量" value="viewCount" />
            <el-option label="批注数" value="annotationCount" />
          </el-select>
        </div>
        <div class="ranking-list">
          <div
            v-for="(student, index) in rankingStudents"
            :key="student.id"
            class="ranking-item"
            :class="{ 'top-ranking': index < 3 }"
          >
            <div class="ranking-number">{{ index + 1 }}</div>
            <el-avatar :size="32" :src="student.avatar" />
            <div class="ranking-info">
              <div class="ranking-name">{{ student.name }}</div>
              <div class="ranking-class">{{ student.className }}</div>
            </div>
            <div class="ranking-value">
              {{ rankingType === 'studyTime' ? student.studyTime : 
                 rankingType === 'viewCount' ? student.viewCount : 
                 student.annotationCount }}
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { 
  Refresh, Download, UserFilled 
} from '@element-plus/icons-vue'
import { useAuthStore } from '../../store/modules/auth'

const router = useRouter()
const authStore = useAuthStore()

// 状态变量
const dateRange = ref([])
const studentSearchKeyword = ref('')
const studentCurrentPage = ref(1)
const studentPageSize = ref(10)
const selectedStudent = ref(null)
const rankingType = ref('studyTime')
const studyTimeChartRef = ref(null)

// 图表实例
let studyTimeChart = null

// 数据概览
const activeStudents = ref('128')
const averageStudyTime = ref('2.5小时')
const lectureViews = ref('1,245')
const annotationCount = ref('328')

// 学生数据
const students = ref([
  {
    id: '2025001',
    name: '张三',
    className: '软工2301',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    studyTime: '12.5小时',
    viewCount: 45,
    annotationCount: 12,
    lastActive: '2026-01-27 14:30',
    records: [
      {
        time: '2026-01-27 14:20',
        action: '查看讲义',
        duration: '8分钟',
        lecture: 'SpringBoot核心教程'
      },
      {
        time: '2026-01-27 09:15',
        action: '添加批注',
        duration: '12分钟',
        lecture: '微服务架构设计'
      },
      {
        time: '2026-01-26 16:45',
        action: '下载讲义',
        duration: '5分钟',
        lecture: '数据库优化指南'
      }
    ]
  },
  {
    id: '2025002',
    name: '李四',
    className: '软工2301',
    avatar: 'https://cube.elemecdn.com/1/8e/aeffeb4839c3e780908a3c796426bpng.png',
    studyTime: '9.8小时',
    viewCount: 32,
    annotationCount: 8,
    lastActive: '2026-01-27 11:45',
    records: []
  },
  {
    id: '2025003',
    name: '王五',
    className: '软工2302',
    avatar: 'https://cube.elemecdn.com/2/16/bee87d5ab85175617a6372f644c65jpeg.jpeg',
    studyTime: '15.2小时',
    viewCount: 56,
    annotationCount: 15,
    lastActive: '2026-01-27 10:30',
    records: []
  },
  {
    id: '2025004',
    name: '赵六',
    className: '软工2302',
    avatar: 'https://cube.elemecdn.com/3/28/30d738379399098404f78be19650fpng.png',
    studyTime: '7.5小时',
    viewCount: 28,
    annotationCount: 5,
    lastActive: '2026-01-26 16:20',
    records: []
  },
  {
    id: '2025005',
    name: '钱七',
    className: '软工2303',
    avatar: 'https://cube.elemecdn.com/4/9f/91d0f885c2f3b9719240355517d0dpng.png',
    studyTime: '11.3小时',
    viewCount: 41,
    annotationCount: 10,
    lastActive: '2026-01-27 09:45',
    records: []
  }
])

// 过滤后的学生
const filteredStudents = computed(() => {
  let result = [...students.value]
  
  if (studentSearchKeyword.value) {
    const keyword = studentSearchKeyword.value.toLowerCase()
    result = result.filter(student => 
      student.name.toLowerCase().includes(keyword) ||
      student.id.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

// 排行学生
const rankingStudents = computed(() => {
  return [...students.value].sort((a, b) => {
    if (rankingType.value === 'studyTime') {
      return parseFloat(b.studyTime) - parseFloat(a.studyTime)
    } else if (rankingType.value === 'viewCount') {
      return b.viewCount - a.viewCount
    } else {
      return b.annotationCount - a.annotationCount
    }
  })
})

// 处理学生点击
const handleStudentClick = (row) => {
  selectedStudent.value = row
  initStudyTimeChart()
}

// 初始化学习时长图表
const initStudyTimeChart = () => {
  if (!studyTimeChartRef.value || !selectedStudent.value) return
  
  studyTimeChart = echarts.init(studyTimeChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985'
        }
      }
    },
    legend: {
      data: ['学习时长（分钟）'],
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '学习时长（分钟）',
        type: 'line',
        stack: 'Total',
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
            { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
          ])
        },
        emphasis: {
          focus: 'series'
        },
        data: [65, 78, 90, 85, 100, 120, 95]
      }
    ]
  }
  
  studyTimeChart.setOption(option)
}

// 处理搜索
const handleStudentSearch = () => {
  studentCurrentPage.value = 1
}

// 分页处理
const handleStudentSizeChange = (size) => {
  studentPageSize.value = size
  studentCurrentPage.value = 1
}

const handleStudentCurrentChange = (current) => {
  studentCurrentPage.value = current
}

// 处理刷新
const handleRefresh = () => {
  console.log('刷新数据')
}

// 处理导出
const handleExport = () => {
  console.log('导出数据')
}

// 处理查看完整档案
const handleViewFullProfile = () => {
  console.log('查看完整档案', selectedStudent.value.id)
}

// 监听排行类型变化
watch(rankingType, () => {
  // 排行变化时的逻辑
})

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
  if (checkLoginStatus()) {
    // 默认选择第一个学生
    if (students.value.length > 0) {
      selectedStudent.value = students.value[0]
      initStudyTimeChart()
    }
    
    // 监听窗口大小变化
    window.addEventListener('resize', () => {
      studyTimeChart && studyTimeChart.resize()
    })
  }
})
</script>

<style scoped>
.teacher-analytics {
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

/* 数据概览卡片 */
.overview-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.overview-card {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.overview-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-title {
  font-size: 14px;
  color: #606266;
  font-weight: 400;
}

.card-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.card-trend {
  font-size: 12px;
  display: flex;
  align-items: center;
}

.card-trend.positive {
  color: #67c23a;
}

.card-trend.negative {
  color: #f56c6c;
}

.card-trend span {
  margin-left: 4px;
  color: #909399;
}

/* 主要内容区 */
.main-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

/* 学生列表 */
.student-list-section {
  grid-column: 1;
}

.list-card {
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.card-header span {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.student-search {
  width: 200px;
}

.student-table {
  margin-bottom: 20px;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 学生详情 */
.student-detail-section {
  grid-column: 2;
}

.detail-card {
  height: 100%;
}

.student-info {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.student-avatar {
  flex-shrink: 0;
}

.info-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.info-row {
  display: flex;
  gap: 10px;
}

.info-label {
  font-size: 14px;
  color: #606266;
  width: 80px;
}

.info-value {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

/* 学习趋势 */
.study-trend {
  margin-bottom: 30px;
}

.study-trend h3,
.detailed-records h3 {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 15px;
}

/* 详细记录 */
.detailed-records {
  margin-bottom: 20px;
}

.records-table {
  font-size: 13px;
}

/* 空状态 */
.empty-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.empty-icon {
  font-size: 48px;
  color: #c0c4cc;
  margin-bottom: 16px;
}

.empty-content p {
  color: #909399;
  margin: 0;
}

/* 活跃度排行 */
.ranking-section {
  margin-bottom: 24px;
}

.ranking-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ranking-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.ranking-item:hover {
  background-color: #f5f7fa;
}

.ranking-item.top-ranking {
  background-color: #f0f9ff;
}

.ranking-number {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 500;
}

.ranking-item.top-ranking .ranking-number {
  background-color: #1A73E8;
  color: white;
}

.ranking-info {
  flex: 1;
}

.ranking-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.ranking-class {
  font-size: 12px;
  color: #909399;
}

.ranking-value {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 1fr;
  }
  
  .student-list-section,
  .student-detail-section {
    grid-column: 1;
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
  
  .overview-cards {
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  }
  
  .student-info {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .info-details {
    align-items: center;
  }
  
  .info-row {
    justify-content: center;
  }
}
</style>