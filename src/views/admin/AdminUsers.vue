<template>
  <div class="admin-users">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">用户管理</h2>
      <div class="page-actions">
        <el-button size="small" @click="refreshUsers">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
      </div>
    </div>
    
    <!-- 标签页切换 -->
    <el-tabs v-model="activeTab" @tab-click="handleTabClick">
      <!-- 教师管理 -->
      <el-tab-pane label="教师管理" name="teachers">
        <div class="tab-content">
          <!-- 教师管理操作栏 -->
          <div class="teachers-actions">
            <div class="search-section">
              <el-input
                v-model="teacherSearchQuery"
                placeholder="搜索教师（姓名/工号/院系）"
                prefix-icon="Search"
                size="small"
                class="search-input"
              >
                <template #append>
                  <el-button size="small" @click="searchTeachers">搜索</el-button>
                </template>
              </el-input>
            </div>
            <div class="action-buttons">
              <el-button size="small" @click="exportTeachers">
                <el-icon><Download /></el-icon>
                导出
              </el-button>
              <el-button size="small" @click="showImportModal('teachers')">
                <el-icon><Upload /></el-icon>
                批量导入
              </el-button>
              <el-button size="small" type="primary" @click="addTeacher">
                <el-icon><Plus /></el-icon>
                添加教师
              </el-button>
            </div>
          </div>
          
          <!-- 筛选条件 -->
          <div class="filter-section">
            <el-select v-model="teacherDepartmentFilter" placeholder="院系" size="small" class="filter-select">
              <el-option label="全部" value="" />
              <el-option v-for="dept in departments" :key="dept.id" :label="dept.name" :value="dept.id" />
            </el-select>
            <el-select v-model="teacherStatusFilter" placeholder="状态" size="small" class="filter-select">
              <el-option label="全部" value="" />
              <el-option label="正常" value="normal" />
              <el-option label="禁用" value="disabled" />
              <el-option label="待审核" value="pending" />
            </el-select>
            <el-button size="small" @click="resetTeacherFilters">重置筛选</el-button>
          </div>
          
          <!-- 教师列表 -->
          <el-card shadow="hover" class="users-card">
            <div class="users-header">
              <h3>
                <el-icon><User /></el-icon>
                教师管理（共 {{ filteredTeachers.length }} 人）
              </h3>
              <div class="batch-actions">
                <el-checkbox v-model="selectAllTeachers" @change="handleSelectAllTeachers">全选</el-checkbox>
                <el-button size="small" @click="batchEnableTeachers" :disabled="selectedTeachers.length === 0">
                  <el-icon><Check /></el-icon>
                  启用
                </el-button>
                <el-button size="small" @click="batchDisableTeachers" :disabled="selectedTeachers.length === 0">
                  <el-icon><Close /></el-icon>
                  禁用
                </el-button>
                <el-button size="small" @click="batchResetPassword" :disabled="selectedTeachers.length === 0">
                  <el-icon><Key /></el-icon>
                  重置密码
                </el-button>
                <el-button size="small" @click="batchAssignDepartment" :disabled="selectedTeachers.length === 0">
                  <el-icon><OfficeBuilding /></el-icon>
                  分配院系
                </el-button>
              </div>
            </div>
            
            <el-table
              v-loading="loading"
              :data="filteredTeachers"
              style="width: 100%"
              @selection-change="handleTeacherSelectionChange"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="avatar" label="头像" width="80">
                <template #default="scope">
                  <el-avatar :size="32">{{ getInitial(scope.row.name) }}</el-avatar>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="姓名" width="120" />
              <el-table-column prop="employeeId" label="工号" width="120" />
              <el-table-column prop="department" label="院系" width="150" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="getStatusType(scope.row.status)">
                    {{ getStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="lectureCount" label="讲义数" width="80" />
              <el-table-column prop="lastLogin" label="最后登录" width="180" />
              <el-table-column label="操作" width="200">
                <template #default="scope">
                  <el-button size="small" @click="editTeacher(scope.row.id)">
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-button
                    size="small"
                    :type="scope.row.status === 'disabled' ? 'success' : 'danger'"
                    @click="toggleTeacherStatus(scope.row.id, scope.row.status)"
                  >
                    <el-icon>
                      {{ scope.row.status === 'disabled' ? 'Check' : 'Close' }}
                    </el-icon>
                    {{ scope.row.status === 'disabled' ? '启用' : '禁用' }}
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination">
              <el-pagination
                v-model:current-page="teacherCurrentPage"
                v-model:page-size="teacherPageSize"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="filteredTeachers.length"
                @size-change="handleTeacherPageSizeChange"
                @current-change="handleTeacherCurrentPageChange"
              />
            </div>
          </el-card>
        </div>
      </el-tab-pane>
      
      <!-- 学生管理 -->
      <el-tab-pane label="学生管理" name="students">
        <div class="tab-content">
          <!-- 学生管理操作栏 -->
          <div class="students-actions">
            <div class="search-section">
              <el-input
                v-model="studentSearchQuery"
                placeholder="搜索学生（姓名/学号/班级）"
                prefix-icon="Search"
                size="small"
                class="search-input"
              >
                <template #append>
                  <el-button size="small" @click="searchStudents">搜索</el-button>
                </template>
              </el-input>
            </div>
            <div class="action-buttons">
              <el-button size="small" @click="exportStudents">
                <el-icon><Download /></el-icon>
                导出
              </el-button>
              <el-button size="small" @click="showImportModal('students')">
                <el-icon><Upload /></el-icon>
                批量导入
              </el-button>
              <el-button size="small" type="primary" @click="addStudent">
                <el-icon><Plus /></el-icon>
                添加学生
              </el-button>
            </div>
          </div>
          
          <!-- 院系班级选择 -->
          <div class="department-class-selector">
            <el-select
              v-model="selectedDepartment"
              placeholder="选择院系"
              size="small"
              class="department-select"
              @change="handleDepartmentChange"
            >
              <el-option label="全部院系" value="" />
              <el-option v-for="dept in departments" :key="dept.id" :label="dept.name" :value="dept.id" />
            </el-select>
            <el-select
              v-model="selectedClass"
              placeholder="选择班级"
              size="small"
              class="class-select"
              :disabled="!selectedDepartment"
              @change="handleClassChange"
            >
              <el-option label="全部班级" value="" />
              <el-option v-for="cls in filteredClasses" :key="cls.id" :label="cls.name" :value="cls.id" />
            </el-select>
          </div>
          
          <!-- 学生列表 -->
          <el-card shadow="hover" class="users-card">
            <div class="users-header">
              <h3>
                <el-icon><User /></el-icon>
                学生管理（共 {{ filteredStudents.length }} 人）
              </h3>
              <div class="batch-actions">
                <el-checkbox v-model="selectAllStudents" @change="handleSelectAllStudents">全选</el-checkbox>
                <el-button size="small" @click="batchEnableStudents" :disabled="selectedStudents.length === 0">
                  <el-icon><Check /></el-icon>
                  启用
                </el-button>
                <el-button size="small" @click="batchDisableStudents" :disabled="selectedStudents.length === 0">
                  <el-icon><Close /></el-icon>
                  禁用
                </el-button>
                <el-button size="small" @click="batchResetStudentPassword" :disabled="selectedStudents.length === 0">
                  <el-icon><Key /></el-icon>
                  重置密码
                </el-button>
              </div>
            </div>
            
            <el-table
              v-loading="loading"
              :data="filteredStudents"
              style="width: 100%"
              @selection-change="handleStudentSelectionChange"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="avatar" label="头像" width="80">
                <template #default="scope">
                  <el-avatar :size="32">{{ getInitial(scope.row.name) }}</el-avatar>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="姓名" width="120">
                <template #default="scope">
                  <span class="student-name">{{ scope.row.name }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="studentId" label="学号" width="150" />
              <el-table-column prop="department" label="院系" width="150" />
              <el-table-column prop="className" label="班级" width="120" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="getStatusType(scope.row.status)">
                    {{ getStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="lastLogin" label="最后登录" width="180" />
              <el-table-column label="操作" width="180">
                <template #default="scope">
                  <el-button size="small" @click="viewStudentDetails(scope.row.id)">
                    <el-icon><View /></el-icon>
                    详情
                  </el-button>
                  <el-button
                    size="small"
                    :type="scope.row.status === 'disabled' ? 'success' : 'danger'"
                    @click="toggleStudentStatus(scope.row.id, scope.row.status)"
                  >
                    <el-icon>
                      {{ scope.row.status === 'disabled' ? 'Check' : 'Close' }}
                    </el-icon>
                    {{ scope.row.status === 'disabled' ? '启用' : '禁用' }}
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination">
              <el-pagination
                v-model:current-page="studentCurrentPage"
                v-model:page-size="studentPageSize"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="filteredStudents.length"
                @size-change="handleStudentPageSizeChange"
                @current-change="handleStudentCurrentPageChange"
              />
            </div>
          </el-card>
        </div>
      </el-tab-pane>
      
      <!-- 角色权限 -->
      <el-tab-pane label="角色权限" name="roles">
        <div class="tab-content">
          <!-- 角色管理 -->
          <el-card shadow="hover" class="roles-card">
            <div class="roles-header">
              <h3>
                <el-icon><Key /></el-icon>
                角色管理
              </h3>
              <el-button size="small" type="primary" @click="addRole">
                <el-icon><Plus /></el-icon>
                添加角色
              </el-button>
            </div>
            
            <el-table
              :data="roles"
              style="width: 100%"
            >
              <el-table-column prop="name" label="角色名称" width="150" />
              <el-table-column prop="description" label="角色描述" />
              <el-table-column prop="userCount" label="用户数" width="80" />
              <el-table-column label="操作" width="150">
                <template #default="scope">
                  <el-button size="small" @click="editRole(scope.row.id)">
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-button size="small" type="danger" @click="deleteRole(scope.row.id)">
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
          
          <!-- 权限设置 -->
          <el-card shadow="hover" class="permissions-card">
            <div class="permissions-header">
              <h3>
                <el-icon><Lock /></el-icon>
                权限设置
              </h3>
              <el-select v-model="selectedRoleForPermission" placeholder="选择角色" size="small">
                <el-option v-for="role in roles" :key="role.id" :label="role.name" :value="role.id" />
              </el-select>
            </div>
            
            <div class="permission-tree">
              <el-tree
                :data="permissionTree"
                node-key="id"
                show-checkbox
                default-expand-all
                :props="permissionTreeProps"
              />
            </div>
            
            <div class="permission-actions">
              <el-button size="small" type="primary" @click="savePermissions">
                <el-icon><Check /></el-icon>
                保存权限
              </el-button>
            </div>
          </el-card>
        </div>
      </el-tab-pane>
    </el-tabs>
    
    <!-- 导入模态框 -->
    <el-dialog
      v-model="importModalVisible"
      :title="importModalTitle"
      width="600px"
    >
      <div class="import-content">
        <el-alert
          title="导入说明"
          type="info"
          :closable="false"
          class="import-alert"
        >
          <template #default>
            <ul>
              <li>请按照模板格式填写数据</li>
              <li>支持 Excel 格式文件导入</li>
              <li>导入前请确保数据格式正确</li>
            </ul>
          </template>
        </el-alert>
        
        <div class="import-actions">
          <el-button size="small" @click="downloadImportTemplate">
            <el-icon><Download /></el-icon>
            下载模板
          </el-button>
        </div>
        
        <div class="upload-section">
          <el-upload
            class="upload-demo"
            action="#"
            :on-change="handleFileUpload"
            :auto-upload="false"
            accept=".xlsx,.xls"
          >
            <el-button size="small" type="primary">
              <el-icon><Upload /></el-icon>
              选择文件
            </el-button>
            <template #tip>
              <div class="el-upload__tip">
                请上传 Excel 文件，大小不超过 10MB
              </div>
            </template>
          </el-upload>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="importModalVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmImport">确认导入</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 禁用确认对话框 -->
    <el-dialog
      v-model="disableDialogVisible"
      title="禁用账号确认"
      width="500px"
    >
      <div class="disable-content">
        <el-alert
          title="⚠️ 禁用账号将影响用户正常使用"
          type="warning"
          :closable="false"
          class="disable-alert"
        />
        <div class="disable-form">
          <el-form :model="disableForm" label-width="100px">
            <el-form-item label="禁用原因" required>
              <el-input
                v-model="disableForm.reason"
                type="textarea"
                :rows="3"
                placeholder="请填写禁用原因（至少10个字符）"
              />
            </el-form-item>
            <el-form-item label="短信验证">
              <el-input
                v-model="disableForm.smsCode"
                placeholder="请输入短信验证码"
              >
                <template #append>
                  <el-button size="small" @click="sendSmsCode">获取验证码</el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-form>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="disableDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="confirmDisable" :disabled="!disableForm.reason || disableForm.reason.length < 10">
            确认禁用
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  Refresh, Search, Download, Upload, Plus, Edit, Check, Close,
  User, View, Key, Lock, Delete
} from '@element-plus/icons-vue'

// 状态变量
const activeTab = ref('teachers')
const loading = ref(false)

// 教师管理相关
const teacherSearchQuery = ref('')
const teacherDepartmentFilter = ref('')
const teacherStatusFilter = ref('')
const selectAllTeachers = ref(false)
const selectedTeachers = ref([])
const teacherCurrentPage = ref(1)
const teacherPageSize = ref(20)

// 学生管理相关
const studentSearchQuery = ref('')
const selectedDepartment = ref('')
const selectedClass = ref('')
const selectAllStudents = ref(false)
const selectedStudents = ref([])
const studentCurrentPage = ref(1)
const studentPageSize = ref(20)

// 导入模态框
const importModalVisible = ref(false)
const importModalTitle = ref('')
const importType = ref('')

// 禁用对话框
const disableDialogVisible = ref(false)
const disableForm = ref({
  reason: '',
  smsCode: ''
})
const disableTargetId = ref('')

// 院系数据
const departments = ref([
  { id: '1', name: '计算机科学与技术学院' },
  { id: '2', name: '数学与统计学院' },
  { id: '3', name: '物理学院' },
  { id: '4', name: '化学学院' },
  { id: '5', name: '生命科学学院' }
])

// 班级数据
const classes = ref([
  { id: '1', departmentId: '1', name: '软件工程1班' },
  { id: '2', departmentId: '1', name: '软件工程2班' },
  { id: '3', departmentId: '1', name: '网络工程1班' },
  { id: '4', departmentId: '2', name: '数学1班' },
  { id: '5', departmentId: '2', name: '统计学1班' },
  { id: '6', departmentId: '3', name: '物理学1班' },
  { id: '7', departmentId: '4', name: '化学1班' },
  { id: '8', departmentId: '5', name: '生物1班' }
])

// 过滤后的班级
const filteredClasses = computed(() => {
  if (!selectedDepartment.value) return []
  return classes.value.filter(cls => cls.departmentId === selectedDepartment.value)
})

// 教师数据
const teachers = ref([
  {
    id: '1',
    name: '李老师',
    employeeId: 'JS2025',
    department: '计算机科学与技术学院',
    status: 'normal',
    lectureCount: 28,
    lastLogin: '2026-01-27 10:23'
  },
  {
    id: '2',
    name: '王老师',
    employeeId: 'JS2026',
    department: '数学与统计学院',
    status: 'pending',
    lectureCount: 0,
    lastLogin: '-'
  },
  {
    id: '3',
    name: '张老师',
    employeeId: 'JS2027',
    department: '物理学院',
    status: 'normal',
    lectureCount: 15,
    lastLogin: '2026-01-26 16:45'
  },
  {
    id: '4',
    name: '刘老师',
    employeeId: 'JS2028',
    department: '化学学院',
    status: 'disabled',
    lectureCount: 8,
    lastLogin: '2026-01-20 09:15'
  },
  {
    id: '5',
    name: '陈老师',
    employeeId: 'JS2029',
    department: '生命科学学院',
    status: 'normal',
    lectureCount: 22,
    lastLogin: '2026-01-27 08:30'
  }
])

// 过滤后的教师
const filteredTeachers = computed(() => {
  let result = [...teachers.value]
  
  // 搜索过滤
  if (teacherSearchQuery.value) {
    const query = teacherSearchQuery.value.toLowerCase()
    result = result.filter(teacher => 
      teacher.name.toLowerCase().includes(query) ||
      teacher.employeeId.toLowerCase().includes(query) ||
      teacher.department.toLowerCase().includes(query)
    )
  }
  
  // 院系过滤
  if (teacherDepartmentFilter.value) {
    const departmentName = departments.value.find(d => d.id === teacherDepartmentFilter.value)?.name
    if (departmentName) {
      result = result.filter(teacher => teacher.department === departmentName)
    }
  }
  
  // 状态过滤
  if (teacherStatusFilter.value) {
    result = result.filter(teacher => teacher.status === teacherStatusFilter.value)
  }
  
  return result
})

// 学生数据
const students = ref([
  {
    id: '1',
    name: '张三',
    studentId: '2025001',
    department: '计算机科学与技术学院',
    className: '软件工程1班',
    status: 'normal',
    lastLogin: '2026-01-27 11:30'
  },
  {
    id: '2',
    name: '李四',
    studentId: '2025002',
    department: '计算机科学与技术学院',
    className: '软件工程1班',
    status: 'normal',
    lastLogin: '2026-01-27 10:15'
  },
  {
    id: '3',
    name: '王五',
    studentId: '2025003',
    department: '计算机科学与技术学院',
    className: '软件工程2班',
    status: 'disabled',
    lastLogin: '2026-01-25 16:45'
  },
  {
    id: '4',
    name: '赵六',
    studentId: '2025004',
    department: '数学与统计学院',
    className: '数学1班',
    status: 'normal',
    lastLogin: '2026-01-27 09:30'
  },
  {
    id: '5',
    name: '钱七',
    studentId: '2025005',
    department: '物理学院',
    className: '物理学1班',
    status: 'normal',
    lastLogin: '2026-01-26 14:20'
  }
])

// 过滤后的学生
const filteredStudents = computed(() => {
  let result = [...students.value]
  
  // 院系过滤
  if (selectedDepartment.value) {
    const departmentName = departments.value.find(d => d.id === selectedDepartment.value)?.name
    if (departmentName) {
      result = result.filter(student => student.department === departmentName)
    }
  }
  
  // 班级过滤
  if (selectedClass.value) {
    const className = classes.value.find(c => c.id === selectedClass.value)?.name
    if (className) {
      result = result.filter(student => student.className === className)
    }
  }
  
  // 搜索过滤
  if (studentSearchQuery.value) {
    const query = studentSearchQuery.value.toLowerCase()
    result = result.filter(student => 
      student.name.toLowerCase().includes(query) ||
      student.studentId.toLowerCase().includes(query) ||
      student.department.toLowerCase().includes(query) ||
      student.className.toLowerCase().includes(query)
    )
  }
  
  return result
})

// 角色数据
const roles = ref([
  { id: '1', name: '超级管理员', description: '拥有平台所有权限', userCount: 2 },
  { id: '2', name: '教务管理员', description: '负责院系管理和内容审核', userCount: 5 },
  { id: '3', name: '内容审核员', description: '负责讲义审核和敏感内容处理', userCount: 8 },
  { id: '4', name: '教师', description: '普通教师账号', userCount: 1247 },
  { id: '5', name: '学生', description: '普通学生账号', userCount: 11598 }
])

// 权限树数据
const permissionTree = ref([
  {
    id: '1',
    label: '系统管理',
    children: [
      { id: '1-1', label: '用户管理' },
      { id: '1-2', label: '角色管理' },
      { id: '1-3', label: '权限管理' }
    ]
  },
  {
    id: '2',
    label: '内容管理',
    children: [
      { id: '2-1', label: '讲义审核' },
      { id: '2-2', label: '敏感内容库' },
      { id: '2-3', label: '举报处理' }
    ]
  },
  {
    id: '3',
    label: '院系管理',
    children: [
      { id: '3-1', label: '院系设置' },
      { id: '3-2', label: '班级管理' },
      { id: '3-3', label: '教师分配' }
    ]
  },
  {
    id: '4',
    label: '系统设置',
    children: [
      { id: '4-1', label: '存储策略' },
      { id: '4-2', label: '安全策略' },
      { id: '4-3', label: '系统参数' }
    ]
  }
])

// 权限树配置
const permissionTreeProps = {
  children: 'children',
  label: 'label'
}

// 获取用户姓名首字母
const getInitial = (name) => {
  return name.charAt(0).toUpperCase()
}

// 获取状态类型
const getStatusType = (status) => {
  switch (status) {
    case 'normal': return 'success'
    case 'disabled': return 'danger'
    case 'pending': return 'warning'
    default: return 'info'
  }
}

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case 'normal': return '正常'
    case 'disabled': return '禁用'
    case 'pending': return '待审核'
    default: return status
  }
}

// 处理标签页切换
const handleTabClick = (tab) => {
  activeTab.value = tab.props.name
}

// 刷新用户数据
const refreshUsers = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage({
      message: '数据已刷新',
      type: 'success'
    })
  }, 1000)
}

