<template>
  <div class="stats-container">
    <!-- Fixed Header -->
    <div class="stats-header">
      <div class="header-left">
        <h2 class="title">学生学习行为分析</h2>
        
        <div class="filter-group ml-20">
          <el-select v-model="selectedLecture" placeholder="全部讲义" style="width: 200px">
            <el-option label="全部讲义" value="all" />
            <el-option label="SpringBoot核心教程" value="1" />
            <el-option label="Vue3实战指南" value="2" />
          </el-select>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始"
            end-placeholder="结束"
            size="default"
            class="ml-10"
          />
        </div>
      </div>
      <div class="header-right">
        <el-button-group>
          <el-button :icon="Refresh">刷新数据</el-button>
          <el-button type="primary" :icon="Download">导出报告</el-button>
        </el-button-group>
      </div>
    </div>

    <!-- Main Split Layout -->
    <div class="stats-layout">
      <!-- Left List Sidebar -->
      <div class="stats-sidebar">
        <div class="sidebar-search">
          <el-input v-model="searchQuery" placeholder="搜索学生姓名/学号..." :prefix-icon="Search" clearable />
        </div>
        <div class="list-header">
          <span>学生列表 ({{ filteredStudents.length }})</span>
          <el-dropdown trigger="click">
            <el-button link :icon="Sort">排序</el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item>按访问时长</el-dropdown-item>
                <el-dropdown-item>按活跃程度</el-dropdown-item>
                <el-dropdown-item>按姓名字母</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <el-scrollbar class="student-list-scroll">
          <div 
            v-for="s in filteredStudents" 
            :key="s.id" 
            class="student-item"
            :class="{ active: selectedStudent?.id === s.id }"
            @click="handleStudentChange(s)"
          >
            <el-avatar :size="36" :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${s.name}`" />
            <div class="student-info">
              <div class="name-row">
                <span class="name">{{ s.name }}</span>
                <span class="id">{{ s.id }}</span>
              </div>
              <div class="meta-row">
                <span class="duration"><el-icon class="mr-4"><Timer /></el-icon>{{ s.duration }}</span>
                <span class="class">{{ s.class }}</span>
              </div>
            </div>
            <div class="active-dot" v-if="s.isOnline"></div>
          </div>
        </el-scrollbar>
      </div>

      <!-- Right Detail Panel -->
      <div class="stats-detail">
        <el-scrollbar v-if="selectedStudent">
          <div class="detail-content">
            <!-- Summary Row -->
            <el-row :gutter="20">
              <el-col :span="6" v-for="card in detailStats" :key="card.label">
                <div class="data-mini-card">
                  <div class="card-icon" :style="{ color: card.color }">
                    <el-icon :size="20"><component :is="card.icon" /></el-icon>
                  </div>
                  <div class="card-info">
                    <div class="card-val">{{ card.value }}</div>
                    <div class="card-lab">{{ card.label }}</div>
                  </div>
                </div>
              </el-col>
            </el-row>

            <!-- Chart Sections -->
            <el-row :gutter="20" class="mt-20">
              <el-col :span="16">
                <el-card shadow="never" header="学习时间分布趋势 (近7天)">
                  <div ref="trendChartRef" class="detail-chart"></div>
                </el-card>
              </el-col>
              <el-col :span="8">
                <el-card shadow="never" header="行为倾向分析">
                  <div ref="actionChartRef" class="detail-chart"></div>
                </el-card>
              </el-col>
            </el-row>

            <!-- Timeline/Records -->
            <el-card shadow="never" class="mt-20" header="详细交互足迹">
              <el-table :data="learningRecords" style="width: 100%" size="small">
                <el-table-column prop="time" label="时间点" width="160" />
                <el-table-column prop="action" label="交互动作">
                  <template #default="{ row }">
                    <el-tag :type="getActionType(row.action)" effect="plain" size="small">{{ row.action }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="target" label="关联内容" min-width="200" />
                <el-table-column prop="duration" label="持续时长" width="100" />
                <el-table-column label="详情" width="80" fixed="right">
                  <template #default>
                    <el-button link type="primary">溯源</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </div>
        </el-scrollbar>
        
        <div v-else class="empty-placeholder">
          <el-icon :size="80" color="#E4E7ED"><DataLine /></el-icon>
          <h3>请选择一名学生查看深度分析</h3>
          <p>选中左侧列表中的学生，即可获取其完整的讲义学习画像</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { 
  Search, 
  Download, 
  Refresh, 
  Sort, 
  Timer, 
  View, 
  ChatDotSquare, 
  Download as DownloadIcon,
  CollectionTag,
  DataLine
} from '@element-plus/icons-vue'
import * as echarts from 'echarts'

const selectedLecture = ref('all')
const dateRange = ref([])
const searchQuery = ref('')
const selectedStudent = ref<any>(null)
const trendChartRef = ref<HTMLElement>()
const actionChartRef = ref<HTMLElement>()

const students = [
  { id: '2025001', name: '张三', duration: '12h 30m', views: 45, class: '软件2101', isOnline: true },
  { id: '2025002', name: '李四', duration: '10h 15m', views: 32, class: '软件2101', isOnline: false },
  { id: '2025003', name: '王五', duration: '8h 45m', views: 28, class: '计科2102', isOnline: true },
  { id: '2025004', name: '赵六', duration: '6h 20m', views: 15, class: '人工智能22', isOnline: false }
]

const filteredStudents = computed(() => {
  if (!searchQuery.value) return students
  return students.filter(s => s.name.includes(searchQuery.value) || s.id.includes(searchQuery.value))
})

const detailStats = computed(() => [
  { label: '累计阅读时长', value: selectedStudent.value?.duration || '0h', icon: Timer, color: '#409EFF' },
  { label: '讲义查看次数', value: selectedStudent.value?.views || 0, icon: View, color: '#67C23A' },
  { label: '活跃批注互动', value: '12条', icon: ChatDotSquare, color: '#E6A23C' },
  { label: '资料下载次数', value: '5次', icon: DownloadIcon, color: '#F56C6C' }
])

const learningRecords = [
  { time: '2025-01-28 14:20:15', action: '深度预览', target: 'SpringBoot核心教程 V2.1 / 第3章', duration: '25m' },
  { time: '2025-01-28 14:05:10', action: '添加批注', target: 'SpringBoot核心教程 V2.1 / P8', duration: '-' },
  { time: '2025-01-27 10:30:00', action: '文件下载', target: 'JVM调优实战.pdf', duration: '-' },
  { time: '2025-01-26 16:45:22', action: '快速翻阅', target: 'Vue3实战指南 / 全文', duration: '5m' }
]

const getActionType = (action: string) => {
  if (action.includes('预览')) return 'primary'
  if (action.includes('批注')) return 'warning'
  if (action.includes('下载')) return 'success'
  return 'info'
}

const handleStudentChange = (s: any) => {
  selectedStudent.value = s
  nextTick(() => {
    initCharts()
  })
}

const initCharts = () => {
  if (trendChartRef.value) {
    const trend = echarts.init(trendChartRef.value)
    trend.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', boundaryGap: false, data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
      yAxis: { type: 'value' },
      series: [{ 
        data: [30, 45, 12, 60, 85, 20, 40], 
        type: 'line', 
        smooth: true, 
        areaStyle: { color: 'rgba(64, 158, 255, 0.1)' },
        itemStyle: { color: '#409EFF' }
      }]
    })
  }
  
  if (actionChartRef.value) {
    const action = echarts.init(actionChartRef.value)
    action.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        data: [
          { value: 1048, name: '预览' },
          { value: 735, name: '批注' },
          { value: 580, name: '下载' },
          { value: 484, name: '收藏' }
        ]
      }]
    })
  }
}

onMounted(() => {
  handleStudentChange(students[0])
})
</script>

<style scoped>
.stats-container {
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
}

.stats-header {
  height: 60px;
  background: #fff;
  border-radius: 12px 12px 0 0;
  border: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
}

.header-left { display: flex; align-items: center; }
.title { margin: 0; font-size: 20px; font-weight: 600; }

.stats-layout {
  flex: 1;
  display: flex;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-top: none;
  border-radius: 0 0 12px 12px;
  overflow: hidden;
}

.stats-sidebar {
  width: 300px;
  border-right: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
}

.sidebar-search { padding: 16px; border-bottom: 1px solid #f9f9f9; }
.list-header { padding: 12px 16px; font-size: 13px; color: #909399; display: flex; justify-content: space-between; align-items: center; }

.student-list-scroll { flex: 1; }

.student-item {
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  border-bottom: 1px solid #fcfcfc;
}

.student-item:hover { background: #f8f9fb; }
.student-item.active { background: #f0f7ff; }

.student-item.active::before {
  content: '';
  position: absolute;
  left: 0; top: 0; bottom: 0; width: 3px;
  background: #409EFF;
}

.student-info { flex: 1; min-width: 0; }
.name-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.name { font-weight: 600; font-size: 14px; }
.id { font-size: 12px; color: #bfbfbf; }
.meta-row { display: flex; justify-content: space-between; font-size: 12px; color: #909399; }

.active-dot {
  width: 8px; height: 8px; border-radius: 50%; background: #67C23A;
  border: 2px solid #fff; box-shadow: 0 0 4px rgba(103, 194, 58, 0.4);
}

.stats-detail { flex: 1; background: #fafafa; }
.detail-content { padding: 24px; }

.data-mini-card {
  background: #fff;
  border-radius: 10px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid #f0f0f0;
}

.card-icon {
  width: 40px; height: 40px; border-radius: 8px;
  background: #f8f9fb; display: flex; align-items: center; justify-content: center;
}

.card-val { font-size: 18px; font-weight: bold; color: #262626; }
.card-lab { font-size: 12px; color: #8c8c8c; }

.detail-chart { height: 280px; }

.empty-placeholder {
  height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #bfbfbf;
}

.empty-placeholder h3 { margin: 16px 0 8px 0; color: #595959; }

.ml-10 { margin-left: 10px; }
.ml-20 { margin-left: 20px; }
.mr-4 { margin-right: 4px; }
.mt-20 { margin-top: 20px; }
</style>