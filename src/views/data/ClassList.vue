<template>
  <div class="class-mgmt-container">
    <div class="page-header">
      <div class="header-left">
        <h2 class="title">班级管理</h2>
        <div class="stats-summary ml-20">
          <div class="summary-item">
            <span class="label">管理班级</span>
            <span class="value">{{ classes.length }}</span>
          </div>
          <div class="summary-item">
            <span class="label">总学生数</span>
            <span class="value">125</span>
          </div>
          <div class="summary-item">
            <span class="label">今日活跃</span>
            <span class="value">25</span>
          </div>
        </div>
      </div>
      <div class="header-right">
        <el-button type="primary" :icon="Plus">新建班级</el-button>
        <el-button :icon="Download">导出报表</el-button>
      </div>
    </div>

    <div class="class-mgmt-layout">
      <el-scrollbar>
        <div class="class-grid">
          <el-card 
            v-for="c in classes" 
            :key="c.id" 
            class="class-card" 
            shadow="hover"
            @click="showClassDetail(c)"
          >
            <div class="card-header">
              <div class="class-info">
                <h3>{{ c.name }}</h3>
                <span class="class-id">ID: {{ c.id }}</span>
              </div>
              <el-tag size="small" :type="c.activeCount > 10 ? 'success' : 'info'">
                {{ c.activeCount }} 正在学习
              </el-tag>
            </div>
            
            <div class="card-content">
              <div class="stat-row">
                <span class="lab">学生人数</span>
                <span class="val">{{ c.count }} 人</span>
              </div>
              <div class="stat-row">
                <span class="lab">平均进度</span>
                <div class="progress-wrap">
                  <el-progress :percentage="c.progress" :show-text="false" />
                  <span class="percent">{{ c.progress }}%</span>
                </div>
              </div>
              <div class="stat-row">
                <span class="lab">负责教师</span>
                <span class="val">{{ c.teacher }}</span>
              </div>
            </div>

            <div class="card-footer">
              <span class="last-active">最近活跃: {{ c.lastActive }}</span>
              <el-button link type="primary" :icon="ArrowRight">管理详情</el-button>
            </div>
          </el-card>
        </div>
      </el-scrollbar>
    </div>

    <!-- Class Detail Dialog -->
    <el-dialog
      v-model="classDetailVisible"
      :title="selectedClass?.name + ' - 班级详情'"
      width="800px"
      destroy-on-close
    >
      <div class="class-detail-body">
        <el-tabs type="border-card">
          <el-tab-pane label="学生名单">
            <el-table :data="students.filter(s => s.class === selectedClass?.name || selectedClass?.name.includes(s.class))" size="small">
              <el-table-column prop="name" label="姓名" width="100" />
              <el-table-column prop="id" label="学号" width="120" />
              <el-table-column prop="duration" label="总学时" />
              <el-table-column prop="views" label="阅读次数" />
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag size="small" :type="row.isOnline ? 'success' : 'info'">
                    {{ row.isOnline ? '在线' : '离线' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120" fixed="right">
                <template #default>
                  <el-button link type="primary">私信</el-button>
                  <el-button link type="warning">提醒</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="班级报告">
            <div class="class-report-empty">
              <el-empty description="报告生成中，请稍后查看" />
            </div>
          </el-tab-pane>
          <el-tab-pane label="设置">
            <el-form label-width="100px" size="small">
              <el-form-item label="班级名称">
                <el-input v-model="selectedClass.name" v-if="selectedClass" />
              </el-form-item>
              <el-form-item label="负责人">
                <el-input v-model="selectedClass.teacher" v-if="selectedClass" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary">保存修改</el-button>
                <el-button type="danger" plain>解散班级</el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Plus, ArrowRight, Download } from '@element-plus/icons-vue'

const classes = ref([
  { 
    id: 'C001', 
    name: '软件2101班', 
    count: 45, 
    progress: 78, 
    activeCount: 12,
    teacher: '王教授',
    lastActive: '10分钟前'
  },
  { 
    id: 'C002', 
    name: '计科2102班', 
    count: 38, 
    progress: 62, 
    activeCount: 5,
    teacher: '张老师',
    lastActive: '1小时前'
  },
  { 
    id: 'C003', 
    name: '人工智能22班', 
    count: 42, 
    progress: 45, 
    activeCount: 8,
    teacher: '李讲师',
    lastActive: '昨天'
  }
])

const students = [
  { id: '2025001', name: '张三', duration: '12h 30m', views: 45, class: '软件2101', isOnline: true },
  { id: '2025002', name: '李四', duration: '10h 15m', views: 32, class: '软件2101', isOnline: false },
  { id: '2025003', name: '王五', duration: '8h 45m', views: 28, class: '计科2102', isOnline: true },
  { id: '2025004', name: '赵六', duration: '6h 20m', views: 15, class: '人工智能22', isOnline: false }
]

const classDetailVisible = ref(false)
const selectedClass = ref<any>(null)

const showClassDetail = (c: any) => {
  selectedClass.value = { ...c }
  classDetailVisible.value = true
}
</script>

<style scoped>
.class-mgmt-container {
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-left { display: flex; align-items: center; }
.title { margin: 0; font-size: 24px; font-weight: 600; }

.stats-summary { display: flex; gap: 40px; }
.summary-item { display: flex; flex-direction: column; gap: 4px; }
.summary-item .label { font-size: 13px; color: #909399; }
.summary-item .value { font-size: 24px; font-weight: bold; color: #262626; }

.class-mgmt-layout {
  flex: 1;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #f0f0f0;
  padding: 24px;
  overflow: hidden;
}

.class-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
  padding-bottom: 20px;
}

.class-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  border-radius: 12px;
}

.class-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.08);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.card-header h3 { margin: 0 0 4px 0; font-size: 18px; }
.class-id { font-size: 12px; color: #bfbfbf; }

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.stat-row .lab { font-size: 13px; color: #8c8c8c; }
.stat-row .val { font-size: 14px; font-weight: 500; }

.progress-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 120px;
}

.progress-wrap .el-progress { flex: 1; }
.progress-wrap .percent { font-size: 12px; color: #409EFF; min-width: 32px; }

.card-footer {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.last-active { font-size: 12px; color: #909399; }

.class-detail-body { padding: 10px 0; }
.class-report-empty { padding: 40px 0; }

.ml-20 { margin-left: 20px; }
</style>