<template>
  <div class="admin-dashboard">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">管理仪表盘</h2>
      <div class="page-actions">
        <el-button size="small" @click="refreshDashboard">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
        <el-button size="small" type="primary" @click="exportDashboard">
          <el-icon><Download /></el-icon>
          导出报告
        </el-button>
      </div>
    </div>
    
    <!-- 紧急告警 -->
    <el-card shadow="hover" class="alerts-card">
      <div class="alerts-header">
        <h3>
          <el-icon><Warning /></el-icon>
          紧急告警（实时滚动）
        </h3>
        <el-button size="small" @click="viewAllAlerts">查看全部</el-button>
      </div>
      <div class="alerts-container">
        <div
          v-for="alert in alerts"
          :key="alert.id"
          class="alert-item"
          :class="alert.level"
        >
          <span class="alert-level">{{ alert.levelText }}</span>
          <span class="alert-content">{{ alert.content }}</span>
          <span class="alert-time">{{ alert.time }}</span>
          <el-button size="small" @click="handleAlert(alert.id)">处理</el-button>
        </div>
      </div>
    </el-card>
    
    <!-- 核心指标和趋势图 -->
    <div class="metrics-section">
      <!-- 核心指标卡片 -->
      <div class="metrics-cards">
        <!-- 用户指标 -->
        <el-card shadow="hover" class="metric-card">
          <div class="metric-header">
            <el-icon><User /></el-icon>
            <h4>用户总数</h4>
          </div>
          <div class="metric-value">{{ userCount }}</div>
          <div class="metric-change" :class="userChange > 0 ? 'positive' : 'negative'">
            <el-icon v-if="userChange > 0"><ArrowUp /></el-icon>
            <el-icon v-else><ArrowDown /></el-icon>
            {{ Math.abs(userChange) }}%
          </div>
          <div class="metric-detail">较上月</div>
        </el-card>
        
        <!-- 内容指标 -->
        <el-card shadow="hover" class="metric-card">
          <div class="metric-header">
            <el-icon><Document /></el-icon>
            <h4>内容总数</h4>
          </div>
          <div class="metric-value">{{ contentCount }}</div>
          <div class="metric-change" :class="contentChange > 0 ? 'positive' : 'negative'">
            <el-icon v-if="contentChange > 0"><ArrowUp /></el-icon>
            <el-icon v-else><ArrowDown /></el-icon>
            {{ Math.abs(contentChange) }}%
          </div>
          <div class="metric-detail">较上月</div>
        </el-card>
        
        <!-- 资源指标 -->
        <el-card shadow="hover" class="metric-card">
          <div class="metric-header">
            <el-icon><Monitor /></el-icon>
            <h4>资源使用率</h4>
          </div>
          <div class="metric-value">{{ resourceUsage }}%</div>
          <div class="resource-bar">
            <div 
              class="resource-progress" 
              :style="{ width: resourceUsage + '%' }"
              :class="{ 'warning': resourceUsage > 80, 'danger': resourceUsage > 90 }"
            ></div>
          </div>
          <div class="metric-detail">{{ resourceUsed }}TB / {{ resourceTotal }}TB</div>
        </el-card>
      </div>
      
      <!-- 核心指标趋势图 -->
      <el-card shadow="hover" class="chart-card">
        <div class="chart-header">
          <h3>
            <el-icon><DataAnalysis /></el-icon>
            核心指标趋势图
          </h3>
          <div class="chart-controls">
            <el-select v-model="chartRange" size="small" @change="updateChart">
              <el-option label="近7天" value="7d" />
              <el-option label="近30天" value="30d" />
              <el-option label="近90天" value="90d" />
            </el-select>
          </div>
        </div>
        <div class="chart-container">
          <div ref="trendChartRef" class="trend-chart"></div>
        </div>
      </el-card>
    </div>
    
    <!-- 待办任务和系统健康度 -->
    <div class="bottom-section">
      <!-- 待办任务 -->
      <el-card shadow="hover" class="tasks-card">
        <div class="tasks-header">
          <h3>
            <el-icon><Check /></el-icon>
            待办任务（智能优先级排序）
          </h3>
          <el-button size="small" @click="viewAllTasks">查看全部</el-button>
        </div>
        <div class="tasks-list">
          <div
            v-for="task in tasks"
            :key="task.id"
            class="task-item"
            :class="task.priority"
          >
            <span class="task-priority">{{ task.priorityText }}</span>
            <span class="task-content">{{ task.content }}</span>
            <el-button size="small" @click="handleTask(task.id)">{{ task.action }}</el-button>
          </div>
        </div>
      </el-card>
      
      <!-- 系统健康度 -->
      <el-card shadow="hover" class="health-card">
        <div class="health-header">
          <h3>
            <el-icon><Check /></el-icon>
            系统健康度（实时监控）
          </h3>
          <el-button size="small" @click="viewDetailedMonitoring">查看详细监控</el-button>
        </div>
        <div class="health-status">
          <div class="service-status">
            <h4>服务状态</h4>
            <div class="services-list">
              <div
                v-for="service in services"
                :key="service.name"
                class="service-item"
                :class="service.status"
              >
                <el-icon :class="service.icon">{{ service.iconComponent }}</el-icon>
                {{ service.name }}
              </div>
            </div>
          </div>
          <div class="system-metrics">
            <h4>系统指标</h4>
            <div class="metric-item">
              <span class="metric-label">响应时间：</span>
              <span class="metric-value">{{ avgResponseTime }}ms</span>
              <span class="metric-detail">(P95: {{ p95ResponseTime }}ms)</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">在线用户：</span>
              <span class="metric-value">{{ onlineUsers }}人</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">CPU使用率：</span>
              <span class="metric-value">{{ cpuUsage }}%</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">内存使用率：</span>
              <span class="metric-value">{{ memoryUsage }}%</span>
            </div>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 告警详情弹窗 -->
    <el-dialog
      v-model="alertDialogVisible"
      title="告警详情"
      width="600px"
    >
      <div class="alert-detail-content">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="告警级别">{{ selectedAlert?.levelText }}</el-descriptions-item>
          <el-descriptions-item label="告警内容">{{ selectedAlert?.content }}</el-descriptions-item>
          <el-descriptions-item label="告警时间">{{ selectedAlert?.time }}</el-descriptions-item>
          <el-descriptions-item label="告警来源">{{ selectedAlert?.source }}</el-descriptions-item>
          <el-descriptions-item label="处理状态">{{ selectedAlert?.status }}</el-descriptions-item>
        </el-descriptions>
        <div class="alert-actions">
          <el-button size="small" @click="markAsProcessed">标记为已处理</el-button>
          <el-button size="small" type="primary" @click="escalateAlert">升级处理</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { Refresh, Download, Warning, DataAnalysis, Check, ArrowUp, ArrowDown, User, Document, Monitor, Check as CheckIcon, Close, Loading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 状态变量
const trendChartRef = ref(null)
const trendChart = ref(null)
const chartRange = ref('30d')
const alertDialogVisible = ref(false)
const selectedAlert = ref(null)

// 告警数据
const alerts = ref([
  {
    id: 1,
    level: 'danger',
    levelText: '高危',
    content: '检测到3份讲义含敏感词"赌博"（需2小时内处理）',
    time: '10分钟前',
    source: '内容审核系统',
    status: '未处理'
  },
  {
    id: 2,
    level: 'warning',
    levelText: '中危',
    content: '存储使用率达85%（建议扩容）',
    time: '30分钟前',
    source: '存储监控系统',
    status: '处理中'
  },
  {
    id: 3,
    level: 'info',
    levelText: '提示',
    content: '今日新增教师账号申请5个',
    time: '1小时前',
    source: '用户管理系统',
    status: '未处理'
  }
])

// 核心指标
const userCount = ref(12845)
const userChange = ref(5.2)
const contentCount = ref(8932)
const contentChange = ref(3.8)
const resourceUsage = ref(85)
const resourceUsed = ref(425)
const resourceTotal = ref(500)

// 待办任务
const tasks = ref([
  {
    id: 1,
    priority: 'high',
    priorityText: '❗',
    content: '处理敏感讲义（3份）',
    action: '立即处理'
  },
  {
    id: 2,
    priority: 'high',
    priorityText: '❗',
    content: '审核教师账号（5个）',
    action: '批量审批'
  },
  {
    id: 3,
    priority: 'medium',
    priorityText: 'ℹ️',
    content: '查看昨日操作日志',
    action: '查看详情'
  },
  {
    id: 4,
    priority: 'medium',
    priorityText: 'ℹ️',
    content: '处理学生举报（2起）',
    action: '处理'
  }
])

// 系统服务状态
const services = ref([
  {
    name: 'API服务',
    status: 'normal',
    icon: 'normal-icon',
    iconComponent: CheckIcon
  },
  {
    name: '存储服务',
    status: 'normal',
    icon: 'normal-icon',
    iconComponent: CheckIcon
  },
  {
    name: '数据库',
    status: 'normal',
    icon: 'normal-icon',
    iconComponent: CheckIcon
  },
  {
    name: '消息队列',
    status: 'normal',
    icon: 'normal-icon',
    iconComponent: CheckIcon
  }
])

// 系统指标
const avgResponseTime = ref(286)
const p95ResponseTime = ref(412)
const onlineUsers = ref(1247)
const cpuUsage = ref(45)
const memoryUsage = ref(68)

// 模拟数据：趋势图数据
const getTrendData = () => {
  const days = chartRange.value === '7d' ? 7 : chartRange.value === '30d' ? 30 : 90
  const dates = []
  const activeUsers = []
  const lectureUploads = []
  const contentIntercepts = []
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    dates.push(`${date.getMonth() + 1}/${date.getDate()}`)
    
    // 模拟数据
    activeUsers.push(Math.floor(10000 + Math.random() * 5000))
    lectureUploads.push(Math.floor(200 + Math.random() * 150))
    contentIntercepts.push(Math.floor(5 + Math.random() * 20))
  }
  
  return {
    dates,
    activeUsers,
    lectureUploads,
    contentIntercepts
  }
}

