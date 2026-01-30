<template>
  <div class="dashboard-container">
    <div class="welcome-section">
      <div class="welcome-text">
        <h2>早安，李老师</h2>
        <p>今天是 2025年1月28日，您有 3 个待办事项和 2 条新消息。</p>
      </div>
      <div class="quick-actions">
        <el-button type="primary" :icon="Plus" @click="$router.push('/lectures')">上传新讲义</el-button>
        <el-button :icon="Share" @click="$router.push('/share')">发起分享</el-button>
      </div>
    </div>

    <el-row :gutter="20" class="stat-grid">
      <el-col :span="6" v-for="item in stats" :key="item.title">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-main">
            <div class="stat-icon" :style="{ color: item.color, backgroundColor: item.bg }">
              <el-icon :size="24"><component :is="item.icon" /></el-icon>
            </div>
            <div class="stat-info">
              <div class="label">{{ item.title }}</div>
              <div class="value">{{ item.value }}</div>
              <div class="trend" :class="item.trend > 0 ? 'up' : 'down'">
                <el-icon><CaretTop v-if="item.trend > 0" /><CaretBottom v-else /></el-icon>
                {{ Math.abs(item.trend) }}% 较上周
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <div class="dashboard-content">
      <div class="main-column">
        <!-- Chart Section -->
        <el-card shadow="never" header="学习活跃度趋势" class="chart-card">
          <div ref="activityChartRef" class="activity-chart"></div>
        </el-card>

        <!-- Recent Table -->
        <el-card shadow="never" class="mt-20">
          <template #header>
            <div class="card-header">
              <span>最近讲义活动</span>
              <el-button link type="primary">查看全部</el-button>
            </div>
          </template>
          <el-table :data="recentLectures" style="width: 100%">
            <el-table-column prop="name" label="讲义名称" min-width="200" />
            <el-table-column prop="status" label="当前状态">
              <template #default="{ row }">
                <el-tag :type="row.status === '已发布' ? 'success' : 'info'" round size="small">
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="views" label="访问次数" width="100" />
            <el-table-column prop="date" label="更新时间" width="150" />
            <el-table-column label="操作" width="100" fixed="right">
              <template #default>
                <el-button link type="primary">管理</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </div>

      <div class="side-column">
        <!-- Quick Tools -->
        <el-card shadow="never" header="常用工具" class="tools-card">
          <div class="tools-grid">
            <div v-for="tool in quickTools" :key="tool.name" class="tool-item" @click="$router.push(tool.path)">
              <div class="tool-icon" :style="{ backgroundColor: tool.bg }">
                <el-icon :size="20" color="#fff"><component :is="tool.icon" /></el-icon>
              </div>
              <span class="tool-name">{{ tool.name }}</span>
            </div>
          </div>
        </el-card>

        <!-- Top Students -->
        <el-card shadow="never" header="活跃学生排行" class="mt-20">
          <div v-for="(student, index) in topStudents" :key="student.name" class="student-rank-item">
            <div class="rank-num" :class="{ 'top-3': index < 3 }">{{ index + 1 }}</div>
            <el-avatar :size="32" :src="student.avatar" />
            <div class="student-info">
              <div class="name">{{ student.name }}</div>
              <div class="time">停留 {{ student.time }}</div>
            </div>
            <div class="score-dot" :style="{ opacity: 1 - index * 0.2 }"></div>
          </div>
          <el-button class="w-full mt-10" plain size="small">完整榜单</el-button>
        </el-card>

        <!-- Storage Card -->
        <el-card shadow="never" class="storage-card mt-20">
          <div class="storage-header">
            <span>云端存储空间</span>
            <el-icon color="#909399"><InfoFilled /></el-icon>
          </div>
          <div class="storage-body">
            <el-progress 
              type="dashboard" 
              :percentage="28" 
              :width="120"
              :stroke-width="10"
              color="#409EFF"
            >
              <template #default="{ percentage }">
                <div class="progress-content">
                  <span class="pct">{{ percentage }}%</span>
                  <span class="txt">已使用</span>
                </div>
              </template>
            </el-progress>
            <div class="storage-detail">
              <p>2.8GB / 10GB</p>
              <el-button type="primary" link size="small">提升额度</el-button>
            </div>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { 
  Document, 
  Share, 
  User, 
  View, 
  Plus, 
  CaretTop, 
  CaretBottom,
  Tools,
  ChatDotRound,
  DataAnalysis,
  Star,
  InfoFilled
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

const activityChartRef = ref<HTMLElement>()

const stats = [
  { title: '在线讲义', value: '28', icon: Document, color: '#409EFF', bg: '#ecf5ff', trend: 12 },
  { title: '累计分享', value: '156', icon: Share, color: '#67C23A', bg: '#f0f9eb', trend: 5 },
  { title: '活跃学生', value: '42', icon: User, color: '#E6A23C', bg: '#fdf6ec', trend: -2 },
  { title: '总访问量', value: '2.4k', icon: View, color: '#F56C6C', bg: '#fef0f0', trend: 8 }
]

const recentLectures = [
  { name: 'SpringBoot核心教程', status: '已发布', views: 456, date: '2025-01-20' },
  { name: 'Vue3实战指南', status: '已发布', views: 231, date: '2025-01-18' },
  { name: '微服务架构设计', status: '未分享', views: 0, date: '2025-01-15' },
  { name: 'JVM调优实战', status: '已发布', views: 89, date: '2025-01-10' }
]

const quickTools = [
  { name: '消息通知', icon: ChatDotRound, bg: '#409EFF', path: '/messages' },
  { name: '数据看板', icon: DataAnalysis, bg: '#67C23A', path: '/student-data' },
  { name: '讲义管理', icon: Document, bg: '#E6A23C', path: '/lectures' },
  { name: '收藏夹', icon: Star, bg: '#F56C6C', path: '/profile' }
]

const topStudents = [
  { name: '张三', time: '12h 30m', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1' },
  { name: '李四', time: '10h 15m', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2' },
  { name: '王五', time: '8h 45m', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=3' },
  { name: '赵六', time: '6h 20m', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=4' }
]

const initChart = () => {
  if (!activityChartRef.value) return
  const chart = echarts.init(activityChartRef.value)
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['访问量', '批注数'], right: 10, top: 0 },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['01-22', '01-23', '01-24', '01-25', '01-26', '01-27', '01-28']
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '访问量',
        type: 'line',
        smooth: true,
        data: [120, 132, 101, 134, 190, 230, 210],
        areaStyle: { color: 'rgba(64, 158, 255, 0.1)' },
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '批注数',
        type: 'line',
        smooth: true,
        data: [22, 32, 11, 34, 50, 60, 45],
        itemStyle: { color: '#67C23A' }
      }
    ]
  }
  chart.setOption(option)
}

onMounted(() => {
  initChart()
})
</script>

<style scoped>
.dashboard-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-text h2 { margin: 0 0 8px 0; font-size: 24px; }
.welcome-text p { margin: 0; color: #909399; font-size: 14px; }

.stat-grid { margin-bottom: 4px; }

.stat-card { border: none; transition: transform 0.3s; }
.stat-card:hover { transform: translateY(-5px); }

.stat-main { display: flex; align-items: center; gap: 16px; }

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-info .label { font-size: 13px; color: #909399; margin-bottom: 4px; }
.stat-info .value { font-size: 24px; font-weight: bold; color: #303133; }
.stat-info .trend { font-size: 12px; margin-top: 4px; display: flex; align-items: center; }
.trend.up { color: #f56c6c; }
.trend.down { color: #67c23a; }

.dashboard-content {
  display: flex;
  gap: 20px;
}

.main-column { flex: 1; min-width: 0; }
.side-column { width: 320px; flex-shrink: 0; }

.activity-chart { height: 350px; }

.card-header { display: flex; justify-content: space-between; align-items: center; }

.tools-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.tool-item {
  background: #f8f9fb;
  padding: 16px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.tool-item:hover { background: #ecf5ff; }

.tool-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tool-name { font-size: 13px; color: #606266; }

.student-rank-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #f2f6fc;
}

.student-rank-item:last-child { border-bottom: none; }

.rank-num {
  width: 20px;
  height: 20px;
  font-size: 12px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}

.rank-num.top-3 { color: #E6A23C; }

.student-info { flex: 1; }
.student-info .name { font-size: 14px; font-weight: 500; }
.student-info .time { font-size: 12px; color: #909399; }

.score-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #409EFF;
}

.storage-card { background: #f8f9fb; border: none; }
.storage-header { display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; margin-bottom: 20px; }
.storage-body { display: flex; flex-direction: column; align-items: center; gap: 15px; }

.progress-content { display: flex; flex-direction: column; align-items: center; }
.progress-content .pct { font-size: 24px; font-weight: bold; color: #303133; }
.progress-content .txt { font-size: 12px; color: #909399; }

.storage-detail { text-align: center; }
.storage-detail p { margin: 0 0 5px 0; font-size: 13px; color: #606266; }

.mt-20 { margin-top: 20px; }
.mt-10 { margin-top: 10px; }
.w-full { width: 100%; }
</style>