// 教师管理相关方法
const searchTeachers = () => {
  // 搜索逻辑已在 computed 中处理
}

const refreshTeachers = () => {
  refreshUsers()
}

const exportTeachers = () => {
  ElMessage({
    message: '教师数据导出功能已触发',
    type: 'info'
  })
}

const addTeacher = () => {
  ElMessage({
    message: '添加教师功能已触发',
    type: 'info'
  })
}

const editTeacher = (id) => {
  ElMessage({
    message: `编辑教师 ID: ${id}`,
    type: 'info'
  })
}

const toggleTeacherStatus = (id, currentStatus) => {
  if (currentStatus !== 'disabled') {
    disableTargetId.value = id
    importType.value = 'teachers'
    disableDialogVisible.value = true
  } else {
    // 启用教师
    const teacher = teachers.value.find(t => t.id === id)
    if (teacher) {
      teacher.status = 'normal'
      ElMessage({
        message: '教师已启用',
        type: 'success'
      })
    }
  }
}

const handleTeacherSelectionChange = (selection) => {
  selectedTeachers.value = selection.map(item => item.id)
  selectAllTeachers.value = selection.length === filteredTeachers.value.length
}

const handleSelectAllTeachers = (value) => {
  if (value) {
    selectedTeachers.value = filteredTeachers.value.map(teacher => teacher.id)
  } else {
    selectedTeachers.value = []
  }
}