// 初始化趋势图
const initTrendChart = () => {
  if (!trendChartRef.value) return
  
  trendChart.value = echarts.init(trendChartRef.value)
  updateChart()
}

// 更新趋势图
const updateChart = () => {
  if (!trendChart.value) return
  
  const data = getTrendData()
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['活跃用户', '讲义上传量', '敏感内容拦截']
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
      data: data.dates
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '活跃用户',
        type: 'line',
        data: data.activeUsers,
        smooth: true,
        lineStyle: {
          color: '#722ED1'
        }
      },
      {
        name: '讲义上传量',
        type: 'line',
        data: data.lectureUploads,
        smooth: true,
        lineStyle: {
          color: '#1890FF'
        }
      },
      {
        name: '敏感内容拦截',
        type: 'line',
        data: data.contentIntercepts,
        smooth: true,
        lineStyle: {
          color: '#F56C6C'
        }
      }
    ]
  }
  
  trendChart.value.setOption(option)
}

// 刷新仪表盘
const refreshDashboard = () => {
  // 模拟刷新数据
  ElMessage({
    message: '数据已刷新',
    type: 'success'
  })
}

// 导出仪表盘
const exportDashboard = () => {
  ElMessage({
    message: '报告导出功能已触发',
    type: 'info'
  })
}

