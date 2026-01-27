<template>
  <div class="teacher-courses">
    <el-card class="courses-card">
      <template #header>
        <div class="card-header">
          <span>课程管理</span>
          <el-button type="primary" @click="createCourse">创建课程</el-button>
        </div>
      </template>
      <div class="courses-content">
        <el-table :data="courses" style="width: 100%">
          <el-table-column prop="id" label="课程ID" width="80" />
          <el-table-column prop="title" label="课程名称" width="200" />
          <el-table-column prop="description" label="课程描述" />
          <el-table-column prop="students" label="学生人数" width="100" />
          <el-table-column prop="duration" label="课程时长" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === 'active' ? 'success' : 'info'">
                {{ scope.row.status === 'active' ? '进行中' : '已结束' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="scope">
              <el-button size="small" type="primary">编辑</el-button>
              <el-button size="small">学生管理</el-button>
              <el-button size="small">作业管理</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-section">
          <el-pagination
            layout="total, sizes, prev, pager, next, jumper"
            :total="totalCourses"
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

// 模拟课程数据
const courses = ref([
  {
    id: 1,
    title: '高等数学',
    description: '高等数学是大学数学的基础课程，主要包括微积分、线性代数等内容。',
    students: 120,
    duration: '48小时',
    status: 'active'
  },
  {
    id: 2,
    title: '大学物理',
    description: '大学物理是大学理工科的基础课程，主要包括力学、热学、电磁学等内容。',
    students: 98,
    duration: '40小时',
    status: 'active'
  },
  {
    id: 3,
    title: '计算机基础',
    description: '计算机基础是大学计算机相关专业的基础课程，主要包括计算机组成原理、操作系统等内容。',
    students: 150,
    duration: '36小时',
    status: 'active'
  },
  {
    id: 4,
    title: '英语四级',
    description: '英语四级是大学英语的重要考试，主要包括听力、阅读、写作等内容。',
    students: 200,
    duration: '42小时',
    status: 'active'
  }
])

// 分页数据
const totalCourses = ref(20)
const pageSize = ref(10)
const currentPage = ref(1)

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 创建课程
const createCourse = () => {
  // 模拟创建课程
  alert('创建课程功能开发中...')
}
</script>

<style scoped>
.teacher-courses {
  padding: 20px 0;
}

.courses-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.courses-content {
  padding: 20px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .courses-content {
    padding: 10px;
  }
  
  .pagination-section {
    justify-content: center;
  }
}
</style>