const batchEnableTeachers = () => {
  if (selectedTeachers.value.length === 0) return
  
  teachers.value = teachers.value.map(teacher => {
    if (selectedTeachers.value.includes(teacher.id)) {
      return { ...teacher, status: 'normal' }
    }
    return teacher
  })
  
  ElMessage({
    message: `已启用 ${selectedTeachers.value.length} 个教师账号`,
    type: 'success'
  })
  
  selectedTeachers.value = []
  selectAllTeachers.value = false
}

const batchDisableTeachers = () => {
  if (selectedTeachers.value.length === 0) return
  
  disableTargetId.value = selectedTeachers.value
  importType.value = 'teachers'
  disableDialogVisible.value = true
}

const batchResetPassword = () => {
  if (selectedTeachers.value.length === 0) return
  
  ElMessage({
    message: `已重置 ${selectedTeachers.value.length} 个教师密码`,
    type: 'success'
  })
}

const batchAssignDepartment = () => {
  if (selectedTeachers.value.length === 0) return
  
  ElMessage({
    message: `已分配 ${selectedTeachers.value.length} 个教师院系`,
    type: 'success'
  })
}

const handleTeacherPageSizeChange = (size) => {
  teacherPageSize.value = size
}

const handleTeacherCurrentPageChange = (current) => {
  teacherCurrentPage.value = current
}

