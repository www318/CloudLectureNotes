<template>
  <div class="admin-data-center">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>📊 数据中心</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleExportReport">
              <el-icon><Download /></el-icon>
              导出报告
            </el-button>
            <el-button @click="handleRefreshData">
              <el-icon><Refresh /></el-icon>
              刷新数据
            </el-button>
          </div>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <!-- 平台数据看板 -->
        <el-tab-pane label="📈 平台数据看板">
          <div class="dashboard-content">
            <div class="metrics-grid">
              <el-card class="metric-card">
                <div class="metric-title">活跃用户</div>
                <div class="metric-value">12,845</div>
                <div class="metric-change positive">+18%</div>
                <div class="metric-desc">同比上月</div>
              </el-card>
              <el-card class="metric-card">
                <div class="metric-title">日均讲义</div>
                <div class="metric-value">287</div>
                <div class="metric-change positive">+22%</div>
                <div class="metric-desc">同比上月</div>
              </el-card>
              <el-card class="metric-card">
                <div class="metric-title">审核通过率</div>
                <div class="metric-value">98.7%</div>
                <div class="metric-change neutral">-0.2%</div>
                <div class="metric-desc">同比上月</div>
              </el-card>
              <el-card class="metric-card">
                <div class="metric-title">平均停留</div>
                <div class="metric-value">7.3分钟</div>
                <div class="metric-change positive">+0.5分钟</div>
                <div class="metric-desc">同比上月</div>
              </el-card>
            </div>

            <div class="charts-grid">
              <el-card class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span>🌍 用户分布热力图</span>
                    <el-select v-model="heatmapType" size="small">
                      <el-option label="院系分布" value="department" />
                      <el-option label="地域分布" value="region" />
                    </el-select>
                  </div>
                </template>
                <div id="userHeatmap" ref="userHeatmapRef" class="chart-container"></div>
              </el-card>

              <el-card class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span>📉 资源使用趋势</span>
                    <el-button size="small" @click="handleSetThreshold">
                      设置预警阈值
                    </el-button>
                  </div>
                </template>
                <div id="resourceTrend" ref="resourceTrendRef" class="chart-container"></div>
              </el-card>

              <el-card class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span>🚨 异常行为监控</span>
                    <el-button size="small" @click="handleViewAllAbnormal">
                      查看全部
                    </el-button>
                  </div>
                </template>
                <div class="abnormal-behaviors">
                  <div v-for="(behavior, index) in abnormalBehaviors" :key="index" class="abnormal-item">
                    <div class="abnormal-icon" :class="behavior.type">
                      {{ behavior.icon }}
                    </div>
                    <div class="abnormal-info">
                      <div class="abnormal-title">{{ behavior.title }}</div>
                      <div class="abnormal-desc">{{ behavior.description }}</div>
                    </div>
                    <div class="abnormal-actions">
                      <el-button size="small" @click="handleProcessAbnormal(behavior)">
                        处理
                      </el-button>
                      <el-button size="small" @click="handleViewDetails(behavior)">
                        查看详情
                      </el-button>
                    </div>
                  </div>
                </div>
              </el-card>

              <el-card class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span>📚 内容类型分布</span>
                  </div>
                </template>
                <div id="contentTypeDistribution" ref="contentTypeRef" class="chart-container"></div>
              </el-card>
            </div>
          </div>
        </el-tab-pane>

        <!-- 资源使用分析 -->
        <el-tab-pane label="💾 资源使用分析">
          <div class="resource-analysis">
            <el-card class="storage-overview">
              <h3>存储使用概览</h3>
              <div class="storage-stats">
                <div class="storage-item">
                  <div class="storage-label">总容量</div>
                  <div class="storage-value">500TB</div>
                </div>
                <div class="storage-item">
                  <div class="storage-label">已用容量</div>
                  <div class="storage-value">425TB</div>
                </div>
                <div class="storage-item">
                  <div class="storage-label">使用率</div>
                  <div class="storage-value warning">85%</div>
                </div>
                <div class="storage-item">
                  <div class="storage-label">剩余容量</div>
                  <div class="storage-value">75TB</div>
                </div>
              </div>
              <el-progress :percentage="85" :format="() => '85%'" status="warning" />
            </el-card>

            <div class="storage-details">
              <el-card class="detail-card">
                <template #header>
                  <div class="chart-header">
                    <span>存储使用趋势</span>
                  </div>
                </template>
                <div id="storageTrend" ref="storageTrendRef" class="chart-container"></div>
              </el-card>

              <el-card class="detail-card">
                <template #header>
                  <div class="chart-header">
                    <span>院系存储分布</span>
                  </div>
                </template>
                <div id="departmentStorage" ref="departmentStorageRef" class="chart-container"></div>
              </el-card>
            </div>
          </div>
        </el-tab-pane>

        <!-- 导出管理 -->
        <el-tab-pane label="📤 导出管理">
          <div class="export-management">
            <el-table :data="exportRecords" style="width: 100%">
              <el-table-column prop="id" label="导出ID" width="100" />
              <el-table-column prop="type" label="导出类型" width="120" />
              <el-table-column prop="user" label="操作人" width="120" />
              <el-table-column prop="time" label="导出时间" width="180" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.status === '成功' ? 'success' : 'danger'">
                    {{ row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="size" label="文件大小" width="100" />
              <el-table-column label="操作" width="150">
                <template #default="{ row }">
                  <el-button size="small" @click="handleDownloadExport(row)" v-if="row.status === '成功'">
                    下载
                  </el-button>
                  <el-button size="small" type="danger" @click="handleDeleteExport(row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 设置预警阈值对话框 -->
    <el-dialog
      v-model="thresholdDialogVisible"
      title="设置预警阈值"
      width="500px"
    >
      <el-form :model="thresholdForm" label-width="120px">
        <el-form-item label="存储使用率阈值">
          <el-input-number v-model="thresholdForm.storageThreshold" :min="1" :max="100" :step="5" />
          <span class="unit">%</span>
        </el-form-item>
        <el-form-item label="审核积压量阈值">
          <el-input-number v-model="thresholdForm.auditThreshold" :min="1" :max="1000" :step="50" />
          <span class="unit">份</span>
        </el-form-item>
        <el-form-item label="高频下载阈值">
          <el-input-number v-model="thresholdForm.downloadThreshold" :min="1" :max="100" :step="5" />
          <span class="unit">次/24h</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="thresholdDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitThreshold">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { Download, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'

const activeTab = ref('0')
const thresholdDialogVisible = ref(false)
const heatmapType = ref('department')

// 预警阈值表单
const thresholdForm = ref({
  storageThreshold: 80,
  auditThreshold: 200,
  downloadThreshold: 30
})

// 异常行为数据
const abnormalBehaviors = ref([
  {
    icon: '⬇️',
    type: 'download',
    title: '高频下载',
    description: '学生张三（24h下载50次）'
  },
  {
    icon: '🔓',
    type: 'login',
    title: '异常登录',
    description: '账号李老师（异地IP登录）'
  },
  {
    icon: '⚠️',
    type: 'operation',
    title: '敏感操作',
    description: '删除讲义（超阈值）'
  }
])

// 导出记录数据
const exportRecords = ref([
  {
    id: 'EXP-20240127-001',
    type: 'PDF报告',
    user: '管理员',
    time: '2024-01-27 10:23',
    status: '成功',
    size: '2.3MB'
  },
  {
    id: 'EXP-20240126-002',
    type: 'CSV数据',
    user: '管理员',
    time: '2024-01-26 15:45',
    status: '成功',
    size: '1.8MB'
  },
  {
    id: 'EXP-20240125-003',
    type: 'PDF报告',
    user: '管理员',
    time: '2024-01-25 09:12',
    status: '失败',
    size: '-'
  }
])

// 图表引用
const userHeatmapRef = ref(null)
const resourceTrendRef = ref(null)
const contentTypeRef = ref(null)
const storageTrendRef = ref(null)
const departmentStorageRef = ref(null)

// 图表实例
let userHeatmapChart = null
let resourceTrendChart = null
let contentTypeChart = null
let storageTrendChart = null
let departmentStorageChart = null

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    initUserHeatmap()
    initResourceTrend()
    initContentTypeDistribution()
    initStorageTrend()
    initDepartmentStorage()
  })
}

