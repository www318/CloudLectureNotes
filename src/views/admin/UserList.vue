<template>
  <div class="user-list">
    <el-card class="user-card">
      <template #header>
        <div class="card-header">
          <span>用户管理</span>
          <el-input
            v-model="searchQuery"
            placeholder="搜索用户名或手机号"
            style="width: 300px"
            prefix-icon="Search"
          />
        </div>
      </template>
      <div class="user-content">
        <el-table :data="users" style="width: 100%">
          <el-table-column prop="id" label="用户ID" width="80" />
          <el-table-column prop="username" label="用户名" width="150" />
          <el-table-column prop="name" label="姓名" width="120" />
          <el-table-column prop="phone" label="手机号" width="150" />
          <el-table-column prop="email" label="邮箱" />
          <el-table-column prop="role" label="角色" width="100">
            <template #default="scope">
              <el-tag :type="getRoleTagType(scope.row.role)">
                {{ getRoleText(scope.row.role) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="registerTime" label="注册时间" width="150" />
          <el-table-column prop="lastLoginTime" label="最后登录" width="150" />
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button size="small" type="primary">编辑</el-button>
              <el-button size="small" type="danger">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-section">
          <el-pagination
            layout="total, sizes, prev, pager, next, jumper"
            :total="totalUsers"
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

// 模拟用户数据
const users = ref([
  {
    id: 1,
    username: 'admin',
    name: '管理员',
    phone: '13800138000',
    email: 'admin@example.com',
    role: 'admin',
    registerTime: '2026-01-01',
    lastLoginTime: '2026-01-27'
  },
  {
    id: 2,
    username: 'teacher1',
    name: '张老师',
    phone: '13800138001',
    email: 'teacher1@example.com',
    role: 'teacher',
    registerTime: '2026-01-02',
    lastLoginTime: '2026-01-26'
  },
  {
    id: 3,
    username: 'student1',
    name: '张三',
    phone: '13800138002',
    email: 'student1@example.com',
    role: 'student',
    registerTime: '2026-01-03',
    lastLoginTime: '2026-01-25'
  },
  {
    id: 4,
    username: 'student2',
    name: '李四',
    phone: '13800138003',
    email: 'student2@example.com',
    role: 'student',
    registerTime: '2026-01-04',
    lastLoginTime: '2026-01-24'
  }
])

// 搜索查询
const searchQuery = ref('')

// 分页数据
const totalUsers = ref(1200)
const pageSize = ref(10)
const currentPage = ref(1)

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 获取角色标签类型
const getRoleTagType = (role) => {
  const roleMap = {
    admin: 'danger',
    teacher: 'warning',
    student: 'success'
  }
  return roleMap[role] || 'info'
}

// 获取角色文本
const getRoleText = (role) => {
  const roleMap = {
    admin: '管理员',
    teacher: '教师',
    student: '学生'
  }
  return roleMap[role] || '其他'
}
</script>

<style scoped>
.user-list {
  padding: 20px 0;
}

.user-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-content {
  padding: 20px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .user-content {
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