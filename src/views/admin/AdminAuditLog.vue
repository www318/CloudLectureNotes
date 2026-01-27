<template>
  <div class="admin-audit-log">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>📜 操作日志审计</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleExportLog">
              <el-icon><Download /></el-icon>
              导出日志
            </el-button>
            <el-button @click="handleAdvancedSearch">
              <el-icon><Search /></el-icon>
              高级筛选
            </el-button>
          </div>
        </div>
      </template>

      <div class="audit-log-content">
        <!-- 筛选条件 -->
        <div class="filter-section">
          <el-form :inline="true" :model="filterForm" class="filter-form">
            <el-form-item label="时间范围">
              <el-date-picker
                v-model="filterForm.timeRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <el-form-item label="操作人">
              <el-input v-model="filterForm.operator" placeholder="请输入操作人" />
            </el-form-item>
            <el-form-item label="操作类型">
              <el-select v-model="filterForm.operationType" placeholder="请选择操作类型">
                <el-option label="全部" value="" />
                <el-option label="用户管理" value="user" />
                <el-option label="内容管理" value="content" />
                <el-option label="系统设置" value="system" />
                <el-option label="数据操作" value="data" />
              </el-select>
            </el-form-item>
            <el-form-item label="结果状态">
              <el-select v-model="filterForm.result" placeholder="请选择结果状态">
                <el-option label="全部" value="" />
                <el-option label="成功" value="success" />
                <el-option label="失败" value="failed" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">查询</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 日志列表 -->
        <div class="log-list-section">
          <el-table :data="auditLogs" style="width: 100%" v-loading="loading">
            <el-table-column prop="time" label="时间" width="180" />
            <el-table-column prop="operator" label="操作人" width="120" />
            <el-table-column prop="ip" label="IP地址" width="150" />
            <el-table-column prop="operationType" label="操作类型" width="120" />
            <el-table-column prop="target" label="操作对象" />
            <el-table-column prop="result" label="结果" width="100">
              <template #default="{ row }">
                <el-tag :type="row.result === '成功' ? 'success' : 'danger'">
                  {{ row.result }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="详情" width="100">
              <template #default="{ row }">
                <el-button size="small" @click="handleViewDetails(row)">
                  查看
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- 分页 -->
          <div class="pagination-section">
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              :total="totalLogs"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </div>
      </div>
    </el-card>

    <!-- 高级筛选对话框 -->
    <el-dialog
      v-model="advancedSearchVisible"
      title="高级筛选"
      width="600px"
    >
      <el-form :model="advancedFilterForm" label-width="120px">
        <el-form-item label="操作人ID">
          <el-input v-model="advancedFilterForm.operatorId" placeholder="请输入操作人ID" />
        </el-form-item>
        <el-form-item label="操作模块">
          <el-select v-model="advancedFilterForm.module" placeholder="请选择操作模块">
            <el-option label="全部" value="" />
            <el-option label="用户管理" value="userManagement" />
            <el-option label="内容审核" value="contentReview" />
            <el-option label="系统配置" value="systemConfig" />
            <el-option label="数据导出" value="dataExport" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作级别">
          <el-select v-model="advancedFilterForm.level" placeholder="请选择操作级别">
            <el-option label="全部" value="" />
            <el-option label="普通操作" value="normal" />
            <el-option label="敏感操作" value="sensitive" />
            <el-option label="危险操作" value="dangerous" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="advancedFilterForm.keyword" placeholder="请输入关键词" />
        </el-form-item>
        <el-form-item label="客户端类型">
          <el-select v-model="advancedFilterForm.clientType" placeholder="请选择客户端类型">
            <el-option label="全部" value="" />
            <el-option label="Web端" value="web" />
            <el-option label="移动端" value="mobile" />
            <el-option label="系统" value="system" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="advancedSearchVisible = false">取消</el-button>
          <el-button type="primary" @click="handleApplyAdvancedFilter">应用筛选</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 操作详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="操作详情"
      width="800px"
    >
      <div class="operation-detail" v-if="selectedLog">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="操作时间">{{ selectedLog.time }}</el-descriptions-item>
          <el-descriptions-item label="操作人">{{ selectedLog.operator }}</el-descriptions-item>
          <el-descriptions-item label="操作人ID">{{ selectedLog.operatorId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="IP地址">{{ selectedLog.ip }}</el-descriptions-item>
          <el-descriptions-item label="操作类型">{{ selectedLog.operationType }}</el-descriptions-item>
          <el-descriptions-item label="操作模块">{{ selectedLog.module || '-' }}</el-descriptions-item>
          <el-descriptions-item label="操作对象">{{ selectedLog.target }}</el-descriptions-item>
          <el-descriptions-item label="操作结果">{{ selectedLog.result }}</el-descriptions-item>
          <el-descriptions-item label="操作级别">{{ selectedLog.level || '-' }}</el-descriptions-item>
          <el-descriptions-item label="客户端类型">{{ selectedLog.clientType || '-' }}</el-descriptions-item>
          <el-descriptions-item label="操作内容" :span="2">{{ selectedLog.detail || '-' }}</el-descriptions-item>
        </el-descriptions>

        <!-- 操作前后快照 -->
        <div class="snapshot-section" v-if="selectedLog.beforeSnapshot || selectedLog.afterSnapshot">
          <h4>操作快照</h4>
          <div class="snapshot-grid">
            <div class="snapshot-item">
              <div class="snapshot-title">操作前</div>
              <div class="snapshot-content">{{ selectedLog.beforeSnapshot || '无快照' }}</div>
            </div>
            <div class="snapshot-item">
              <div class="snapshot-title">操作后</div>
              <div class="snapshot-content">{{ selectedLog.afterSnapshot || '无快照' }}</div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="handleDownloadDetail">下载详情</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 导出日志对话框 -->
    <el-dialog
      v-model="exportDialogVisible"
      title="导出日志"
      width="500px"
    >
      <el-form :model="exportForm" label-width="120px">
        <el-form-item label="导出格式">
          <el-radio-group v-model="exportForm.format">
            <el-radio label="csv">CSV</el-radio>
            <el-radio label="pdf">PDF</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="导出范围">
          <el-radio-group v-model="exportForm.range">
            <el-radio label="current">当前筛选结果</el-radio>
            <el-radio label="all">全部日志</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="包含数字签名">
          <el-switch v-model="exportForm.includeSignature" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="exportDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleConfirmExport">确认导出</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { Download, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const activeTab = ref('0')
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const totalLogs = ref(1000)

const advancedSearchVisible = ref(false)
const detailDialogVisible = ref(false)
const exportDialogVisible = ref(false)

// 筛选表单
const filterForm = reactive({
  timeRange: [],
  operator: '',
  operationType: '',
  result: ''
})

// 高级筛选表单
const advancedFilterForm = reactive({
  operatorId: '',
  module: '',
  level: '',
  keyword: '',
  clientType: ''
})

// 导出表单
const exportForm = reactive({
  format: 'csv',
  range: 'current',
  includeSignature: true
})

const selectedLog = ref(null)

// 操作日志数据
const auditLogs = ref([
  {
    id: '1',
    time: '2024-01-27 10:23:45',
    operator: '李老师',
    operatorId: 'JS2025',
    ip: '192.168.1.100',
    operationType: '用户管理',
    module: 'userManagement',
    target: '学生2025001',
    result: '成功',
    level: 'normal',
    clientType: 'web',
    detail: '禁用学生账号',
    beforeSnapshot: '账号状态：正常',
    afterSnapshot: '账号状态：禁用'
  },
  {
    id: '2',
    time: '2024-01-27 09:45:32',
    operator: '王管理员',
    operatorId: 'admin001',
    ip: '10.10.1.50',
    operationType: '内容管理',
    module: 'contentReview',
    target: 'SpringBoot教程',
    result: '成功',
    level: 'normal',
    clientType: 'web',
    detail: '删除违规讲义',
    beforeSnapshot: '讲义状态：待审核',
    afterSnapshot: '讲义状态：已删除'
  },
  {
    id: '3',
    time: '2024-01-27 08:12:18',
    operator: '系统',
    operatorId: 'system',
    ip: '-',
    operationType: '数据操作',
    module: 'dataClean',
    target: '回收站文件',
    result: '成功',
    level: 'sensitive',
    clientType: 'system',
    detail: '自动清理回收站',
    beforeSnapshot: '回收站文件数：150',
    afterSnapshot: '回收站文件数：0'
  },
  {
    id: '4',
    time: '2024-01-26 16:30:22',
    operator: '张老师',
    operatorId: 'JS2026',
    ip: '192.168.1.101',
    operationType: '内容管理',
    module: 'contentReview',
    target: 'Java基础教程',
    result: '成功',
    level: 'normal',
    clientType: 'web',
    detail: '上传新讲义',
    beforeSnapshot: '讲义数量：28',
    afterSnapshot: '讲义数量：29'
  },
  {
    id: '5',
    time: '2024-01-26 15:15:47',
    operator: '刘管理员',
    operatorId: 'admin002',
    ip: '10.10.1.51',
    operationType: '系统设置',
    module: 'systemConfig',
    target: '存储策略',
    result: '成功',
    level: 'sensitive',
    clientType: 'web',
    detail: '调整教师存储配额',
    beforeSnapshot: '教师配额：5GB/人',
    afterSnapshot: '教师配额：10GB/人'
  }
])

// 处理查询
const handleSearch = () => {
  loading.value = true
  // 模拟查询延迟
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询成功')
  }, 500)
}

// 处理重置
const handleReset = () => {
  Object.assign(filterForm, {
    timeRange: [],
    operator: '',
    operationType: '',
    result: ''
  })
}

// 处理高级筛选
const handleAdvancedSearch = () => {
  advancedSearchVisible.value = true
}

// 处理应用高级筛选
const handleApplyAdvancedFilter = () => {
  advancedSearchVisible.value = false
  ElMessage.success('高级筛选条件已应用')
  handleSearch()
}

// 处理查看详情
const handleViewDetails = (log) => {
  selectedLog.value = log
  detailDialogVisible.value = true
}

// 处理下载详情
const handleDownloadDetail = () => {
  ElMessage.success('详情下载成功')
}

// 处理导出日志
const handleExportLog = () => {
  exportDialogVisible.value = true
}

// 处理确认导出
const handleConfirmExport = () => {
  exportDialogVisible.value = false
  ElMessage.success(`日志导出成功，格式：${exportForm.format.toUpperCase()}`)
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  handleSearch()
}

// 处理分页当前页变化
const handleCurrentChange = (current) => {
  currentPage.value = current
  handleSearch()
}
</script>

<style scoped>
.admin-audit-log {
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

.audit-log-content {
  padding: 20px 0;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-form {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
}

.log-list-section {
  margin-top: 20px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.snapshot-section {
  margin-top: 30px;
}

.snapshot-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-top: 15px;
}

.snapshot-item {
  background: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
}

.snapshot-title {
  font-weight: bold;
  margin-bottom: 10px;
  color: #333;
}

.snapshot-content {
  font-family: 'Courier New', Courier, monospace;
  font-size: 14px;
  line-height: 1.5;
  color: #666;
  white-space: pre-wrap;
  word-break: break-all;
}

@media (max-width: 768px) {
  .admin-audit-log {
    padding: 10px;
  }
  
  .filter-form {
    padding: 10px;
  }
  
  .el-form {
    /* 设置为非内联模式 */
  }
  
  .snapshot-grid {
    grid-template-columns: 1fr;
  }
}
</style>