// 初始化用户分布热力图
const initUserHeatmap = () => {
  if (userHeatmapRef.value) {
    userHeatmapChart = echarts.init(userHeatmapRef.value)
    const option = {
      tooltip: {
        position: 'top'
      },
      grid: {
        height: '60%',
        top: '10%'
      },
      xAxis: {
        type: 'category',
        data: ['计算机学院', '数学学院', '文学院', '理学院', '工学院', '商学院', '医学院'],
        splitArea: {
          show: true
        }
      },
      yAxis: {
        type: 'category',
        data: ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06'],
        splitArea: {
          show: true
        }
      },
      visualMap: {
        min: 0,
        max: 1000,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: '5%'
      },
      series: [
        {
          name: '活跃用户',
          type: 'heatmap',
          data: [
            [0, 0, 800], [0, 1, 900], [0, 2, 1000], [0, 3, 950], [0, 4, 1100], [0, 5, 1200],
            [1, 0, 600], [1, 1, 650], [1, 2, 700], [1, 3, 750], [1, 4, 800], [1, 5, 850],
            [2, 0, 400], [2, 1, 450], [2, 2, 500], [2, 3, 550], [2, 4, 600], [2, 5, 650],
            [3, 0, 500], [3, 1, 550], [3, 2, 600], [3, 3, 650], [3, 4, 700], [3, 5, 750],
            [4, 0, 700], [4, 1, 750], [4, 2, 800], [4, 3, 850], [4, 4, 900], [4, 5, 950],
            [5, 0, 300], [5, 1, 350], [5, 2, 400], [5, 3, 450], [5, 4, 500], [5, 5, 550],
            [6, 0, 200], [6, 1, 250], [6, 2, 300], [6, 3, 350], [6, 4, 400], [6, 5, 450]
          ],
          label: {
            show: true
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    }
    userHeatmapChart.setOption(option)
  }
}

// 初始化资源使用趋势
const initResourceTrend = () => {
  if (resourceTrendRef.value) {
    resourceTrendChart = echarts.init(resourceTrendRef.value)
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999'
          }
        }
      },
      legend: {
        data: ['存储使用量', '审核积压量']
      },
      xAxis: [
        {
          type: 'category',
          data: ['1月', '2月', '3月', '4月', '5月', '6月'],
          axisPointer: {
            type: 'shadow'
          }
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: '存储使用量(TB)',
          min: 0,
          max: 500,
          interval: 100,
          axisLabel: {
            formatter: '{value} TB'
          }
        },
        {
          type: 'value',
          name: '审核积压量(份)',
          min: 0,
          max: 500,
          interval: 100,
          axisLabel: {
            formatter: '{value} 份'
          }
        }
      ],
      series: [
        {
          name: '存储使用量',
          type: 'line',
          data: [350, 370, 390, 400, 410, 425],
          smooth: true
        },
        {
          name: '审核积压量',
          type: 'line',
          yAxisIndex: 1,
          data: [50, 80, 120, 90, 70, 60],
          smooth: true
        }
      ]
    }
    resourceTrendChart.setOption(option)
  }
}

