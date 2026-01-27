<template>
  <div class="material-manage">
    <el-card class="material-card">
      <template #header>
        <div class="card-header">
          <span>资料管理</span>
          <el-button type="primary" @click="uploadMaterial">上传资料</el-button>
        </div>
      </template>
      <div class="material-content">
        <el-table :data="materials" style="width: 100%">
          <el-table-column prop="id" label="资料ID" width="80" />
          <el-table-column prop="title" label="资料名称" width="200" />
          <el-table-column prop="author" label="上传者" width="120" />
          <el-table-column prop="type" label="类型" width="100">
            <template #default="scope">
              <el-tag :type="getTypeTagType(scope.row.type)">
                {{ getTypeText(scope.row.type) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="size" label="大小" width="100" />
          <el-table-column prop="date" label="上传日期" width="150" />
          <el-table-column prop="views" label="查看次数" width="100" />
          <el-table-column prop="downloads" label="下载次数" width="100" />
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
            :total="totalMaterials"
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

// 模拟资料数据
const materials = ref([
  {
    id: 1,
    title: '高等数学课件',
    author: '张老师',
    type: 'document',
    size: '2.5MB',
    date: '2026-01-25',
    views: 1200,
    downloads: 850
  },
  {
    id: 2,
    title: '大学物理实验视频',
    author: '李老师',
    type: 'video',
    size: '15.8MB',
    date: '2026-01-24',
    views: 980,
    downloads: 620
  },
  {
    id: 3,
    title: '计算机基础编程题',
    author: '王老师',
    type: 'document',
    size: '1.2MB',
    date: '2026-01-23',
    views: 1500,
    downloads: 1100
  },
  {
    id: 4,
    title: '英语四级听力材料',
    author: '刘老师',
    type: 'audio',
    size: '8.5MB',
    date: '2026-01-22',
    views: 2000,
    downloads: 1600
  }
])

// 分页数据
const totalMaterials = ref(100)
const pageSize = ref(10)
const currentPage = ref(1)

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
}

const handleCurrentChange = (current) => {
  currentPage.value = current
}

// 上传资料
const uploadMaterial = () => {
  // 模拟上传资料
  alert('上传资料功能开发中...')
}

// 获取类型标签类型
const getTypeTagType = (type) => {
  const typeMap = {
    document: 'info',
    video: 'warning',
    audio: 'success',
    image: 'primary'
  }
  return typeMap[type] || 'info'
}

// 获取类型文本
const getTypeText = (type) => {
  const typeMap = {
    document: '文档',
    video: '视频',
    audio: '音频',
    image: '图片'
  }
  return typeMap[type] || '其他'
}
</script>

<style scoped>
.material-manage {
  padding: 20px 0;
}

.material-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.material-content {
  padding: 20px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .material-content {
    padding: 10px;
  }
  
  .pagination-section {
    justify-content: center;
  }
}
</style>