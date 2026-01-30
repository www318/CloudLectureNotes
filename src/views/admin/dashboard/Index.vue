<template>
  <div class="admin-dashboard">
    <!-- Header -->
    <div class="page-header">
      <h2 class="page-title">平台仪表盘</h2>
      <div class="header-actions">
        <el-button :icon="Refresh">刷新数据</el-button>
        <el-radio-group v-model="timeRange" size="default">
          <el-radio-button label="today">今日</el-radio-button>
          <el-radio-button label="7d">近7天</el-radio-button>
          <el-radio-button label="30d">近30天</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <!-- Stats Cards -->
    <el-row :gutter="20">
      <el-col :span="6" v-for="card in statsCards" :key="card.title">
        <el-card shadow="hover" class="stats-card">
          <div class="card-body">
            <div class="card-icon" :style="{ backgroundColor: card.bgColor }">
              <el-icon :size="24" :color="card.iconColor"><component :is="card.icon" /></el-icon>
            </div>
            <div class="card-info">
              <div class="card-title">{{ card.title }}</div>
              <div class="card-value">{{ card.value }}</div>
              <div class="card-footer">{{ card.footer }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mt-20">
      <!-- To-do List -->
      <el-col :span="8">
        <el-card shadow="never" class="dashboard-card todo-card">
          <template #header>
            <div class="card-header">
              <span class="title">待处理事项</span>
              <el-tag type="danger" effect="dark" round size="small">3 条</el-tag>
              <el-button link class="ml-auto">标记全部已读</el-button>
            </div>
          </template>
          <div class="todo-list">
            <div class="todo-item urgent" @click="$router.push('/admin/config/storage')">
              <el-icon class="mr-10"><Warning /></el-icon>
              <div class="todo-info">
                <div class="todo-text">存储扩容申请 (2条)</div>
                <div class="todo-time">2026-01-28 14:30</div>
              </div>
              <el-icon class="ml-auto"><ArrowRight /></el-icon>
            </div>
            <div class="todo-item" @click="$router.push('/admin/users')">
              <el-icon class="mr-10"><UserFilled /></el-icon>
              <div class="todo-info">
                <div class="todo-text">异常账号提醒 (1条)</div>
                <div class="todo-time">2026-01-27 10:00</div>
              </div>
              <el-icon class="ml-auto"><ArrowRight /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- System Status -->
      <el-col :span="16">
        <el-card shadow="never" class="dashboard-card status-card">
          <template #header>
            <div class="card-header">
              <span class="title">系统运行状态</span>
              <el-tag type="success" size="small">运行中</el-tag>
            </div>
          </template>
          <div class="status-grid">
            <div class="status-item">
              <div class="label">服务器状态</div>
              <div class="value success"><el-icon><CircleCheck /></el-icon> 正常</div>
            </div>
            <div class="status-item">
              <div class="label">数据库状态</div>
              <div class="value success"><el-icon><CircleCheck /></el-icon> 正常</div>
            </div>
            <div class="status-item">
              <div class="label">缓存状态</div>
              <div class="value success"><el-icon><CircleCheck /></el-icon> 正常</div>
            </div>
            <div class="status-item full">
              <div class="label">最近备份时间</div>
              <div class="value text">2026-01-28 23:00</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- Trends Chart -->
    <el-card shadow="never" class="mt-20 trend-card">
      <template #header>
        <div class="card-header">
          <span class="title">近7天访问量趋势</span>
        </div>
      </template>
      <div ref="chartRef" class="trend-chart"></div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { 
  Refresh, User, Document, View, PieChart, 
  Warning, UserFilled, ArrowRight, CircleCheck 
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

const timeRange = ref('today')
const chartRef = ref<HTMLElement>()

const statsCards = [
  { title: '总用户数', value: '186', footer: '教师23 / 学生163', icon: User, bgColor: '#e6f7ff', iconColor: '#1890ff' },
  { title: '总讲义数', value: '928', footer: '已分类896份', icon: Document, bgColor: '#f6ffed', iconColor: '#52c41a' },
  { title: '总访问量', value: '15,632', footer: '今日528次', icon: View, bgColor: '#fff7e6', iconColor: '#fa8c16' },
  { title: '存储使用率', value: '38%', footer: '190GB / 500GB', icon: PieChart, bgColor: '#fff1f0', iconColor: '#f5222d' }
]

const initChart = () => {
  if (chartRef.value) {
    const myChart = echarts.init(chartRef.value)
    myChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', boundaryGap: false, data: ['01-22', '01-23', '01-24', '01-25', '01-26', '01-27', '01-28'] },
      yAxis: { type: 'value' },
      series: [{
        name: '访问次数',
        type: 'line',
        smooth: true,
        data: [1200, 1500, 1100, 1800, 2200, 2500, 2800],
        areaStyle: { color: 'rgba(24, 144, 255, 0.1)' },
        itemStyle: { color: '#1890ff' }
      }]
    })
  }
}

onMounted(() => {
  initChart()
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 16px;
}

.stats-card {
  border: none;
  border-radius: 12px;
}

.card-body {
  display: flex;
  align-items: center;
  gap: 16px;
}

.card-icon {
  width: 54px;
  height: 54px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-title {
  font-size: 13px;
  color: #8c8c8c;
  margin-bottom: 4px;
}

.card-value {
  font-size: 24px;
  font-weight: bold;
  color: #262626;
  margin-bottom: 4px;
}

.card-footer {
  font-size: 12px;
  color: #bfbfbf;
}

.dashboard-card {
  border-radius: 12px;
  height: 280px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-header .title {
  font-weight: bold;
  color: #262626;
}

.todo-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.todo-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: #f8f9fb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  border-left: 4px solid #dcdfe6;
}

.todo-item:hover {
  background: #f0f2f5;
  transform: translateX(4px);
}

.todo-item.urgent {
  border-left-color: #f5222d;
  background: #fff1f0;
}

.todo-text {
  font-size: 14px;
  font-weight: 500;
  color: #262626;
}

.todo-time {
  font-size: 12px;
  color: #bfbfbf;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.status-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-item.full {
  grid-column: span 3;
}

.status-item .label {
  font-size: 13px;
  color: #8c8c8c;
}

.status-item .value {
  font-size: 16px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}

.value.success { color: #52c41a; }
.value.text { color: #262626; }

.trend-card {
  border-radius: 12px;
}

.trend-chart {
  height: 320px;
}

.mt-20 { margin-top: 20px; }
.ml-auto { margin-left: auto; }
.mr-10 { margin-right: 10px; }
</style>