<template>
  <div class="admin-statistics">
    <el-card class="statistics-card">
      <template #header>
        <div class="card-header">
          <span>数据统计</span>
        </div>
      </template>
      <div class="statistics-content">
        <div class="time-range-section">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 300px"
          />
          <el-button type="primary" @click="getStatistics">查询</el-button>
        </div>
        
        <div class="stats-section">
          <el-row :gutter="20">
            <el-col :xs="12" :sm="12" :md="6" :lg="6">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">{{ totalUsers }}</div>
                  <div class="stat-label">总用户数</div>
                </div>
              </el-card>
            </el-col>
            <el-col :xs="12" :sm="12" :md="6" :lg="6">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">{{ activeUsers }}</div>
                  <div class="stat-label">活跃用户</div>
                </div>
              </el-card>
            </el-col>
            <el-col :xs="12" :sm="12" :md="6" :lg="6">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">{{ totalCourses }}</div>
                  <div class="stat-label">总课程数</div>
                </div>
              </el-card>
            </el-col>
            <el-col :xs="12" :sm="12" :md="6" :lg="6">
              <el-card class="stat-card">
                <div class="stat-content">
                  <div class="stat-number">{{ totalMaterials }}</div>
                  <div class="stat-label">总资料数</div>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </div>
        
        <div class="charts-section">
          <el-row :gutter="20">
            <el-col :xs="24" :md="12">
              <el-card class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span>用户活跃度趋势</span>
                  </div>
                </template>
                <div class="chart-content">
                  <div id="activityChart" class="chart"></div>
                </div>
              </el-card>
            </el-col>
            <el-col :xs="24" :md="12">
              <el-card class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span>课程类型分布</span>
                  </div>
                </template>
                <div class="chart-content">
                  <div id="courseTypeChart" class="chart"></div>
                </div>
              </el-card>
            </el-col>
          </el-row>
          <el-row :gutter="20" style="margin-top: 20px">
            <el-col :xs="24">
              <el-card class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span>学习时长统计</span>
                  </div>
                </template>
                <div class="chart-content">
                  <div id="learningTimeChart" class="chart"></div>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'

// 日期范围
const dateRange = ref([])

// 模拟数据
const totalUsers = ref(1200)
const activeUsers = ref(850)
const totalCourses = ref(80)
const totalMaterials = ref(450)

// 获取统计数据
const getStatistics = () => {
  // 模拟获取统计数据
  alert('获取统计数据功能开发中...')
}

// 组件挂载时初始化图表
onMounted(() => {
  initActivityChart()
  initCourseTypeChart()
  initLearningTimeChart()
})

// 初始化用户活跃度趋势图表
const initActivityChart = () => {
  const chartDom = document.getElementById('activityChart')
  if (!chartDom) return
  
  const myChart = echarts.init(chartDom)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: [650, 720, 800, 780, 850, 920],
        type: 'line',
        smooth: true,
        lineStyle: {
          color: '#1890ff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(24, 144, 255, 0.5)'
            },
            {
              offset: 1,
              color: 'rgba(24, 144, 255, 0.1)'
            }
          ])
        }
      }
    ]
  }
  
  myChart.setOption(option)
  
  // 响应式调整
  window.addEventListener('resize', () => {
    myChart.resize()
  })
}

// 初始化课程类型分布图表
const initCourseTypeChart = () => {
  const chartDom = document.getElementById('courseTypeChart')
  if (!chartDom) return
  
  const myChart = echarts.init(chartDom)
  
  const option = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      orient: 'vertical',
      left: 'left'
    },
    series: [
      {
        name: '课程类型',
        type: 'pie',
        radius: '50%',
        data: [
          { value: 30, name: '数学类' },
          { value: 25, name: '物理类' },
          { value: 20, name: '计算机类' },
          { value: 15, name: '英语类' },
          { value: 10, name: '其他' }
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
  
  myChart.setOption(option)
  
  // 响应式调整
  window.addEventListener('resize', () => {
    myChart.resize()
  })
}

// 初始化学习时长统计图表
const initLearningTimeChart = () => {
  const chartDom = document.getElementById('learningTimeChart')
  if (!chartDom) return
  
  const myChart = echarts.init(chartDom)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: [350, 420, 380, 520, 480, 650, 720],
        type: 'bar',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: '#1890ff'
            },
            {
              offset: 1,
              color: '#40a9ff'
            }
          ])
        }
      }
    ]
  }
  
  myChart.setOption(option)
  
  // 响应式调整
  window.addEventListener('resize', () => {
    myChart.resize()
  })
}
</script>

<style scoped>
.admin-statistics {
  padding: 20px 0;
}

.statistics-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.statistics-content {
  padding: 20px;
}

.time-range-section {
  margin-bottom: 30px;
  display: flex;
  gap: 10px;
  align-items: center;
}

.stats-section {
  margin-bottom: 40px;
}

.stat-card {
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.stat-content {
  padding: 20px;
  text-align: center;
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  color: #1890ff;
  margin-bottom: 10px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.charts-section {
  margin-top: 40px;
}

.chart-card {
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.chart-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-content {
  padding: 20px;
}

.chart {
  width: 100%;
  height: 300px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .statistics-content {
    padding: 10px;
  }
  
  .time-range-section {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .time-range-section .el-date-picker {
    width: 100% !important;
  }
  
  .stat-number {
    font-size: 24px;
  }
  
  .chart {
    height: 250px;
  }
}
</style>