// 初始化内容类型分布
const initContentTypeDistribution = () => {
  if (contentTypeRef.value) {
    contentTypeChart = echarts.init(contentTypeRef.value)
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
          name: '内容类型',
          type: 'pie',
          radius: '70%',
          data: [
            { value: 45, name: 'PDF' },
            { value: 25, name: 'Word' },
            { value: 15, name: 'PPT' },
            { value: 10, name: 'Excel' },
            { value: 5, name: '其他' }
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
    contentTypeChart.setOption(option)
  }
}

// 初始化存储趋势
const initStorageTrend = () => {
  if (storageTrendRef.value) {
    storageTrendChart = echarts.init(storageTrendRef.value)
    const option = {
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月']
      },
      yAxis: {
        type: 'value',
        name: '存储使用量(TB)'
      },
      series: [
        {
          data: [350, 370, 390, 400, 410, 425],
          type: 'line',
          smooth: true
        }
      ]
    }
    storageTrendChart.setOption(option)
  }
}

// 初始化院系存储分布
const initDepartmentStorage = () => {
  if (departmentStorageRef.value) {
    departmentStorageChart = echarts.init(departmentStorageRef.value)
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      xAxis: {
        type: 'category',
        data: ['计算机学院', '数学学院', '文学院', '理学院', '工学院', '商学院', '医学院']
      },
      yAxis: {
        type: 'value',
        name: '存储使用量(TB)'
      },
      series: [
        {
          data: [120, 80, 40, 60, 90, 30, 25],
          type: 'bar'
        }
      ]
    }
    departmentStorageChart.setOption(option)
  }
}

