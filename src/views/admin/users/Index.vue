<template>
  <div class="user-mgmt">
    <!-- Header -->
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">用户管理</h2>
        <div class="filter-group ml-20">
          <el-select v-model="roleFilter" placeholder="角色" style="width: 120px">
            <el-option label="全部角色" value="all" />
            <el-option label="管理员" value="admin" />
            <el-option label="教师" value="teacher" />
            <el-option label="学生" value="student" />
          </el-select>
          <el-select v-model="statusFilter" placeholder="状态" class="ml-10" style="width: 120px">
            <el-option label="全部状态" value="all" />
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="disabled" />
          </el-select>
        </div>
      </div>
      <div class="header-right">
        <el-button :icon="Upload">批量导入</el-button>
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增账号</el-button>
        <el-input 
          v-model="searchQuery" 
          placeholder="搜索姓名/账号/学号" 
          :prefix-icon="Search" 
          class="ml-10" 
          style="width: 240px"
          clearable
        />
      </div>
    </div>

    <!-- User Table -->
    <el-card shadow="never" class="table-card">
      <el-table 
        :data="users" 
        style="width: 100%" 
        @selection-change="handleSelectionChange"
        header-row-class-name="table-header"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="头像" width="70">
          <template #default="{ row }">
            <el-avatar :size="36" :src="row.avatar" />
          </template>
        </el-table-column>
        <el-table-column prop="name" label="姓名" width="120" sortable />
        <el-table-column prop="account" label="登录账号" width="150" />
        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            <el-tag :type="getRoleTag(row.role)" effect="plain">{{ row.role }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="jobId" label="学号/工号" width="150" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-switch 
              v-model="row.status" 
              active-value="active" 
              inactive-value="disabled"
              @change="(val) => handleStatusChange(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" min-width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="primary">重置密码</el-button>
            <el-popconfirm title="确定删除该账号吗？" @confirm="handleDelete(row)">
              <template #reference>
                <el-button link type="danger">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- Pagination -->
      <div class="pagination-bar">
        <div class="batch-actions" v-if="selectedIds.length > 0">
          <span class="selected-text">已选中 {{ selectedIds.length }} 项</span>
          <el-button size="small">批量启用</el-button>
          <el-button size="small">批量禁用</el-button>
          <el-button size="small" type="danger" plain>批量删除</el-button>
        </div>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="186"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          class="ml-auto"
        />
      </div>
    </el-card>

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑账号' : '新增账号'"
      width="500px"
    >
      <el-form :model="userForm" label-width="80px" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" required>
              <el-input v-model="userForm.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="登录账号" required>
              <el-input v-model="userForm.account" placeholder="请输入登录名" :disabled="isEdit" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属角色" required>
              <el-select v-model="userForm.role" placeholder="请选择角色" style="width: 100%">
                <el-option label="管理员" value="管理员" />
                <el-option label="教师" value="教师" />
                <el-option label="学生" value="学生" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学号/工号" required>
              <el-input v-model="userForm.jobId" placeholder="请输入编号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="电子邮箱">
          <el-input v-model="userForm.email" placeholder="example@edu.cn" />
        </el-form-item>
        <el-form-item label="账号状态">
          <el-radio-group v-model="userForm.status">
            <el-radio label="active">立即启用</el-radio>
            <el-radio label="disabled">暂不启用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Search, Upload } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const roleFilter = ref('all')
const statusFilter = ref('all')
const searchQuery = ref('')
const selectedIds = ref<string[]>([])
const currentPage = ref(1)
const pageSize = ref(10)

const users = ref([
  { id: '1', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zhang', name: '张三', account: 'zhangsan', role: '教师', jobId: 'JS2025001', status: 'active' },
  { id: '2', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Li', name: '李四', account: 'lisi', role: '学生', jobId: 'XS2025102', status: 'active' },
  { id: '3', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Wang', name: '王教授', account: 'wangjs', role: '教师', jobId: 'JS2025005', status: 'disabled' },
  { id: '4', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin', name: '赵主管', account: 'admin_zhao', role: '管理员', jobId: 'AD1002', status: 'active' },
  { id: '5', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Chen', name: '陈同学', account: 'chenyx', role: '学生', jobId: 'XS2025205', status: 'active' }
])

const getRoleTag = (role: string) => {
  if (role === '管理员') return 'primary'
  if (role === '教师') return 'success'
  return 'warning'
}

const handleStatusChange = (row: any, val: any) => {
  ElMessageBox.confirm(
    `确定要${val === 'active' ? '启用' : '禁用'}账号 ${row.name} 吗？`,
    '提示',
    { type: 'warning' }
  ).catch(() => {
    row.status = val === 'active' ? 'disabled' : 'active'
  })
}

const handleSelectionChange = (val: any[]) => {
  selectedIds.value = val.map(v => v.id)
}

const dialogVisible = ref(false)
const isEdit = ref(false)
const userForm = ref({
  name: '',
  account: '',
  role: '',
  jobId: '',
  email: '',
  status: 'active'
})

const handleAdd = () => {
  isEdit.value = false
  userForm.value = { name: '', account: '', role: '', jobId: '', email: '', status: 'active' }
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  isEdit.value = true
  userForm.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = (row: any) => {
  ElMessage.success(`账号 ${row.name} 已删除`)
}

const submitForm = () => {
  ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
  dialogVisible.value = false
}

const handleSizeChange = (val: number) => { pageSize.value = val }
const handleCurrentChange = (val: number) => { currentPage.value = val }
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-left { display: flex; align-items: center; }
.page-title { margin: 0; font-size: 20px; font-weight: 600; }

.header-right { display: flex; align-items: center; }

.table-card {
  border-radius: 12px;
}

:deep(.table-header) {
  background-color: #f8f9fb !important;
}

.pagination-bar {
  margin-top: 20px;
  display: flex;
  align-items: center;
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.selected-text {
  font-size: 13px;
  color: #909399;
  margin-right: 8px;
}

.ml-10 { margin-left: 10px; }
.ml-20 { margin-left: 20px; }
.ml-auto { margin-left: auto; }
</style>