const resetTeacherFilters = () => {
  teacherSearchQuery.value = ''
  teacherDepartmentFilter.value = ''
  teacherStatusFilter.value = ''
}

// 学生管理相关方法
const searchStudents = () => {
  // 搜索逻辑已在 computed 中处理
}

const exportStudents = () => {
  ElMessage({
    message: '学生数据导出功能已触发',
    type: 'info'
  })
}

const addStudent = () => {
  ElMessage({
    message: '添加学生功能已触发',
    type: 'info'
  })
}

const viewStudentDetails = (id) => {
  ElMessage({
    message: `查看学生详情 ID: ${id}`,
    type: 'info'
  })
}

const toggleStudentStatus = (id, currentStatus) => {
  if (currentStatus !== 'disabled') {
    disableTargetId.value = id
    importType.value = 'students'
    disableDialogVisible.value = true
  } else {
    // 启用学生
    const student = students.value.find(s => s.id === id)
    if (student) {
      student.status = 'normal'
      ElMessage({
        message: '学生已启用',
        type: 'success'
      })
    }
  }
}

const handleStudentSelectionChange = (selection) => {
  selectedStudents.value = selection.map(item => item.id)
  selectAllStudents.value = selection.length === filteredStudents.value.length
}

const handleSelectAllStudents = (value) => {
  if (value) {
    selectedStudents.value = filteredStudents.value.map(student => student.id)
  } else {
    selectedStudents.value = []
  }
}

