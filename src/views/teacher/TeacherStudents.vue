<template>
  <div class="teacher-students">
    <el-card class="students-card">
      <template #header>
        <div class="card-header">
          <span>学生管理</span>
          <el-input
            v-model="searchQuery"
            placeholder="搜索学生姓名或学号"
            style="width: 300px"
            prefix-icon="Search"
          />
        </div>
      </template>
      <div class="students-content">
        <el-table :data="students" style="width: 100%">
          <el-table-column prop="id" label="学生ID" width="80" />
          <el-table-column prop="studentId" label="学号" width="120" />
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="phone" label="手机号" width="150" />
          <el-table-column prop="email" label="邮箱" />
          <el-table-column prop="course" label="课程" width="150" />
          <el-table-column prop="progress" label="学习进度">
            <template #default="scope">
              <el-progress :percentage="scope.row.progress" :stroke-width="8" :show-text="false" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button size="small" type="primary">查看详情</el-button>
              <el-button size="small">发送消息</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-section">
          <el-pagination
            layout="total, sizes, prev, pager, next, jumper"
            :total="totalStudents"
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

// 模拟学生数据
const students = ref([
  {
    id: 1,
    studentId: '2022001',
    name: '张三',
    phone: '13800138001',
    email: 'zhangsan@example.com',
    course: '高等数学',
    progress: 75
  },
  {
    id: 2,
    studentId: '2022002',
    name: '李四',
    phone: '13800138002',
    email: 'lisi@example.com',
    course: '大学物理',
    progress: 45
  },
  {
    id: 3,
    studentId: '2022003',
    name: '王五',
    phone: '13800138003',
    email: 'wangwu@example.com',
    course: '计算机基础',
    progress: 90
  },
  {
    id: 4,
    studentId: '2022004',
    name: '赵六',
    phone: '13800138004',
    email: 'zhaoliu@example.com',
    course: '英语四级',
    progress: 30
  }
])

// 搜索查询
const searchQuery = ref('')

// 分页数据
const totalStudents = ref(100)
const pageSize = ref(10)
const currentPage = ref(1)

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}
</script>

<style scoped>
.teacher-students {
  padding: 20px 0;
}

.students-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.students-content {
  padding: 20px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .students-content {
    padding: 10px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .card-header .el-input {
    width: 100% !important;
  }
  
  .pagination-section {
    justify-content: center;
  }
}
</style>