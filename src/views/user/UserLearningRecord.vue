<template>
  <div class="user-learning-record">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">学习记录</h2>
      <p class="page-subtitle">查看您的学习历史和进度</p>
    </div>
    
    <!-- 筛选和搜索 -->
    <div class="filter-section">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="8">
          <el-select v-model="selectedStatus" placeholder="学习状态" class="filter-select">
            <el-option label="全部状态" value="all" />
            <el-option label="进行中" value="in-progress" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-col>
        <el-col :xs="24" :sm="12" :md="8">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="filter-date"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </el-col>
        <el-col :xs="24" :sm="24" :md="8">
          <el-input
            v-model="searchQuery"
            placeholder="搜索课程"
            class="search-input"
            prefix-icon="Search"
          />
        </el-col>
      </el-row>
    </div>
    
    <!-- 学习记录表格 -->
    <div class="record-section">
      <el-card class="record-card" shadow="hover">
        <div class="record-content">
          <el-table
            :data="filteredRecords"
            style="width: 100%"
            class="learning-table"
            :row-class-name="tableRowClassName"
          >
            <el-table-column prop="course" label="课程名称" min-width="200">
              <template #default="scope">
                <div class="course-cell">
                  <div class="course-name">{{ scope.row.course }}</div>
                  <div class="course-details">{{ scope.row.teacher }}</div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="date" label="学习日期" width="150" />
            <el-table-column prop="duration" label="学习时长" width="150" />
            <el-table-column prop="progress" label="学习进度" min-width="200">
              <template #default="scope">
                <div class="progress-cell">
                  <el-progress
                    :percentage="scope.row.progress"
                    :stroke-width="10"
                    :color="getProgressColor(scope.row.progress)"
                    :show-text="false"
                  />
                  <span class="progress-text">{{ scope.row.progress }}%</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="120">
              <template #default="scope">
                <el-tag
                  :type="scope.row.status === 'completed' ? 'success' : 'info'"
                  :class="`status-tag status-${scope.row.status}`"
                >
                  {{ scope.row.status === 'completed' ? '已完成' : '进行中' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180" fixed="right">
              <template #default="scope">
                <div class="action-buttons">
                  <el-button
                    size="small"
                    type="primary"
                    class="action-btn primary-btn"
                    @click="continueLearning(scope.row.id)"
                  >
                    <el-icon class="btn-icon"><VideoPlay /></el-icon>
                    继续学习
                  </el-button>
                  <el-button
                    size="small"
                    class="action-btn secondary-btn"
                    @click="viewCourseDetails(scope.row.id)"
                  >
                    <el-icon class="btn-icon"><Document /></el-icon>
                    课程详情
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 分页控件 -->
          <div class="pagination-section">
            <el-pagination
              layout="total, sizes, prev, pager, next, jumper"
              :total="totalRecords"
              :page-size="pageSize"
              :current-page="currentPage"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
              class="custom-pagination"
            />
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 无记录提示 -->
    <div v-if="filteredRecords.length === 0" class="empty-state">
      <div class="empty-icon">
        <el-icon class="big-icon"><Timer /></el-icon>
      </div>
      <h3 class="empty-title">暂无学习记录</h3>
      <p class="empty-subtitle">您还没有学习记录，开始学习吧！</p>
      <el-button type="primary" @click="goToCourses">
        <el-icon><Search /></el-icon>
        浏览课程
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Search, Timer, VideoPlay, Document } from '@element-plus/icons-vue'

// 筛选和搜索
const selectedStatus = ref('all')
const dateRange = ref([])
const searchQuery = ref('')

// 分页数据
const totalRecords = ref(20)
const pageSize = ref(10)
const currentPage = ref(1)

// 模拟学习记录数据
const learningRecords = ref([
  {
    id: 1,
    course: '高等数学',
    teacher: '张老师',
    date: '2026-01-27',
    duration: '2小时30分钟',
    progress: 75,
    status: 'in_progress'
  },
  {
    id: 2,
    course: '大学物理',
    teacher: '李老师',
    date: '2026-01-26',
    duration: '1小时45分钟',
    progress: 45,
    status: 'in_progress'
  },
  {
    id: 3,
    course: '计算机基础',
    teacher: '王老师',
    date: '2026-01-25',
    duration: '3小时',
    progress: 90,
    status: 'completed'
  },
  {
    id: 4,
    course: '英语四级',
    teacher: '刘老师',
    date: '2026-01-24',
    duration: '1小时30分钟',
    progress: 30,
    status: 'in_progress'
  },
  {
    id: 5,
    course: '线性代数',
    teacher: '赵老师',
    date: '2026-01-23',
    duration: '2小时15分钟',
    progress: 60,
    status: 'in_progress'
  }
])

// 过滤记录
const filteredRecords = computed(() => {
  return learningRecords.value.filter(record => {
    // 状态过滤
    const statusMatch = selectedStatus.value === 'all' || record.status === selectedStatus.value
    
    // 搜索过滤
    const searchMatch = record.course.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                       record.teacher.toLowerCase().includes(searchQuery.value.toLowerCase())
    
    // 日期过滤
    let dateMatch = true
    if (dateRange.value && dateRange.value.length === 2) {
      const recordDate = new Date(record.date)
      const startDate = new Date(dateRange.value[0])
      const endDate = new Date(dateRange.value[1])
      dateMatch = recordDate >= startDate && recordDate <= endDate
    }
    
    return statusMatch && searchMatch && dateMatch
  })
})

// 获取进度条颜色
const getProgressColor = (progress) => {
  if (progress >= 100) return '#67c23a'
  if (progress >= 60) return '#409eff'
  if (progress >= 30) return '#e6a23c'
  return '#f56c6c'
}

// 表格行样式
const tableRowClassName = ({ row }) => {
  return row.status === 'completed' ? 'row-completed' : 'row-in-progress'
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 继续学习
const continueLearning = (recordId) => {
  // 这里可以跳转到具体的课程学习页面
  console.log('继续学习记录:', recordId)
}

// 查看课程详情
const viewCourseDetails = (recordId) => {
  // 这里可以跳转到课程详情页面
  console.log('查看课程详情:', recordId)
}

// 浏览课程
const goToCourses = () => {
  // 这里可以跳转到课程列表页面
  console.log('浏览课程')
}
</script>

<style scoped>
.user-learning-record {
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

/* 页面标题 */
.page-header {
  text-align: center;
  padding: 20px 0;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 16px;
  color: #909399;
  margin: 0;
}

/* 筛选区域 */
.filter-section {
  background-color: #ffffff;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.filter-select,
.filter-date,
.search-input {
  width: 100%;
  border-radius: 12px;
}

/* 记录区域 */
.record-section {
  margin: 0;
}

.record-card {
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.record-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.record-content {
  padding: 32px;
}

/* 表格样式 */
.learning-table {
  border-radius: 12px;
  overflow: hidden;
}

.learning-table .el-table__header-wrapper th {
  background-color: #f5f7fa;
  font-weight: 600;
  color: #303133;
  border-bottom: 1px solid #ebeef5;
}

.learning-table .el-table__row {
  transition: all 0.3s ease;
}

.learning-table .el-table__row:hover {
  background-color: #f5f7fa;
}

.row-completed {
  background-color: #f6ffed !important;
}

.row-in-progress {
  background-color: #ecf5ff !important;
}

/* 课程单元格 */
.course-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.course-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.course-details {
  font-size: 12px;
  color: #909399;
}

/* 进度单元格 */
.progress-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-text {
  font-size: 12px;
  font-weight: 600;
  color: #303133;
  min-width: 40px;
}

/* 状态标签 */
.status-tag {
  border-radius: 12px;
  padding: 2px 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-completed {
  background-color: #f6ffed;
  border-color: #b7eb8f;
}

.status-in-progress {
  background-color: #ecf5ff;
  border-color: #91d5ff;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 8px;
}

.action-btn {
  border-radius: 8px;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 4px;
}

.primary-btn {
  background-color: #722ED1;
  border-color: #722ED1;
}

.primary-btn:hover {
  background-color: #5a1dab;
  border-color: #5a1dab;
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(114, 46, 209, 0.3);
}

.secondary-btn {
  background-color: #f5f7fa;
  border-color: #ebeef5;
  color: #606266;
}

.secondary-btn:hover {
  background-color: #ecf5ff;
  border-color: #d9ecff;
  color: #409eff;
  transform: translateY(-1px);
}

.btn-icon {
  font-size: 12px;
}

/* 分页区域 */
.pagination-section {
  margin-top: 32px;
  display: flex;
  justify-content: flex-end;
}

.custom-pagination {
  border-radius: 12px;
  overflow: hidden;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 64px 24px;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.empty-icon {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f0f5ff 0%, #e6f7ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
}

.big-icon {
  font-size: 48px;
  color: #722ED1;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.empty-subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0 0 24px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-learning-record {
    gap: 24px;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .filter-section {
    padding: 16px;
  }
  
  .record-content {
    padding: 16px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-btn {
    justify-content: center;
  }
  
  .pagination-section {
    justify-content: center;
    margin-top: 24px;
  }
  
  .empty-state {
    padding: 48px 16px;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 20px;
  }
  
  .page-subtitle {
    font-size: 14px;
  }
  
  .filter-section {
    padding: 12px;
  }
  
  .record-content {
    padding: 12px;
  }
  
  .progress-cell {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>