// 查看全部告警
const viewAllAlerts = () => {
  router.push('/admin/alerts')
}

// 处理告警
const handleAlert = (id) => {
  const alert = alerts.value.find(a => a.id === id)
  if (alert) {
    selectedAlert.value = alert
    alertDialogVisible.value = true
  }
}

// 标记为已处理
const markAsProcessed = () => {
  if (selectedAlert.value) {
    selectedAlert.value.status = '已处理'
    alertDialogVisible.value = false
    ElMessage({
      message: '告警已标记为已处理',
      type: 'success'
    })
  }
}

// 升级处理
const escalateAlert = () => {
  if (selectedAlert.value) {
    alertDialogVisible.value = false
    ElMessage({
      message: '告警已升级处理',
      type: 'warning'
    })
  }
}

// 查看全部任务
const viewAllTasks = () => {
  router.push('/admin/tasks')
}

// 处理任务
const handleTask = (id) => {
  const task = tasks.value.find(t => t.id === id)
  if (task) {
    ElMessage({
      message: `任务 "${task.content}" 处理功能已触发`,
      type: 'info'
    })
  }
}

// 查看详细监控
const viewDetailedMonitoring = () => {
  router.push('/admin/monitoring')
}

// 组件挂载
onMounted(() => {
  nextTick(() => {
    initTrendChart()
  })
  
  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    trendChart.value?.resize()
  })
})
</script>

