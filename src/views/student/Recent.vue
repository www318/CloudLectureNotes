<template>
  <div class="recent-page">
    <!-- 顶部筛选栏 -->
    <div class="recent-header">
      <h2 class="page-title">浏览历史（共{{ filteredHistory.length }}条）</h2>
      <div class="header-actions">
        <el-dropdown @command="handleTimeFilter">
          <el-button>
            <el-icon><Calendar /></el-icon> 按时间筛选
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="all">全部</el-dropdown-item>
              <el-dropdown-item command="7days">近7天</el-dropdown-item>
              <el-dropdown-item command="30days">近30天</el-dropdown-item>
              <el-dropdown-item command="90days">近90天</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button type="danger" @click="confirmClearHistory">
          <el-icon><Delete /></el-icon> 清空历史
        </el-button>
      </div>
    </div>
    
    <!-- 历史记录列表 -->
    <div class="recent-list">
      <el-table
        :data="paginatedHistory"
        style="width: 100%"
        border
        @row-click="handleHistoryClick"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="讲义名称" min-width="200">
          <template #default="scope">
            <div class="lecture-title">
              {{ scope.row.title }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="teacher" label="教师" width="120" />
        <el-table-column prop="viewTime" label="浏览时间" width="180" />
        <el-table-column prop="duration" label="停留时长" width="120" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <div class="history-actions">
              <el-button size="small" @click.stop="handlePreview(scope.row.id)">
                <el-icon><View /></el-icon> 再次预览
              </el-button>
              <el-button size="small" type="danger" @click.stop="deleteHistory(scope.row.id)">
                <el-icon><Delete /></el-icon> 删除记录
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <!-- 分页组件 -->
    <div class="pagination" v-if="filteredHistory.length > 0">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 30, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="filteredHistory.length"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    
    <!-- 空状态 -->
    <div class="empty-state" v-if="filteredHistory.length === 0">
      <el-empty
        description="暂无浏览历史记录"
        :image-size="120"
      >
        <el-button type="primary" @click="goToLectures">去浏览讲义</el-button>
      </el-empty>
    </div>
    
    <!-- 清空历史确认对话框 -->
    <el-dialog
      v-model="clearDialogVisible"
      title="确认清空"
      width="400px"
      :close-on-click-modal="false"
    >
      <p>确定要清空所有浏览历史记录吗？此操作不可恢复。</p>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="clearDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="clearHistory">确定清空</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useLectureStore } from '../../store/modules/lecture'
import { Calendar, Delete, View } from '@element-plus/icons-vue'

const router = useRouter()
const lectureStore = useLectureStore()

// 状态管理
const currentPage = ref(1)
const pageSize = ref(10)
const timeFilter = ref('all')
const clearDialogVisible = ref(false)

// 模拟历史记录数据
const historyData = ref([
  {
    id: 1,
    title: 'SpringBoot实战教程',
    teacher: '张三',
    viewTime: '2026-01-27 15:30',
    duration: '01:20',
    lectureId: 1
  },
  {
    id: 2,
    title: '计算机网络原理',
    teacher: '王五',
    viewTime: '2026-01-27 09:15',
    duration: '00:45',
    lectureId: 3
  },
  {
    id: 3,
    title: 'Vue3前端开发指南',
    teacher: '李四',
    viewTime: '2026-01-26 16:45',
    duration: '01:10',
    lectureId: 2
  },
  {
    id: 4,
    title: '数据结构与算法分析',
    teacher: '钱七',
    viewTime: '2026-01-26 14:20',
    duration: '00:55',
    lectureId: 5
  },
  {
    id: 5,
    title: '高等数学上册习题解答',
    teacher: '赵六',
    viewTime: '2026-01-25 11:30',
    duration: '01:30',
    lectureId: 4
  },
  {
    id: 6,
    title: 'Java并发编程实战',
    teacher: '孙八',
    viewTime: '2026-01-25 09:45',
    duration: '00:40',
    lectureId: 6
  },
  {
    id: 7,
    title: '操作系统原理课件',
    teacher: '周九',
    viewTime: '2026-01-24 15:20',
    duration: '01:15',
    lectureId: 7
  },
  {
    id: 8,
    title: '数据库系统概论',
    teacher: '吴十',
    viewTime: '2026-01-24 10:15',
    duration: '00:50',
    lectureId: 8
  },
  {
    id: 9,
    title: '计算机网络原理',
    teacher: '王五',
    viewTime: '2026-01-23 16:30',
    duration: '01:00',
    lectureId: 3
  },
  {
    id: 10,
    title: 'SpringBoot实战教程',
    teacher: '张三',
    viewTime: '2026-01-23 14:15',
    duration: '00:35',
    lectureId: 1
  },
  {
    id: 11,
    title: 'Vue3前端开发指南',
    teacher: '李四',
    viewTime: '2026-01-22 15:45',
    duration: '01:25',
    lectureId: 2
  },
  {
    id: 12,
    title: '数据结构与算法分析',
    teacher: '钱七',
    viewTime: '2026-01-22 10:30',
    duration: '01:05',
    lectureId: 5
  }
])

// 计算属性：根据时间筛选过滤历史记录
const filteredHistory = computed(() => {
  const now = new Date()
  return historyData.value.filter(item => {
    const viewDate = new Date(item.viewTime)
    const diffTime = now - viewDate
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    
    switch (timeFilter.value) {
      case '7days':
        return diffDays <= 7
      case '30days':
        return diffDays <= 30
      case '90days':
        return diffDays <= 90
      default:
        return true
    }
  })
})

// 计算属性：分页后的历史记录
const paginatedHistory = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredHistory.value.slice(start, end)
})