const batchEnableStudents = () => {
  if (selectedStudents.value.length === 0) return
  
  students.value = students.value.map(student => {
    if (selectedStudents.value.includes(student.id)) {
      return { ...student, status: 'normal' }
    }
    return student
  })
  
  ElMessage({
    message: `已启用 ${selectedStudents.value.length} 个学生账号`,
    type: 'success'
  })
  
  selectedStudents.value = []
  selectAllStudents.value = false
}

const batchDisableStudents = () => {
  if (selectedStudents.value.length === 0) return
  
  disableTargetId.value = selectedStudents.value
  importType.value = 'students'
  disableDialogVisible.value = true
}

const batchResetStudentPassword = () => {
  if (selectedStudents.value.length === 0) return
  
  ElMessage({
    message: `已重置 ${selectedStudents.value.length} 个学生密码`,
    type: 'success'
  })
}

const handleStudentPageSizeChange = (size) => {
  studentPageSize.value = size
}

const handleStudentCurrentPageChange = (current) => {
  studentCurrentPage.value = current
}

const handleDepartmentChange = () => {
  selectedClass.value = ''
}

const handleClassChange = () => {
  // 班级变化处理
}

// 角色权限相关方法
const addRole = () => {
  ElMessage({
    message: '添加角色功能已触发',
    type: 'info'
  })
}