// 处理导出报告
const handleExportReport = () => {
  ElMessage.info('报告导出功能开发中')
}

// 处理刷新数据
const handleRefreshData = () => {
  ElMessage.success('数据刷新成功')
  initCharts()
}

// 处理设置预警阈值
const handleSetThreshold = () => {
  thresholdDialogVisible.value = true
}

// 处理提交预警阈值
const handleSubmitThreshold = () => {
  ElMessage.success('预警阈值设置成功')
  thresholdDialogVisible.value = false
}

// 处理查看全部异常行为
const handleViewAllAbnormal = () => {
  ElMessage.info('查看全部异常行为功能开发中')
}

// 处理处理异常行为
const handleProcessAbnormal = (behavior) => {
  ElMessage.success('异常行为处理成功')
}

// 处理查看异常行为详情
const handleViewDetails = (behavior) => {
  ElMessage.info('查看异常行为详情功能开发中')
}

// 处理下载导出文件
const handleDownloadExport = (record) => {
  ElMessage.success('文件下载中')
}

// 处理删除导出记录
const handleDeleteExport = (record) => {
  ElMessageBox.confirm(
    `确定要删除导出记录 ${record.id} 吗？`,
    '删除导出记录',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = exportRecords.value.findIndex(item => item.id === record.id)
    if (index > -1) {
      exportRecords.value.splice(index, 1)
      ElMessage.success('导出记录删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 窗口大小改变时重绘图表
const handleResize = () => {
  userHeatmapChart && userHeatmapChart.resize()
  resourceTrendChart && resourceTrendChart.resize()
  contentTypeChart && contentTypeChart.resize()
  storageTrendChart && storageTrendChart.resize()
  departmentStorageChart && departmentStorageChart.resize()
}

onMounted(() => {
  initCharts()
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped>
.admin-data-center {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.dashboard-content {
  padding: 20px 0;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.metric-card {
  text-align: center;
}

.metric-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
}

.metric-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.metric-change {
  font-size: 14px;
  margin-bottom: 5px;
}

.metric-change.positive {
  color: #67C23A;
}

.metric-change.negative {
  color: #F56C6C;
}

.metric-change.neutral {
  color: #E6A23C;
}

.metric-desc {
  font-size: 12px;
  color: #999;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
}

.chart-card {
  min-height: 400px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  width: 100%;
  height: 350px;
}

.abnormal-behaviors {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.abnormal-item {
  display: flex;
  align-items: center;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 8px;
}

.abnormal-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  font-size: 20px;
}

.abnormal-icon.download {
  background: #e6f7ff;
  color: #1890ff;
}

.abnormal-icon.login {
  background: #fff2e8;
  color: #fa8c16;
}

.abnormal-icon.operation {
  background: #fff1f0;
  color: #f5222d;
}

.abnormal-info {
  flex: 1;
}

.abnormal-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.abnormal-desc {
  font-size: 12px;
  color: #666;
}

.abnormal-actions {
  display: flex;
  gap: 10px;
}

.resource-analysis {
  padding: 20px 0;
}

.storage-overview {
  margin-bottom: 30px;
}

.storage-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.storage-item {
  text-align: center;
}

.storage-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.storage-value {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.storage-value.warning {
  color: #F56C6C;
}

.storage-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
}

.detail-card {
  min-height: 400px;
}

.export-management {
  padding: 20px 0;
}

.unit {
  margin-left: 10px;
  color: #666;
}

@media (max-width: 768px) {
  .admin-data-center {
    padding: 10px;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .charts-grid {
    grid-template-columns: 1fr;
  }
  
  .chart-container {
    height: 300px;
  }
  
  .storage-stats {
    grid-template-columns: 1fr;
  }
  
  .storage-details {
    grid-template-columns: 1fr;
  }
  
  .abnormal-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .abnormal-icon {
    margin-right: 0;
  }
  
  .abnormal-actions {
    align-self: flex-end;
  }
}
</style>
