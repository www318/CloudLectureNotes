<template>
  <div class="teacher-dashboard">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">控制面板</h2>
      <div class="page-actions">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          size="small"
        />
        <el-button type="primary" size="small">导出数据</el-button>
      </div>
    </div>
    
    <!-- 数据概览卡片 -->
    <div class="overview-cards">
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <div class="card-title">总用户数</div>
          <div class="card-value">{{ totalUsers }}</div>
          <div class="card-trend positive">+12.5% <span>较上月</span></div>
        </div>
      </el-card>
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <div class="card-title">课程总数</div>
          <div class="card-value">{{ totalCourses }}</div>
          <div class="card-trend positive">+8.2% <span>较上月</span></div>
        </div>
      </el-card>
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <div class="card-title">讲义总数</div>
          <div class="card-value">{{ totalLectures }}</div>
          <div class="card-trend positive">+15.3% <span>较上月</span></div>
        </div>
      </el-card>
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <div class="card-title">作业总数</div>
          <div class="card-value">{{ totalHomework }}</div>
          <div class="card-trend negative">-2.1% <span>较上月</span></div>
        </div>
      </el-card>
    </div>
    
    <!-- 图表区域 -->
    <div class="charts-section">
      <el-card shadow="hover" class="chart-card">
        <div class="card-header">
          <span>用户增长趋势</span>
          <el-select v-model="chartType" size="small">
            <el-option label="日" value="day" />
            <el-option label="周" value="week" />
            <el-option label="月" value="month" />
          </el-select>
        </div>
        <div ref="userGrowthChartRef" class="chart" style="height: 300px;"></div>
      </el-card>
      <el-card shadow="hover" class="chart-card">
        <div class="card-header">
          <span>课程分类占比</span>
          <el-button type="primary" size="small" plain>查看详情</el-button>
        </div>
        <div ref="courseCategoryChartRef" class="chart" style="height: 300px;"></div>
      </el-card>
    </div>
    
    <!-- 最近活动 -->
    <el-card shadow="hover" class="activity-card">
      <div class="card-header">
        <span>最近活动</span>
        <el-button type="text" size="small">查看全部</el-button>
      </div>
      <el-table :data="recentActivities" style="width: 100%">
        <el-table-column prop="time" label="时间" width="180" />
        <el-table-column prop="user" label="用户" width="150" />
        <el-table-column prop="action" label="操作" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'success' ? 'success' : 'warning'">
              {{ scope.row.status === 'success' ? '成功' : '处理中' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { useAuthStore } from '../../store/modules/auth'

const router = useRouter()
const authStore = useAuthStore()

// 图表引用
const userGrowthChartRef = ref(null)
const courseCategoryChartRef = ref(null)

// 状态变量
const chartType = ref('month')
const dateRange = ref([])

// 图表实例
let userGrowthChart = null
let courseCategoryChart = null

// 数据概览
const totalUsers = ref('2,847')
const totalCourses = ref('1,245')
const totalLectures = ref('5,678')
const totalHomework = ref('3,456')

// 最近活动数据
const recentActivities = ref([
  {
    time: '2026-01-27 10:30',
    user: '张三',
    action: '上传了新讲义《高等数学》',
    status: 'success'
  },
  {
    time: '2026-01-27 09:15',
    user: '李四',
    action: '提交了课程审核申请',
    status: 'processing'
  },
  {
    time: '2026-01-26 16:45',
    user: '王五',
    action: '批改了学生作业',
    status: 'success'
  },
  {
    time: '2026-01-26 14:20',
    user: '赵六',
    action: '创建了新课程《计算机基础》',
    status: 'success'
  }
])

// 检查登录状态
const checkLoginStatus = () => {
  if (!authStore.isLoggedIn) {
    // 如果未登录，重定向到登录页面
    router.push('/login')
    return false
  }
  return true
}

// 初始化用户增长趋势图表
const initUserGrowthChart = () => {
  userGrowthChart = echarts.init(userGrowthChartRef.value)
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
      data: ['新增用户', '活跃用户'],
      top: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: [
      {
        type: 'category',
        boundaryGap: false,
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      }
    ],
    yAxis: [
      {
        type: 'value'
      }
    ],
    series: [
      {
        name: '新增用户',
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
        data: [120, 132, 101, 134, 90, 230, 210, 250, 220, 300, 310, 350]
      },
      {
        name: '活跃用户',
        type: 'line',
        stack: 'Total',
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.5)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.1)' }
          ])
        },
        emphasis: {
          focus: 'series'
        },
        data: [820, 932, 901, 934, 1290, 1330, 1320, 1450, 1520, 1600, 1650, 1700]
      }
    ]
  }
  userGrowthChart.setOption(option)
}

// 初始化课程分类占比图表
const initCourseCategoryChart = () => {
  courseCategoryChart = echarts.init(courseCategoryChartRef.value)
  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center'
    },
    series: [
      {
        name: '课程分类',
        type: 'pie',
        radius: '60%',
        center: ['60%', '50%'],
        data: [
          { value: 35, name: '计算机科学' },
          { value: 25, name: '数学' },
          { value: 15, name: '物理' },
          { value: 10, name: '化学' },
          { value: 8, name: '生物' },
          { value: 7, name: '其他' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
  courseCategoryChart.setOption(option)
}

// 在组件挂载前检查登录状态
onMounted(() => {
  if (checkLoginStatus()) {
    // 初始化图表
    initUserGrowthChart()
    initCourseCategoryChart()
    
    // 监听窗口大小变化
    window.addEventListener('resize', () => {
      userGrowthChart && userGrowthChart.resize()
      courseCategoryChart && courseCategoryChart.resize()
    })
  }
})
</script>

<style scoped>
.teacher-dashboard {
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

/* 图表区域 */
.charts-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(480px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.chart-card {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.chart-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-header span {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

/* 最近活动 */
.activity-card {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.activity-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .charts-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .overview-cards {
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .page-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .page-title {
    font-size: 20px;
  }
}
</style>