const editRole = (id) => {
  ElMessage({
    message: `编辑角色 ID: ${id}`,
    type: 'info'
  })
}

const deleteRole = (id) => {
  ElMessage({
    message: `删除角色 ID: ${id}`,
    type: 'info'
  })
}

const savePermissions = () => {
  ElMessage({
    message: '权限设置已保存',
    type: 'success'
  })
}

// 导入相关方法
const showImportModal = (type) => {
  importType.value = type
  importModalTitle.value = type === 'teachers' ? '导入教师数据' : '导入学生数据'
  importModalVisible.value = true
}

const downloadImportTemplate = () => {
  ElMessage({
    message: '模板下载功能已触发',
    type: 'info'
  })
}

const handleFileUpload = (file) => {
  ElMessage({
    message: `文件已选择: ${file.name}`,
    type: 'info'
  })
}

const confirmImport = () => {
  ElMessage({
    message: '数据导入功能已触发',
    type: 'success'
  })
  importModalVisible.value = false
}

// 禁用相关方法
const sendSmsCode = () => {
  ElMessage({
    message: '短信验证码已发送',
    type: 'success'
  })
}

const confirmDisable = () => {
  if (!disableForm.reason || disableForm.reason.length < 10) return
  
  if (importType.value === 'teachers') {
    // 禁用教师
    if (Array.isArray(disableTargetId.value)) {
      // 批量禁用
      teachers.value = teachers.value.map(teacher => {
        if (disableTargetId.value.includes(teacher.id)) {
          return { ...teacher, status: 'disabled' }
        }
        return teacher
      })
      ElMessage({
        message: `已禁用 ${disableTargetId.value.length} 个教师账号`,
        type: 'success'
      })
    } else {
      // 单个禁用
      const teacher = teachers.value.find(t => t.id === disableTargetId.value)
      if (teacher) {
        teacher.status = 'disabled'
        ElMessage({
          message: '教师已禁用',
          type: 'success'
        })
      }
    }
  } else if (importType.value === 'students') {
    // 禁用学生
    if (Array.isArray(disableTargetId.value)) {
      // 批量禁用
      students.value = students.value.map(student => {
        if (disableTargetId.value.includes(student.id)) {
          return { ...student, status: 'disabled' }
        }
        return student
      })
      ElMessage({
        message: `已禁用 ${disableTargetId.value.length} 个学生账号`,
        type: 'success'
      })
    } else {
      // 单个禁用
      const student = students.value.find(s => s.id === disableTargetId.value)
      if (student) {
        student.status = 'disabled'
        ElMessage({
          message: '学生已禁用',
          type: 'success'
        })
      }
    }
  }
  
  disableDialogVisible.value = false
  disableForm.value = {
    reason: '',
    smsCode: ''
  }
  disableTargetId.value = ''
}

