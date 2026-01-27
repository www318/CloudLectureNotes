<template>
  <div class="admin-departments">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>🏠 班级与院系管理</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleAddDepartment">
              <el-icon><Plus /></el-icon>
              添加院系
            </el-button>
            <el-button @click="handleImportDepartments">
              <el-icon><Download /></el-icon>
              导入院系结构
            </el-button>
          </div>
        </div>
      </template>

      <div class="departments-content">
        <div class="tree-section">
          <h3>🌐 院系管理（拖拽调整层级）</h3>
          <el-tree
            v-model:data="departmentTree"
            node-key="id"
            default-expand-all
            draggable
            :allow-drop="allowDrop"
            @node-drop="handleNodeDrop"
            @node-click="handleNodeClick"
          >
            <template #default="{ node, data }">
              <div class="tree-node">
                <span>{{ data.name }}</span>
                <span v-if="data.dean" class="dean-info">(院长：{{ data.dean }})</span>
                <span v-if="data.teacherCount || data.studentCount" class="count-info">
                  (教师：{{ data.teacherCount || 0 }}人 | 学生：{{ data.studentCount || 0 }}人)
                </span>
                <div class="node-actions">
                  <el-button size="small" @click.stop="handleEditDepartment(data)">
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-button size="small" type="danger" @click.stop="handleDeleteDepartment(data)">
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-button>
                </div>
              </div>
            </template>
          </el-tree>
        </div>

        <div class="teacher-assignment" v-if="selectedDepartment">
          <h3>👥 教师分配 - {{ selectedDepartment.name }}</h3>
          <div class="assignment-content">
            <div class="available-teachers">
              <h4>待分配教师</h4>
              <div class="teacher-list">
                <div
                  v-for="teacher in availableTeachers"
                  :key="teacher.id"
                  class="teacher-item"
                  draggable
                  @dragstart="handleDragStart($event, teacher)"
                >
                  <div class="teacher-avatar">{{ teacher.name.charAt(0) }}</div>
                  <div class="teacher-info">
                    <div class="teacher-name">{{ teacher.name }}</div>
                    <div class="teacher-id">{{ teacher.employeeId }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div 
              class="assigned-teachers"
              @dragover.prevent
              @drop="handleDrop($event, selectedDepartment)"
            >
              <h4>已分配教师 ({{ assignedTeachers.length }})</h4>
              <div class="teacher-list">
                <div
                  v-for="teacher in assignedTeachers"
                  :key="teacher.id"
                  class="teacher-item assigned"
                >
                  <div class="teacher-avatar">{{ teacher.name.charAt(0) }}</div>
                  <div class="teacher-info">
                    <div class="teacher-name">{{ teacher.name }}</div>
                    <div class="teacher-id">{{ teacher.employeeId }}</div>
                  </div>
                  <el-button 
                    size="small" 
                    type="text" 
                    @click="handleRemoveTeacher(teacher)"
                  >
                    <el-icon><Close /></el-icon>
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 添加/编辑院系对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '添加院系' : '编辑院系'"
      width="500px"
    >
      <el-form :model="formData" label-width="80px">
        <el-form-item label="院系名称">
          <el-input v-model="formData.name" placeholder="请输入院系名称" />
        </el-form-item>
        <el-form-item label="院长">
          <el-input v-model="formData.dean" placeholder="请输入院长姓名" />
        </el-form-item>
        <el-form-item label="上级院系">
          <el-select v-model="formData.parentId" placeholder="请选择上级院系">
            <el-option
              v-for="dept in departmentOptions"
              :key="dept.id"
              :label="dept.name"
              :value="dept.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitForm">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 导入院系结构对话框 -->
    <el-dialog
      v-model="importDialogVisible"
      title="导入院系结构"
      width="500px"
    >
      <el-form label-width="80px">
        <el-form-item label="导入文件">
          <el-upload
            class="upload-demo"
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            accept=".xlsx,.xls,.json"
          >
            <el-button type="primary">
              <el-icon><Upload /></el-icon>
              选择文件
            </el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持上传 Excel 或 JSON 文件，<a href="#" @click.prevent="downloadTemplate">下载模板</a>
              </div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="importDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleImportSubmit">导入</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Plus, Download, Edit, Delete, Upload, Close } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const dialogVisible = ref(false)