<style scoped>
.admin-dashboard {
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
}

/* 紧急告警 */
.alerts-card {
  margin-bottom: 24px;
}

.alerts-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.alerts-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.alerts-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  background-color: #f5f7fa;
  border-left: 4px solid #dcdfe6;
}

.alert-item.danger {
  border-left-color: #f56c6c;
  background-color: #fef0f0;
}

.alert-item.warning {
  border-left-color: #e6a23c;
  background-color: #fff7e6;
}

.alert-item.info {
  border-left-color: #909399;
  background-color: #f5f7fa;
}

.alert-level {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.alert-item.danger .alert-level {
  background-color: #fef0f0;
  color: #f56c6c;
}

.alert-item.warning .alert-level {
  background-color: #fff7e6;
  color: #e6a23c;
}

.alert-item.info .alert-level {
  background-color: #f5f7fa;
  color: #909399;
}

.alert-content {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

.alert-time {
  font-size: 12px;
  color: #909399;
  white-space: nowrap;
}

/* 核心指标和趋势图 */
.metrics-section {
  margin-bottom: 24px;
}

.metrics-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 24px;
}

.metric-card {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.metric-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.metric-header h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: #606266;
}

.metric-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 12px;
}

.metric-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  margin-bottom: 8px;
}

.metric-change.positive {
  color: #67c23a;
}

.metric-change.negative {
  color: #f56c6c;
}

.metric-detail {
  font-size: 12px;
  color: #909399;
}

.resource-bar {
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  margin: 12px 0;
}

.resource-progress {
  height: 100%;
  background-color: #67c23a;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.resource-progress.warning {
  background-color: #e6a23c;
}

.resource-progress.danger {
  background-color: #f56c6c;
}

/* 趋势图 */
.chart-card {
  margin-bottom: 24px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.chart-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.chart-container {
  height: 400px;
}

.trend-chart {
  width: 100%;
  height: 100%;
}

/* 底部 section */
.bottom-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

/* 待办任务 */
.tasks-card {
  height: 100%;
}

.tasks-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.tasks-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  background-color: #f5f7fa;
  border-left: 4px solid #dcdfe6;
}

.task-item.high {
  border-left-color: #f56c6c;
  background-color: #fef0f0;
}

.task-item.medium {
  border-left-color: #e6a23c;
  background-color: #fff7e6;
}

.task-item.low {
  border-left-color: #67c23a;
  background-color: #f6ffed;
}

.task-priority {
  font-size: 14px;
  font-weight: bold;
  min-width: 20px;
}

.task-content {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

/* 系统健康度 */
.health-card {
  height: 100%;
}

.health-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.health-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.health-status {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.service-status h4,
.system-metrics h4 {
  margin: 0 0 16px 0;
  font-size: 14px;
  font-weight: 500;
  color: #606266;
}

.services-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.service-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
}

.service-item.normal {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.service-item.warning {
  background-color: #fff7e6;
  color: #fa8c16;
  border: 1px solid #ffd591;
}

.service-item.danger {
  background-color: #fef0f0;
  color: #f5222d;
  border: 1px solid #ffccc7;
}

.normal-icon {
  color: #52c41a;
}

.warning-icon {
  color: #fa8c16;
}

.danger-icon {
  color: #f5222d;
}

.system-metrics {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.metric-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.metric-label {
  color: #606266;
  min-width: 100px;
}

.metric-value {
  font-weight: 500;
  color: #303133;
}

.metric-detail {
  font-size: 12px;
  color: #909399;
}

/* 告警详情弹窗 */
.alert-detail-content {
  padding: 20px 0;
}

.alert-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .metrics-cards {
    grid-template-columns: 1fr;
  }
  
  .bottom-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .alerts-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .task-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .services-list {
    flex-direction: column;
  }
  
  .service-item {
    width: 100%;
  }
}
</style>