// 组件挂载
onMounted(() => {
  // 初始化数据
})
</script>

<style scoped>
.admin-users {
  padding: 20px 0;
}

/* 页面标题 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.page-actions {
  display: flex;
  gap: 10px;
}

/* 标签页内容 */
.tab-content {
  padding: 20px 0;
}

/* 教师管理操作栏 */
.teachers-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

.search-section {
  flex: 1;
  min-width: 300px;
}

.search-input {
  width: 100%;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

/* 筛选条件 */
.filter-section {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  align-items: center;
}

.filter-select {
  min-width: 150px;
}

/* 学生管理操作栏 */
.students-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

/* 院系班级选择 */
.department-class-selector {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  flex-wrap: wrap;
  align-items: center;
}

.department-select {
  min-width: 200px;
}

.class-select {
  min-width: 200px;
}

/* 用户卡片 */
.users-card {
  margin-bottom: 24px;
}

.users-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.users-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.batch-actions {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

/* 分页 */
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 角色管理 */
.roles-card {
  margin-bottom: 24px;
}

.roles-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.roles-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 权限管理 */
.permissions-card {
  margin-bottom: 24px;
}

.permissions-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.permissions-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.permission-tree {
  margin: 20px 0;
}

.permission-actions {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 导入模态框 */
.import-content {
  padding: 20px 0;
}

.import-alert {
  margin-bottom: 20px;
}

.import-actions {
  margin-bottom: 20px;
}

.upload-section {
  margin-top: 20px;
}

/* 禁用对话框 */
.disable-content {
  padding: 20px 0;
}

.disable-alert {
  margin-bottom: 20px;
}

.disable-form {
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .teachers-actions,
  .students-actions {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .search-section {
    width: 100%;
    min-width: 100%;
  }
  
  .batch-actions {
    flex-wrap: wrap;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .filter-section,
  .department-class-selector {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .filter-select,
  .department-select,
  .class-select {
    width: 100%;
    min-width: 100%;
  }
  
  .users-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>