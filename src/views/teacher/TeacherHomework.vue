<template>
  <div class="teacher-homework">
    <el-card class="homework-card">
      <template #header>
        <div class="card-header">
          <span>作业管理</span>
          <el-button type="primary" @click="createHomework">布置作业</el-button>
        </div>
      </template>
      <div class="homework-content">
        <el-table :data="homeworks" style="width: 100%">
          <el-table-column prop="id" label="作业ID" width="80" />
          <el-table-column prop="title" label="作业标题" width="200" />
          <el-table-column prop="course" label="所属课程" width="150" />
          <el-table-column prop="deadline" label="截止日期" width="150" />
          <el-table-column prop="submitted" label="已提交" width="100" />
          <el-table-column prop="graded" label="已批改" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === 'active' ? 'info' : 'success'">
                {{ scope.row.status === 'active' ? '进行中' : '已结束' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button size="small" type="primary">批改</el-button>
              <el-button size="small">查看</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-section">
          <el-pagination
            layout="total, sizes, prev, pager, next, jumper"
            :total="totalHomeworks"
            :page-size="pageSize"
            :current-page="currentPage"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 模拟作业数据
const homeworks = ref([
  {
    id: 1,
    title: '高等数学第一次作业',
    course: '高等数学',
    deadline: '2026-01-30',
    submitted: 95,
    graded: 45,
    status: 'active'
  },
  {
    id: 2,
    title: '大学物理实验报告',
    course: '大学物理',
    deadline: '2026-01-28',
    submitted: 88,
    graded: 88,
    status: 'completed'
  },
  {
    id: 3,
    title: '计算机基础编程题',
    course: '计算机基础',
    deadline: '2026-02-01',
    submitted: 120,
    graded: 0,
    status: 'active'
  },
  {
    id: 4,
    title: '英语四级听力练习',
    course: '英语四级',
    deadline: '2026-01-29',
    submitted: 180,
    graded: 120,
    status: 'active'
  }
])

// 分页数据
const totalHomeworks = ref(50)
const pageSize = ref(10)
const currentPage = ref(1)

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 布置作业
const createHomework = () => {
  // 模拟布置作业
  alert('布置作业功能开发中...')
}
</script>

<style scoped>
.teacher-homework {
  padding: 20px 0;
}

.homework-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.homework-content {
  padding: 20px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .homework-content {
    padding: 10px;
  }
  
  .pagination-section {
    justify-content: center;
  }
}
</style>