// 方法
const handleTimeFilter = (command) => {
  timeFilter.value = command
  currentPage.value = 1
  console.log('Time filter:', command)
}

const confirmClearHistory = () => {
  clearDialogVisible.value = true
}

const clearHistory = () => {
  historyData.value = []
  clearDialogVisible.value = false
  currentPage.value = 1
  console.log('Cleared all history')
}

const handleHistoryClick = (row) => {
  router.push(`/student/preview/${row.lectureId}`)
}

const handlePreview = (id) => {
  const historyItem = historyData.value.find(item => item.id === id)
  if (historyItem) {
    router.push(`/student/preview/${historyItem.lectureId}`)
  }
}

const deleteHistory = (id) => {
  const index = historyData.value.findIndex(item => item.id === id)
  if (index > -1) {
    historyData.value.splice(index, 1)
    console.log('Deleted history:', id)
  }
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (page) => {
  currentPage.value = page
}

const goToLectures = () => {
  router.push('/student/lectures')
}

// 生命周期
onMounted(() => {
  // 初始化数据
  console.log('Recent page mounted')
})
</script>

<style scoped>
.recent-page {
  padding: 20px 0;
}

/* 顶部筛选栏 */
.recent-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

/* 历史记录列表 */
.recent-list {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  margin-bottom: 30px;
  min-height: 400px;
}

.lecture-title {
  font-weight: 500;
  color: #303133;
  line-height: 1.4;
}

.history-actions {
  display: flex;
  gap: 8px;
}

/* 分页组件 */
.pagination {
  display: flex;
  justify-content: center;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

/* 空状态 */
.empty-state {
  padding: 60px 0;
  text-align: center;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .recent-header {
    flex-direction: column;
    align-items: stretch;
    gap: 15px;
  }
  
  .header-actions {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .history-actions {
    flex-direction: column;
  }
  
  .history-actions .el-button {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .recent-list {
    padding: 10px;
  }
  
  .el-table {
    font-size: 12px;
  }
  
  .el-table .el-button {
    padding: 4px 8px;
    font-size: 12px;
  }
}
</style>