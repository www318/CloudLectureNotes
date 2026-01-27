<template>
  <div class="material-view">
    <el-card class="material-card">
      <template #header>
        <div class="card-header">
          <span>资料列表</span>
          <el-input
            v-model="searchQuery"
            placeholder="搜索资料名称"
            style="width: 300px"
            prefix-icon="Search"
          />
        </div>
      </template>
      <div class="material-content">
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :md="8" :lg="6" v-for="material in materials" :key="material.id">
            <el-card class="material-item-card">
              <div class="material-info">
                <div class="material-icon">
                  <el-icon v-if="material.type === 'document'"><Document /></el-icon>
                  <el-icon v-else-if="material.type === 'video'"><VideoCamera /></el-icon>
                  <el-icon v-else-if="material.type === 'audio'"><Microphone /></el-icon>
                  <el-icon v-else><Picture /></el-icon>
                </div>
                <div class="material-details">
                  <div class="material-title">{{ material.title }}</div>
                  <div class="material-meta">
                    <span class="material-author">{{ material.author }}</span>
                    <span class="material-date">{{ material.date }}</span>
                  </div>
                  <div class="material-description">{{ material.description }}</div>
                  <div class="material-stats">
                    <span class="material-stat-item">
                      <el-icon><View /></el-icon>
                      {{ material.views }} 次查看
                    </span>
                    <span class="material-stat-item">
                      <el-icon><Download /></el-icon>
                      {{ material.downloads }} 次下载
                    </span>
                  </div>
                  <div class="material-actions">
                    <el-button type="primary" class="material-btn">查看详情</el-button>
                    <el-button class="material-btn-outline">下载</el-button>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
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
import { Document, VideoCamera, Microphone, Picture, View, Download, Search } from '@element-plus/icons-vue'

// 模拟资料数据
const materials = ref([
  {
    id: 1,
    title: '高等数学课件',
    author: '张老师',
    date: '2026-01-25',
    description: '高等数学第一章节的课件，包括函数、极限等内容。',
    type: 'document',
    views: 1200,
    downloads: 850
  },
  {
    id: 2,
    title: '大学物理实验视频',
    author: '李老师',
    date: '2026-01-24',
    description: '大学物理实验的操作视频，帮助学生理解实验过程。',
    type: 'video',
    views: 980,
    downloads: 620
  },
  {
    id: 3,
    title: '计算机基础编程题',
    author: '王老师',
    date: '2026-01-23',
    description: '计算机基础课程的编程练习题，包括答案解析。',
    type: 'document',
    views: 1500,
    downloads: 1100
  },
  {
    id: 4,
    title: '英语四级听力材料',
    author: '刘老师',
    date: '2026-01-22',
    description: '英语四级考试的听力练习材料，包括音频和文本。',
    type: 'audio',
    views: 2000,
    downloads: 1600
  },
  {
    id: 5,
    title: '线性代数公式总结',
    author: '赵老师',
    date: '2026-01-21',
    description: '线性代数课程的重要公式总结，方便学生复习。',
    type: 'document',
    views: 850,
    downloads: 580
  },
  {
    id: 6,
    title: '概率论与数理统计课件',
    author: '钱老师',
    date: '2026-01-20',
    description: '概率论与数理统计课程的课件，包括概率分布等内容。',
    type: 'document',
    views: 920,
    downloads: 650
  }
])

// 搜索查询
const searchQuery = ref('')

// 分页数据
const totalMaterials = ref(100)
const pageSize = ref(12)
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
.material-view {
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

.material-item-card {
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
  height: 100%;
}

.material-item-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.material-info {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.material-icon {
  font-size: 48px;
  color: #1890ff;
  text-align: center;
  margin-bottom: 10px;
}

.material-details {
  flex: 1;
}

.material-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.material-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
  margin-bottom: 12px;
}

.material-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
  line-height: 1.5;
}

.material-stats {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
  margin-bottom: 20px;
}

.material-stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.material-actions {
  display: flex;
  gap: 10px;
}

.material-btn {
  flex: 1;
  border-radius: 8px;
}

.material-btn-outline {
  flex: 1;
  border-radius: 8px;
}

.pagination-section {
  margin-top: 30px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .material-content {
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
  
  .material-info {
    padding: 15px;
  }
  
  .material-actions {
    flex-direction: column;
  }
  
  .pagination-section {
    justify-content: center;
  }
}
</style>