const importDialogVisible = ref(false)
const dialogType = ref('add')
const selectedDepartment = ref(null)
const draggedTeacher = ref(null)
const selectedFile = ref(null)

const formData = ref({
  id: '',
  name: '',
  dean: '',
  parentId: ''
})

const departmentTree = ref([
  {
    id: '1',
    name: '计算机科学与技术学院',
    dean: '张教授',
    teacherCount: 42,
    studentCount: 1285,
    children: [
      {
        id: '1-1',
        name: '软件工程系',
        teacherCount: 42,
        studentCount: 1285
      },
      {
        id: '1-2',
        name: '网络工程系',
        teacherCount: 38,
        studentCount: 1102
      },
      {
        id: '1-3',
        name: '人工智能系',
        teacherCount: 29,
        studentCount: 876
      }
    ]
  },
  {
    id: '2',
    name: '数学与统计学院',
    dean: '李教授',
    teacherCount: 35,
    studentCount: 950,
    children: [
      {
        id: '2-1',
        name: '基础数学系',
        teacherCount: 20,
        studentCount: 520
      },
      {
        id: '2-2',
        name: '应用数学系',
        teacherCount: 15,
        studentCount: 430
      }
    ]
  }
])

const availableTeachers = ref([
  { id: 't1', name: '王老师', employeeId: 'JS2025' },
  { id: 't2', name: '刘老师', employeeId: 'JS2026' },
  { id: 't3', name: '陈老师', employeeId: 'JS2027' }
])

const assignedTeachers = ref([
  { id: 't4', name: '赵老师', employeeId: 'JS2028' },
  { id: 't5', name: '钱老师', employeeId: 'JS2029' }
])

const departmentOptions = computed(() => {
  const options = []
  const flattenTree = (tree, level = 0) => {
    tree.forEach(node => {
      options.push({
        id: node.id,
        name: '  '.repeat(level) + node.name
      })
      if (node.children) {
        flattenTree(node.children, level + 1)
      }
    })
  }
  flattenTree(departmentTree.value)
  return options
})

const allowDrop = (draggingNode, dropNode, type) => {
  if (type === 'inner') {
    return true
  }
  return true
}

const handleNodeDrop = (draggingNode, dropNode, dropType, ev) => {
  console.log('Node dropped:', { draggingNode, dropNode, dropType })
  // 这里可以实现节点拖拽后的逻辑
}

const handleNodeClick = (data) => {
  selectedDepartment.value = data
  // 这里可以根据选中的院系加载对应的教师列表
}

const handleDragStart = (event, teacher) => {
  draggedTeacher.value = teacher
  event.dataTransfer.effectAllowed = 'move'
}

const handleDrop = (event, department) => {
  event.preventDefault()
  if (draggedTeacher.value) {
    const index = availableTeachers.value.findIndex(t => t.id === draggedTeacher.value.id)
    if (index > -1) {
      assignedTeachers.value.push(draggedTeacher.value)
      availableTeachers.value.splice(index, 1)
      draggedTeacher.value = null
    }
  }
}

const handleRemoveTeacher = (teacher) => {
  const index = assignedTeachers.value.findIndex(t => t.id === teacher.id)
  if (index > -1) {
    availableTeachers.value.push(teacher)
    assignedTeachers.value.splice(index, 1)
  }
}

const handleAddDepartment = () => {
  dialogType.value = 'add'
  formData.value = {
    id: '',
    name: '',
    dean: '',
    parentId: ''
  }
  dialogVisible.value = true
}

