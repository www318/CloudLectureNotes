<template>
  <div class="admin-stats">
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">数据统计</h2>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="ml-20"
        />
      </div>
      <div class="header-right">
        <el-dropdown split-button type="primary" @click="handleExport">
          导出报表
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>导出当前页 (Excel)</el-dropdown-item>
              <el-dropdown-item>导出全量数据 (PDF)</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button :icon="Refresh" class="ml-10" @click="refreshData">刷新数据</el-button>
      </div>
    </div>

    <el-tabs v-model="activeStatTab" type="card" class="stat-tabs">
      <el-tab-pane label="平台整体统计" name="overall">
        <el-row :gutter="20">
          <el-col :span="6" v-for="s in overallStats" :key="s.label">
            <el-card shadow="never" class="stat-mini-card">
              <div class="mini-val">{{ s.value }}</div>
              <div class="mini-label">{{ s.label }}</div>
            </el-card>
          </el-col>
        </el-row>
        <el-card shadow="never" class="mt-20">
          <template #header>
            <div class="card-header">平台访问与下载趋势</div>
          </template>
          <div ref="overallChartRef" class="chart-container"></div>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="学科维度统计" name="subject">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card shadow="never" header="学科讲义分布占比">
              <div ref="subjectPieRef" class="chart-container"></div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="never" header="学科访问量对比">
              <div ref="subjectBarRef" class="chart-container"></div>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <el-tab-pane label="师生维度统计" name="user">
        <el-row :gutter="20">
          <el-col :span="14">
            <el-card shadow="never" header="教师活跃度排行 (TOP 10)">
              <div ref="teacherRankRef" class="chart-container"></div>
            </el-card>
          </el-col>
          <el-col :span="10">
            <el-card shadow="never" header="学生学习行为分布">
              <div ref="studentBehaviorRef" class="chart-container"></div>
            </el-card>
          </el-col>
        </el-row>
        <el-card shadow="never" header="明细数据汇总" class="mt-20">
          <el-table :data="detailRecords" stripe size="small">
            <el-table-column prop="user" label="用户名" />
            <el-table-column prop="role" label="身份" />
            <el-table-column prop="upload" label="上传数" sortable />
            <el-table-column prop="view" label="浏览数" sortable />
            <el-table-column prop="download" label="下载数" sortable />
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'

const dateRange = ref([])
const activeStatTab = ref('overall')

const overallStats = [
  { label: '总用户数', value: '186' },
  { label: '总讲义数', value: '928' },
  { label: '累计访问', value: '15,632' },
  { label: '存储占用率', value: '38.5%' }
]

const overallChartRef = ref<HTMLElement>()
const subjectPieRef = ref<HTMLElement>()
const subjectBarRef = ref<HTMLElement>()
const teacherRankRef = ref<HTMLElement>()
const studentBehaviorRef = ref<HTMLElement>()

const initOverallChart = () => {
  if (!overallChartRef.value) return
  const chart = echarts.init(overallChartRef.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['访问量', '下载量', '上传量'] },
    xAxis: { type: 'category', data: ['01-22', '01-23', '01-24', '01-25', '01-26', '01-27', '01-28'] },
    yAxis: [
      { type: 'value', name: '次数' },
      { type: 'value', name: '份数', position: 'right' }
    ],
    series: [
      { name: '访问量', type: 'line', smooth: true, data: [800, 1200, 950, 1400, 1700, 2100, 2400] },
      { name: '下载量', type: 'line', smooth: true, data: [200, 450, 300, 500, 800, 1100, 1300] },
      { name: '上传量', type: 'bar', yAxisIndex: 1, data: [15, 20, 10, 30, 25, 45, 50], itemStyle: { color: '#67C23A' } }
    ]
  })
}

const initSubjectCharts = () => {
  if (subjectPieRef.value) {
    const pie = echarts.init(subjectPieRef.value)
    pie.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: '60%',
        data: [
          { value: 335, name: '计算机科学' },
          { value: 310, name: '汉语言文学' },
          { value: 234, name: '数学' },
          { value: 135, name: '物理学' },
          { value: 154, name: '其他' }
        ]
      }]
    })
  }
  if (subjectBarRef.value) {
    const bar = echarts.init(subjectBarRef.value)
    bar.setOption({
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: ['计算机', '文学', '数学', '物理', '英语'] },
      series: [{ type: 'bar', data: [5200, 4800, 3200, 2100, 1500], itemStyle: { color: '#409EFF' } }]
    })
  }
}

const initUserCharts = () => {
  if (teacherRankRef.value) {
    const rank = echarts.init(teacherRankRef.value)
    rank.setOption({
      xAxis: { type: 'category', data: ['王老师', '张老师', '李老师', '赵老师', '钱老师'] },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data: [85, 72, 68, 55, 42], label: { show: true, position: 'top' } }]
    })
  }
  if (studentBehaviorRef.value) {
    const behavior = echarts.init(studentBehaviorRef.value)
    behavior.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        data: [
          { value: 60, name: '浏览讲义' },
          { value: 20, name: '批注互动' },
          { value: 10, name: '收藏资源' },
          { value: 10, name: '下载文件' }
        ]
      }]
    })
  }
}

watch(activeStatTab, (val) => {
  nextTick(() => {
    if (val === 'overall') initOverallChart()
    if (val === 'subject') initSubjectCharts()
    if (val === 'user') initUserCharts()
  })
})

const detailRecords = [
  { user: '张三老师', role: '教师', upload: 45, view: 1200, download: 350 },
  { user: '李四同学', role: '学生', upload: 0, view: 85, download: 12 },
  { user: '王五教授', role: '教师', upload: 82, view: 3100, download: 890 }
]

const handleExport = () => ElMessage.success('报表生成中，请稍后在下载列表查看')
const refreshData = () => ElMessage.success('数据已更新至最新状态')

onMounted(() => {
  initOverallChart()
})
</script>

<style scoped>
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.header-left { display: flex; align-items: center; }
.page-title { margin: 0; font-size: 20px; font-weight: 600; }

.stat-tabs { background: #fff; padding: 20px; border-radius: 12px; }

.stat-mini-card {
  text-align: center;
  border: 1px solid #f0f2f5;
  background: #fcfcfc;
}

.mini-val { font-size: 28px; font-weight: bold; color: #1890ff; margin-bottom: 4px; }
.mini-label { font-size: 13px; color: #909399; }

.chart-container { height: 350px; }

.ml-10 { margin-left: 10px; }
.ml-20 { margin-left: 20px; }
.mt-20 { margin-top: 20px; }
</style>