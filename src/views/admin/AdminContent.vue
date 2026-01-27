<template>
  <div class="admin-content">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">内容治理</h2>
      <div class="page-actions">
        <el-button size="small" @click="refreshContent">
          <el-icon><Refresh /></el-icon>
          刷新数据
        </el-button>
      </div>
    </div>
    
    <!-- 标签页切换 -->
    <el-tabs v-model="activeTab" @tab-click="handleTabClick">
      <!-- 讲义审核 -->
      <el-tab-pane label="讲义审核" name="review">
        <div class="tab-content">
          <!-- 审核操作栏 -->
          <div class="review-actions">
            <div class="search-section">
              <el-input
                v-model="reviewSearchQuery"
                placeholder="搜索讲义（标题/教师/院系）"
                prefix-icon="Search"
                size="small"
                class="search-input"
              >
                <template #append>
                  <el-button size="small" @click="searchReviews">搜索</el-button>
                </template>
              </el-input>
            </div>
            <div class="filter-section">
              <el-select v-model="reviewStatusFilter" placeholder="状态" size="small" class="filter-select">
                <el-option label="全部" value="" />
                <el-option label="待审核" value="pending" />
                <el-option label="已通过" value="approved" />
                <el-option label="已驳回" value="rejected" />
                <el-option label="标记违规" value="violation" />
              </el-select>
              <el-select v-model="reviewLevelFilter" placeholder="风险等级" size="small" class="filter-select">
                <el-option label="全部" value="" />
                <el-option label="高危" value="high" />
                <el-option label="中危" value="medium" />
                <el-option label="低危" value="low" />
              </el-select>
            </div>
          </div>
          
          <!-- 审核列表 -->
          <el-card shadow="hover" class="review-card">
            <div class="review-header">
              <h3>
                <el-icon><Document /></el-icon>
                讲义审核（共 {{ filteredReviews.length }} 份）
              </h3>
              <div class="batch-actions">
                <el-checkbox v-model="selectAllReviews" @change="handleSelectAllReviews">全选</el-checkbox>
                <el-button size="small" @click="batchApprove" :disabled="selectedReviews.length === 0">
                  <el-icon><Check /></el-icon>
                  批量通过
                </el-button>
                <el-button size="small" @click="batchReject" :disabled="selectedReviews.length === 0">
                  <el-icon><Close /></el-icon>
                  批量驳回
                </el-button>
              </div>
            </div>
            
            <el-table
              v-loading="loading"
              :data="filteredReviews"
              style="width: 100%"
              @selection-change="handleReviewSelectionChange"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="title" label="讲义标题">
                <template #default="scope">
                  <span class="lecture-title">{{ scope.row.title }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="teacher" label="教师" width="120" />
              <el-table-column prop="department" label="院系" width="150" />
              <el-table-column prop="level" label="风险等级" width="100">
                <template #default="scope">
                  <el-tag :type="getLevelType(scope.row.level)">
                    {{ getLevelText(scope.row.level) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="getStatusType(scope.row.status)">
                    {{ getStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="submitTime" label="提交时间" width="180" />
              <el-table-column label="操作" width="200">
                <template #default="scope">
                  <el-button size="small" @click="viewLectureDetail(scope.row.id)">
                    <el-icon><View /></el-icon>
                    查看
                  </el-button>
                  <el-button size="small" type="primary" @click="approveLecture(scope.row.id)">
                    <el-icon><Check /></el-icon>
                    通过
                  </el-button>
                  <el-button size="small" type="danger" @click="rejectLecture(scope.row.id)">
                    <el-icon><Close /></el-icon>
                    驳回
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination">
              <el-pagination
                v-model:current-page="reviewCurrentPage"
                v-model:page-size="reviewPageSize"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="filteredReviews.length"
                @size-change="handleReviewPageSizeChange"
                @current-change="handleReviewCurrentPageChange"
              />
            </div>
          </el-card>
        </div>
      </el-tab-pane>
      
      <!-- 敏感内容库 -->
      <el-tab-pane label="敏感内容库" name="sensitive">
        <div class="tab-content">
          <!-- 敏感内容库操作栏 -->
          <div class="sensitive-actions">
            <div class="search-section">
              <el-input
                v-model="sensitiveSearchQuery"
                placeholder="搜索敏感词"
                prefix-icon="Search"
                size="small"
                class="search-input"
              >
                <template #append>
                  <el-button size="small" @click="searchSensitive">搜索</el-button>
                </template>
              </el-input>
            </div>
            <div class="action-buttons">
              <el-button size="small" @click="exportSensitive">
                <el-icon><Download /></el-icon>
                导出
              </el-button>
              <el-button size="small" @click="importSensitive">
                <el-icon><Upload /></el-icon>
                导入
              </el-button>
              <el-button size="small" type="primary" @click="addSensitiveWord">
                <el-icon><Plus /></el-icon>
                添加敏感词
              </el-button>
            </div>
          </div>
          
          <!-- 敏感内容库列表 -->
          <el-card shadow="hover" class="sensitive-card">
            <div class="sensitive-header">
              <h3>
                <el-icon><Warning /></el-icon>
                敏感内容库（共 {{ filteredSensitiveWords.length }} 条）
              </h3>
              <div class="filter-section">
                <el-select v-model="sensitiveLevelFilter" placeholder="风险等级" size="small" class="filter-select">
                  <el-option label="全部" value="" />
                  <el-option label="L1（高危）" value="L1" />
                  <el-option label="L2（中危）" value="L2" />
                  <el-option label="L3（低危）" value="L3" />
                </el-select>
              </div>
            </div>
            
            <el-table
              v-loading="loading"
              :data="filteredSensitiveWords"
              style="width: 100%"
              @selection-change="handleSensitiveSelectionChange"
            >
              <el-table-column type="selection" width="55" />
              <el-table-column prop="word" label="敏感词" />
              <el-table-column prop="level" label="风险等级" width="120">
                <template #default="scope">
                  <el-tag :type="getSensitiveLevelType(scope.row.level)">
                    {{ scope.row.level }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="category" label="分类" width="150" />
              <el-table-column prop="description" label="描述" />
              <el-table-column prop="updateTime" label="更新时间" width="180" />
              <el-table-column label="操作" width="150">
                <template #default="scope">
                  <el-button size="small" @click="editSensitiveWord(scope.row.id)">
                    <el-icon><Edit /></el-icon>
                    编辑
                  </el-button>
                  <el-button size="small" type="danger" @click="deleteSensitiveWord(scope.row.id)">
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination">
              <el-pagination
                v-model:current-page="sensitiveCurrentPage"
                v-model:page-size="sensitivePageSize"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="filteredSensitiveWords.length"
                @size-change="handleSensitivePageSizeChange"
                @current-change="handleSensitiveCurrentPageChange"
              />
            </div>
          </el-card>
        </div>
      </el-tab-pane>
      
      <!-- 举报处理 -->
      <el-tab-pane label="举报处理" name="report">
        <div class="tab-content">
          <!-- 举报处理操作栏 -->
          <div class="report-actions">
            <div class="search-section">
              <el-input
                v-model="reportSearchQuery"
                placeholder="搜索举报（标题/举报人）"
                prefix-icon="Search"
                size="small"
                class="search-input"
              >
                <template #append>
                  <el-button size="small" @click="searchReports">搜索</el-button>
                </template>
              </el-input>
            </div>
            <div class="filter-section">
              <el-select v-model="reportStatusFilter" placeholder="状态" size="small" class="filter-select">
                <el-option label="全部" value="" />
                <el-option label="待处理" value="pending" />
                <el-option label="已处理" value="processed" />
                <el-option label="已驳回" value="rejected" />
              </el-select>
            </div>
          </div>
          
          <!-- 举报列表 -->
          <el-card shadow="hover" class="report-card">
            <div class="report-header">
              <h3>
                <el-icon><ChatLineSquare /></el-icon>
                举报处理（共 {{ filteredReports.length }} 条）
              </h3>
            </div>
            
            <el-table
              v-loading="loading"
              :data="filteredReports"
              style="width: 100%"
            >
              <el-table-column prop="id" label="举报ID" width="100" />
              <el-table-column prop="title" label="举报标题" />
              <el-table-column prop="reporter" label="举报人" width="120" />
              <el-table-column prop="reportTime" label="举报时间" width="180" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag :type="getReportStatusType(scope.row.status)">
                    {{ getReportStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150">
                <template #default="scope">
                  <el-button size="small" @click="viewReportDetail(scope.row.id)">
                    <el-icon><View /></el-icon>
                    查看
                  </el-button>
                  <el-button size="small" type="primary" @click="processReport(scope.row.id)">
                    <el-icon><Check /></el-icon>
                    处理
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination">
              <el-pagination
                v-model:current-page="reportCurrentPage"
                v-model:page-size="reportPageSize"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="filteredReports.length"
                @size-change="handleReportPageSizeChange"
                @current-change="handleReportCurrentPageChange"
              />
            </div>
          </el-card>
        </div>
      </el-tab-pane>
      
      <!-- 批注巡查 -->
      <el-tab-pane label="批注巡查" name="annotation">
        <div class="tab-content">
          <!-- 批注巡查操作栏 -->
          <div class="annotation-actions">
            <div class="search-section">
              <el-input
                v-model="annotationSearchQuery"
                placeholder="搜索批注（内容/教师/学生）"
                prefix-icon="Search"
                size="small"
                class="search-input"
              >
                <template #append>
                  <el-button size="small" @click="searchAnnotations">搜索</el-button>
                </template>
              </el-input>
            </div>
            <div class="filter-section">
              <el-select v-model="annotationTypeFilter" placeholder="类型" size="small" class="filter-select">
                <el-option label="全部" value="" />
                <el-option label="教师批注" value="teacher" />
                <el-option label="学生批注" value="student" />
              </el-select>
            </div>
          </div>
          
          <!-- 批注巡查列表 -->
          <el-card shadow="hover" class="annotation-card">
            <div class="annotation-header">
              <h3>
                <el-icon><ChatDotRound /></el-icon>
                批注巡查（共 {{ filteredAnnotations.length }} 条）
              </h3>
            </div>
            
            <el-table
              v-loading="loading"
              :data="filteredAnnotations"
              style="width: 100%"
            >
              <el-table-column prop="id" label="批注ID" width="100" />
              <el-table-column prop="content" label="批注内容" />
              <el-table-column prop="user" label="批注人" width="120" />
              <el-table-column prop="type" label="类型" width="100">
                <template #default="scope">
                  <el-tag :type="scope.row.type === 'teacher' ? 'primary' : 'success'">
                    {{ scope.row.type === 'teacher' ? '教师' : '学生' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="lecture" label="所属讲义" width="200" />
              <el-table-column prop="createTime" label="创建时间" width="180" />
              <el-table-column label="操作" width="150">
                <template #default="scope">
                  <el-button size="small" @click="viewAnnotationDetail(scope.row.id)">
                    <el-icon><View /></el-icon>
                    查看
                  </el-button>
                  <el-button size="small" type="danger" @click="deleteAnnotation(scope.row.id)">
                    <el-icon><Delete /></el-icon>
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination">
              <el-pagination
                v-model:current-page="annotationCurrentPage"
                v-model:page-size="annotationPageSize"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="filteredAnnotations.length"
                @size-change="handleAnnotationPageSizeChange"
                @current-change="handleAnnotationCurrentPageChange"
              />
            </div>
          </el-card>
        </div>
      </el-tab-pane>
    </el-tabs>
    
    <!-- 审核详情模态框 -->
    <el-dialog
      v-model="reviewDetailVisible"
      title="讲义审核详情"
      width="800px"
    >
      <div class="review-detail-content">
        <div class="review-info">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="讲义标题">{{ selectedReview?.title }}</el-descriptions-item>
            <el-descriptions-item label="教师">{{ selectedReview?.teacher }}</el-descriptions-item>
            <el-descriptions-item label="院系">{{ selectedReview?.department }}</el-descriptions-item>
            <el-descriptions-item label="提交时间">{{ selectedReview?.submitTime }}</el-descriptions-item>
            <el-descriptions-item label="风险等级">
              <el-tag :type="getLevelType(selectedReview?.level)">
                {{ getLevelText(selectedReview?.level) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(selectedReview?.status)">
                {{ getStatusText(selectedReview?.status) }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="sensitive-info" v-if="selectedReview?.sensitiveWords && selectedReview.sensitiveWords.length > 0">
          <h4>
            <el-icon><Warning /></el-icon>
            敏感词检测
          </h4>
          <div class="sensitive-words-list">
            <el-tag
              v-for="word in selectedReview.sensitiveWords"
              :key="word"
              type="danger"
              class="sensitive-word-tag"
            >
              {{ word }}
            </el-tag>
          </div>
        </div>
        
        <div class="review-actions">
          <el-button size="small" @click="reviewDetailVisible = false">取消</el-button>
          <el-button size="small" type="success" @click="approveLecture(selectedReview?.id)">
            <el-icon><Check /></el-icon>
            通过
          </el-button>
          <el-button size="small" type="warning" @click="rejectLecture(selectedReview?.id)">
            <el-icon><Close /></el-icon>
            驳回
          </el-button>
          <el-button size="small" type="danger" @click="markAsViolation(selectedReview?.id)">
            <el-icon><Delete /></el-icon>
            标记违规
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  Refresh, Search, Download, Upload, Plus, Edit, Delete,
  Document, Warning, ChatLineSquare, ChatDotRound,
  Check, Close, View
} from '@element-plus/icons-vue'

// 状态变量
const activeTab = ref('review')
const loading = ref(false)

// 审核相关
const reviewSearchQuery = ref('')
const reviewStatusFilter = ref('')
const reviewLevelFilter = ref('')
const selectAllReviews = ref(false)
const selectedReviews = ref([])
const reviewCurrentPage = ref(1)
const reviewPageSize = ref(20)
const reviewDetailVisible = ref(false)
const selectedReview = ref(null)

// 敏感内容库相关
const sensitiveSearchQuery = ref('')
const sensitiveLevelFilter = ref('')
const selectAllSensitive = ref(false)
const selectedSensitive = ref([])
const sensitiveCurrentPage = ref(1)
const sensitivePageSize = ref(20)

// 举报相关
const reportSearchQuery = ref('')
const reportStatusFilter = ref('')
const reportCurrentPage = ref(1)
const reportPageSize = ref(20)

// 批注巡查相关
const annotationSearchQuery = ref('')
const annotationTypeFilter = ref('')
const annotationCurrentPage = ref(1)
const annotationPageSize = ref(20)

// 审核数据
const reviews = ref([
  {
    id: '1',
    title: 'SpringBoot安全实践',
    teacher: '李老师',
    department: '计算机科学与技术学院',
    level: 'high',
    status: 'pending',
    submitTime: '2026-01-27 10:30',
    sensitiveWords: ['破解', '绕过', '漏洞利用']
  },
  {
    id: '2',
    title: '高等数学基础',
    teacher: '王老师',
    department: '数学与统计学院',
    level: 'low',
    status: 'approved',
    submitTime: '2026-01-27 09:15'
  },
  {
    id: '3',
    title: '大学物理实验',
    teacher: '张老师',
    department: '物理学院',
    level: 'medium',
    status: 'rejected',
    submitTime: '2026-01-26 16:45'
  },
  {
    id: '4',
    title: '有机化学原理',
    teacher: '刘老师',
    department: '化学学院',
    level: 'low',
    status: 'violation',
    submitTime: '2026-01-26 14:20',
    sensitiveWords: ['毒品', '实验室事故']
  }
])

// 过滤后的审核数据
const filteredReviews = computed(() => {
  let result = [...reviews.value]
  
  // 搜索过滤
  if (reviewSearchQuery.value) {
    const query = reviewSearchQuery.value.toLowerCase()
    result = result.filter(review => 
      review.title.toLowerCase().includes(query) ||
      review.teacher.toLowerCase().includes(query) ||
      review.department.toLowerCase().includes(query)
    )
  }
  
  // 状态过滤
  if (reviewStatusFilter.value) {
    result = result.filter(review => review.status === reviewStatusFilter.value)
  }
  
  // 风险等级过滤
  if (reviewLevelFilter.value) {
    result = result.filter(review => review.level === reviewLevelFilter.value)
  }
  
  return result
})

// 敏感词数据
const sensitiveWords = ref([
  {
    id: '1',
    word: '赌博',
    level: 'L1',
    category: '涉赌',
    description: '禁止任何形式的赌博内容',
    updateTime: '2026-01-27 10:00'
  },
  {
    id: '2',
    word: '色情',
    level: 'L1',
    category: '涉黄',
    description: '禁止色情相关内容',
    updateTime: '2026-01-27 10:00'
  },
  {
    id: '3',
    word: '暴力',
    level: 'L1',
    category: '暴力',
    description: '禁止暴力相关内容',
    updateTime: '2026-01-27 10:00'
  },
  {
    id: '4',
    word: '毒品',
    level: 'L1',
    category: '涉毒',
    description: '禁止毒品相关内容',
    updateTime: '2026-01-27 10:00'
  },
  {
    id: '5',
    word: '破解',
    level: 'L2',
    category: '技术违规',
    description: '可能涉及非法破解内容',
    updateTime: '2026-01-27 10:00'
  }
])

// 过滤后的敏感词
const filteredSensitiveWords = computed(() => {
  let result = [...sensitiveWords.value]
  
  // 搜索过滤
  if (sensitiveSearchQuery.value) {
    const query = sensitiveSearchQuery.value.toLowerCase()
    result = result.filter(word => 
      word.word.toLowerCase().includes(query) ||
      word.description.toLowerCase().includes(query)
    )
  }
  
  // 风险等级过滤
  if (sensitiveLevelFilter.value) {
    result = result.filter(word => word.level === sensitiveLevelFilter.value)
  }
  
  return result
})

// 举报数据
const reports = ref([
  {
    id: '1',
    title: 'SpringBoot安全实践中包含敏感内容',
    reporter: '学生A',
    reportTime: '2026-01-27 11:30',
    status: 'pending'
  },
  {
    id: '2',
    title: '有机化学原理中包含不当内容',
    reporter: '学生B',
    reportTime: '2026-01-27 10:15',
    status: 'processed'
  },
  {
    id: '3',
    title: '大学物理实验中包含危险操作',
    reporter: '学生C',
    reportTime: '2026-01-26 16:45',
    status: 'rejected'
  }
])

// 过滤后的举报
const filteredReports = computed(() => {
  let result = [...reports.value]
  
  // 搜索过滤
  if (reportSearchQuery.value) {
    const query = reportSearchQuery.value.toLowerCase()
    result = result.filter(report => 
      report.title.toLowerCase().includes(query) ||
      report.reporter.toLowerCase().includes(query)
    )
  }
  
  // 状态过滤
  if (reportStatusFilter.value) {
    result = result.filter(report => report.status === reportStatusFilter.value)
  }
  
  return result
})

// 批注数据
const annotations = ref([
  {
    id: '1',
    content: '这里需要补充更多示例',
    user: '李老师',
    type: 'teacher',
    lecture: 'SpringBoot核心教程',
    createTime: '2026-01-27 10:30'
  },
  {
    id: '2',
    content: '这个概念不太理解',
    user: '学生A',
    type: 'student',
    lecture: 'SpringBoot核心教程',
    createTime: '2026-01-27 09:15'
  },
  {
    id: '3',
    content: '建议添加练习题',
    user: '王老师',
    type: 'teacher',
    lecture: '高等数学基础',
    createTime: '2026-01-26 16:45'
  }
])

// 过滤后的批注
const filteredAnnotations = computed(() => {
  let result = [...annotations.value]
  
  // 搜索过滤
  if (annotationSearchQuery.value) {
    const query = annotationSearchQuery.value.toLowerCase()
    result = result.filter(annotation => 
      annotation.content.toLowerCase().includes(query) ||
      annotation.user.toLowerCase().includes(query) ||
      annotation.lecture.toLowerCase().includes(query)
    )
  }
  
  // 类型过滤
  if (annotationTypeFilter.value) {
    result = result.filter(annotation => annotation.type === annotationTypeFilter.value)
  }
  
  return result
})

// 获取风险等级类型
const getLevelType = (level) => {
  switch (level) {
    case 'high': return 'danger'
    case 'medium': return 'warning'
    case 'low': return 'info'
    default: return 'info'
  }
}

// 获取风险等级文本
const getLevelText = (level) => {
  switch (level) {
    case 'high': return '高危'
    case 'medium': return '中危'
    case 'low': return '低危'
    default: return level
  }
}

// 获取状态类型
const getStatusType = (status) => {
  switch (status) {
    case 'pending': return 'warning'
    case 'approved': return 'success'
    case 'rejected': return 'danger'
    case 'violation': return 'danger'
    case 'processed': return 'success'
    default: return 'info'
  }
}

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case 'pending': return '待审核'
    case 'approved': return '已通过'
    case 'rejected': return '已驳回'
    case 'violation': return '标记违规'
    case 'processed': return '已处理'
    default: return status
  }
}

// 获取敏感词风险等级类型
const getSensitiveLevelType = (level) => {
  switch (level) {
    case 'L1': return 'danger'
    case 'L2': return 'warning'
    case 'L3': return 'info'
    default: return 'info'
  }
}

// 获取举报状态类型
const getReportStatusType = (status) => {
  switch (status) {
    case 'pending': return 'warning'
    case 'processed': return 'success'
    case 'rejected': return 'danger'
    default: return 'info'
  }
}

// 获取举报状态文本
const getReportStatusText = (status) => {
  switch (status) {
    case 'pending': return '待处理'
    case 'processed': return '已处理'
    case 'rejected': return '已驳回'
    default: return status
  }
}

// 处理标签页切换
const handleTabClick = (tab) => {
  activeTab.value = tab.props.name
}

// 刷新内容
const refreshContent = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage({
      message: '数据已刷新',
      type: 'success'
    })
  }, 1000)
}

// 审核相关方法
const searchReviews = () => {
  // 搜索逻辑已在 computed 中处理
}

const viewLectureDetail = (id) => {
  const review = reviews.value.find(r => r.id === id)
  if (review) {
    selectedReview.value = review
    reviewDetailVisible.value = true
  }
}

const approveLecture = (id) => {
  const review = reviews.value.find(r => r.id === id)
  if (review) {
    review.status = 'approved'
    ElMessage({
      message: '讲义已通过审核',
      type: 'success'
    })
    reviewDetailVisible.value = false
  }
}

const rejectLecture = (id) => {
  const review = reviews.value.find(r => r.id === id)
  if (review) {
    review.status = 'rejected'
    ElMessage({
      message: '讲义已驳回',
      type: 'warning'
    })
    reviewDetailVisible.value = false
  }
}

const markAsViolation = (id) => {
  const review = reviews.value.find(r => r.id === id)
  if (review) {
    review.status = 'violation'
    ElMessage({
      message: '讲义已标记为违规',
      type: 'danger'
    })
    reviewDetailVisible.value = false
  }
}

const handleReviewSelectionChange = (selection) => {
  selectedReviews.value = selection.map(item => item.id)
  selectAllReviews.value = selection.length === filteredReviews.value.length
}

const handleSelectAllReviews = (value) => {
  if (value) {
    selectedReviews.value = filteredReviews.value.map(review => review.id)
  } else {
    selectedReviews.value = []
  }
}

const batchApprove = () => {
  if (selectedReviews.value.length === 0) return
  
  reviews.value = reviews.value.map(review => {
    if (selectedReviews.value.includes(review.id)) {
      return { ...review, status: 'approved' }
    }
    return review
  })
  
  ElMessage({
    message: `已批量通过 ${selectedReviews.value.length} 份讲义`,
    type: 'success'
  })
  
  selectedReviews.value = []
  selectAllReviews.value = false
}

const batchReject = () => {
  if (selectedReviews.value.length === 0) return
  
  reviews.value = reviews.value.map(review => {
    if (selectedReviews.value.includes(review.id)) {
      return { ...review, status: 'rejected' }
    }
    return review
  })
  
  ElMessage({
    message: `已批量驳回 ${selectedReviews.value.length} 份讲义`,
    type: 'warning'
  })
  
  selectedReviews.value = []
  selectAllReviews.value = false
}

const handleReviewPageSizeChange = (size) => {
  reviewPageSize.value = size
}

const handleReviewCurrentPageChange = (current) => {
  reviewCurrentPage.value = current
}

// 敏感内容库相关方法
const searchSensitive = () => {
  // 搜索逻辑已在 computed 中处理
}

const exportSensitive = () => {
  ElMessage({
    message: '敏感内容库导出功能已触发',
    type: 'info'
  })
}

const importSensitive = () => {
  ElMessage({
    message: '敏感内容库导入功能已触发',
    type: 'info'
  })
}

const addSensitiveWord = () => {
  ElMessage({
    message: '添加敏感词功能已触发',
    type: 'info'
  })
}

const editSensitiveWord = (id) => {
  ElMessage({
    message: `编辑敏感词 ID: ${id}`,
    type: 'info'
  })
}

const deleteSensitiveWord = (id) => {
  sensitiveWords.value = sensitiveWords.value.filter(word => word.id !== id)
  ElMessage({
    message: '敏感词已删除',
    type: 'success'
  })
}

const handleSensitiveSelectionChange = (selection) => {
  selectedSensitive.value = selection.map(item => item.id)
  selectAllSensitive.value = selection.length === filteredSensitiveWords.value.length
}

const handleSelectAllSensitive = (value) => {
  if (value) {
    selectedSensitive.value = filteredSensitiveWords.value.map(word => word.id)
  } else {
    selectedSensitive.value = []
  }
}

const handleSensitivePageSizeChange = (size) => {
  sensitivePageSize.value = size
}

const handleSensitiveCurrentPageChange = (current) => {
  sensitiveCurrentPage.value = current
}

// 举报相关方法
const searchReports = () => {
  // 搜索逻辑已在 computed 中处理
}

const viewReportDetail = (id) => {
  ElMessage({
    message: `查看举报详情 ID: ${id}`,
    type: 'info'
  })
}

const processReport = (id) => {
  const report = reports.value.find(r => r.id === id)
  if (report) {
    report.status = 'processed'
    ElMessage({
      message: '举报已处理',
      type: 'success'
    })
  }
}

const handleReportPageSizeChange = (size) => {
  reportPageSize.value = size
}

const handleReportCurrentPageChange = (current) => {
  reportCurrentPage.value = current
}

// 批注巡查相关方法
const searchAnnotations = () => {
  // 搜索逻辑已在 computed 中处理
}

const viewAnnotationDetail = (id) => {
  ElMessage({
    message: `查看批注详情 ID: ${id}`,
    type: 'info'
  })
}

const deleteAnnotation = (id) => {
  annotations.value = annotations.value.filter(a => a.id !== id)
  ElMessage({
    message: '批注已删除',
    type: 'success'
  })
}

const handleAnnotationPageSizeChange = (size) => {
  annotationPageSize.value = size
}

const handleAnnotationCurrentPageChange = (current) => {
  annotationCurrentPage.value = current
}

// 组件挂载
onMounted(() => {
  // 初始化数据
})
</script>

<style scoped>
.admin-content {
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

/* 审核操作栏 */
.review-actions {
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

.filter-section {
  display: flex;
  gap: 15px;
  align-items: center;
}

.filter-select {
  min-width: 150px;
}

/* 敏感内容库操作栏 */
.sensitive-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

/* 举报处理操作栏 */
.report-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

/* 批注巡查操作栏 */
.annotation-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

/* 审核卡片 */
.review-card {
  margin-bottom: 24px;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.review-header h3 {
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

/* 敏感内容库卡片 */
.sensitive-card {
  margin-bottom: 24px;
}

.sensitive-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.sensitive-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 举报卡片 */
.report-card {
  margin-bottom: 24px;
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.report-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 批注卡片 */
.annotation-card {
  margin-bottom: 24px;
}

.annotation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.annotation-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 分页 */
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 审核详情模态框 */
.review-detail-content {
  padding: 20px 0;
}

.review-info {
  margin-bottom: 20px;
}

.sensitive-info {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #fef0f0;
  border: 1px solid #ffccc7;
  border-radius: 8px;
}

.sensitive-info h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
}

.sensitive-words-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.sensitive-word-tag {
  margin-bottom: 5px;
}

.review-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .review-actions,
  .sensitive-actions,
  .report-actions,
  .annotation-actions {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .search-section {
    width: 100%;
    min-width: 100%;
  }
  
  .filter-section {
    width: 100%;
    flex-wrap: wrap;
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .filter-select {
    width: 100%;
    min-width: 100%;
  }
  
  .review-header,
  .sensitive-header,
  .report-header,
  .annotation-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>