const handleEditDepartment = (data) => {
  dialogType.value = 'edit'
  formData.value = { ...data }
  dialogVisible.value = true
}

const handleDeleteDepartment = (data) => {
  ElMessageBox.confirm(
    `确定要删除院系 ${data.name} 吗？删除前请确保该院系下没有子院系、教师和学生。`,
    '删除院系',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    // 这里可以实现删除院系的逻辑
    ElMessage.success('院系删除成功')
  }).catch(() => {
    // 取消删除
  })
}

const handleSubmitForm = () => {
  if (!formData.value.name) {
    ElMessage.error('请输入院系名称')
    return
  }

  if (dialogType.value === 'add') {
    // 生成新的院系ID
    const newId = Date.now().toString()
    formData.value.id = newId
    
    if (formData.value.parentId) {
      // 找到父院系并添加子院系
      const findParent = (tree) => {
        for (let node of tree) {
          if (node.id === formData.value.parentId) {
            if (!node.children) {
              node.children = []
            }
            node.children.push({ ...formData.value })
            return true
          }
          if (node.children && findParent(node.children)) {
            return true
          }
        }
        return false
      }
      findParent(departmentTree.value)
    } else {
      // 添加为顶级院系
      departmentTree.value.push({ ...formData.value })
    }
  } else {
    // 编辑院系
    const updateNode = (tree) => {
      for (let i = 0; i < tree.length; i++) {
        if (tree[i].id === formData.value.id) {
          tree[i] = { ...formData.value }
          return true
        }
        if (tree[i].children && updateNode(tree[i].children)) {
          return true
        }
      }
      return false
    }
    updateNode(departmentTree.value)
  }

  dialogVisible.value = false
  ElMessage.success(dialogType.value === 'add' ? '院系添加成功' : '院系编辑成功')
}

const handleImportDepartments = () => {
  importDialogVisible.value = true
}

const handleFileChange = (file) => {
  selectedFile.value = file.raw
}

const handleImportSubmit = () => {
  if (!selectedFile.value) {
    ElMessage.error('请选择导入文件')
    return
  }

  // 这里可以实现文件导入的逻辑
  importDialogVisible.value = false
  ElMessage.success('院系结构导入成功')
}

const downloadTemplate = () => {
  // 这里可以实现下载导入模板的逻辑
  ElMessage.success('导入模板下载成功')
}

onMounted(() => {
  // 组件挂载时的初始化逻辑
})
</script>

<style scoped>
.admin-departments {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.departments-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-top: 20px;
}

@media (max-width: 1200px) {
  .departments-content {
    grid-template-columns: 1fr;
  }
}

.tree-section {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
}

.tree-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.dean-info {
  margin-left: 10px;
  color: #666;
  font-size: 12px;
}

.count-info {
  margin-left: 10px;
  color: #999;
  font-size: 12px;
}

.node-actions {
  margin-left: 10px;
}

.teacher-assignment {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
}

.assignment-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-top: 20px;
}

.available-teachers,
.assigned-teachers {
  background: #fff;
  padding: 15px;
  border-radius: 6px;
  min-height: 300px;
}

.assigned-teachers {
  border: 2px dashed #d9d9d9;
}

.teacher-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 10px;
}

.teacher-item {
  display: flex;
  align-items: center;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.teacher-item:hover {
  background: #e6f7ff;
}

.teacher-item.assigned {
  background: #f6ffed;
}

.teacher-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #722ED1;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin-right: 10px;
}

.teacher-info {
  flex: 1;
}

.teacher-name {
  font-weight: 500;
}

.teacher-id {
  font-size: 12px;
  color: #999;
}

@media (max-width: 768px) {
  .admin-departments {
    padding: 10px;
  }
  
  .assignment-content {
    grid-template-columns: 1fr;
  }
  
  .tree-node {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .node-actions {
    margin-left: 0;
  }
}
</style>
