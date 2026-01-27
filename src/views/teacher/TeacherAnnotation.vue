<template>
  <div class="teacher-annotation">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>✏️ 在线批注</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleUploadDocument">
              <el-icon><Upload /></el-icon>
              上传文档
            </el-button>
            <el-button @click="handleRefresh">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <div class="annotation-content">
        <!-- 文档列表 -->
        <div class="document-list">
          <h3>最近批注文档</h3>
          <el-table :data="recentDocuments" style="width: 100%">
            <el-table-column prop="name" label="文档名称" width="300" />
            <el-table-column prop="student" label="学生" width="120" />
            <el-table-column prop="subject" label="科目" width="100" />
            <el-table-column prop="lastModified" label="最后修改" width="180" />
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button size="small" @click="handleOpenDocument(row)">
                  打开
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 批注工具 -->
        <div class="annotation-tools" v-if="currentDocument">
          <h3>批注工具</h3>
          <div class="toolbars">
            <!-- 选择工具 -->
            <div class="toolbar-section">
              <h4>选择工具</h4>
              <el-radio-group v-model="selectedTool" size="small">
                <el-radio-button label="select">选择</el-radio-button>
                <el-radio-button label="pen">画笔</el-radio-button>
                <el-radio-button label="highlight">高亮</el-radio-button>
                <el-radio-button label="text">文本</el-radio-button>
                <el-radio-button label="eraser">橡皮擦</el-radio-button>
              </el-radio-group>
            </div>

            <!-- 颜色选择 -->
            <div class="toolbar-section">
              <h4>颜色</h4>
              <div class="color-picker">
                <el-color-picker v-model="selectedColor" size="small" />
                <span class="color-value">{{ selectedColor }}</span>
              </div>
            </div>

            <!-- 线条粗细 -->
            <div class="toolbar-section">
              <h4>线条粗细</h4>
              <el-slider v-model="lineWidth" :min="1" :max="10" :step="1" size="small" />
              <span class="line-width-value">{{ lineWidth }}px</span>
            </div>

            <!-- 批注管理 -->
            <div class="toolbar-section">
              <h4>批注管理</h4>
              <el-button size="small" @click="handleAddComment">
                <el-icon><ChatLineRound /></el-icon>
                添加评论
              </el-button>
              <el-button size="small" @click="handleClearAnnotations">
                <el-icon><Delete /></el-icon>
                清除批注
              </el-button>
              <el-button size="small" @click="handleExportDocument">
                <el-icon><Download /></el-icon>
                导出文档
              </el-button>
            </div>
          </div>

          <!-- 文档预览与批注区 -->
          <div class="document-preview">
            <h3>{{ currentDocument.name }}</h3>
            <div class="preview-container">
              <div class="document-content">
                <!-- 这里将集成PDF.js进行文档预览和批注 -->
                <div class="pdf-placeholder">
                  <el-icon class="placeholder-icon"><Document /></el-icon>
                  <div class="placeholder-text">文档预览区域</div>
                  <div class="placeholder-desc">选择文档后将显示预览内容</div>
                </div>
              </div>
              
              <!-- 批注列表 -->
              <div class="comments-sidebar">
                <h4>批注列表</h4>
                <el-list>
                  <el-list-item v-for="comment in documentComments" :key="comment.id">
                    <template #default>
                      <div class="comment-item">
                        <div class="comment-header">
                          <span class="comment-author">{{ comment.author }}</span>
                          <span class="comment-time">{{ comment.time }}</span>
                        </div>
                        <div class="comment-content">{{ comment.content }}</div>
                        <div class="comment-actions">
                          <el-button size="small" type="text" @click="handleReplyComment(comment)">
                            回复
                          </el-button>
                          <el-button size="small" type="text" @click="handleDeleteComment(comment)">
                            删除
                          </el-button>
                        </div>
                      </div>
                    </template>
                  </el-list-item>
                </el-list>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <!-- 上传文档对话框 -->
    <el-dialog
      v-model="uploadDialogVisible"
      title="上传文档"
      width="500px"
    >
      <el-upload
        class="upload-demo"
        action="#"
        :auto-upload="false"
        :on-change="handleFileChange"
        accept=".pdf,.doc,.docx"
      >
        <el-button type="primary">
          <el-icon><Upload /></el-icon>
          选择文件
        </el-button>
        <template #tip>
          <div class="el-upload__tip">
            支持上传 PDF、Word 文档，单个文件不超过 50MB
          </div>
        </template>
      </el-upload>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="uploadDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitUpload">上传</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加评论对话框 -->
    <el-dialog
      v-model="commentDialogVisible"
      title="添加评论"
      width="500px"
    >
      <el-form :model="commentForm" label-width="80px">
        <el-form-item label="评论内容">
          <el-input v-model="commentForm.content" type="textarea" :rows="4" placeholder="请输入评论内容" />
        </el-form-item>
        <el-form-item label="页面位置">
          <el-input v-model="commentForm.position" placeholder="例如：第 3 页" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="commentDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitComment">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { Upload, Refresh, ChatLineRound, Delete, Download, Document } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 状态变量
const uploadDialogVisible = ref(false)
const commentDialogVisible = ref(false)
const currentDocument = ref(null)
const selectedTool = ref('select')
const selectedColor = ref('#ff0000')
const lineWidth = ref(2)
const selectedFile = ref(null)

// 表单数据
const commentForm = reactive({
  content: '',
  position: ''
})

// 最近文档数据
const recentDocuments = ref([
  {
    id: 1,
    name: '高等数学作业1.pdf',
    student: '张三',
    subject: '数学',
    lastModified: '2024-01-27 10:23'
  },
  {
    id: 2,
    name: '英语阅读理解练习.docx',
    student: '李四',
    subject: '英语',
    lastModified: '2024-01-27 09:45'
  },
  {
    id: 3,
    name: '物理实验报告.pdf',
    student: '王五',
    subject: '物理',
    lastModified: '2024-01-27 08:12'
  }
])

// 文档评论数据
const documentComments = ref([
  {
    id: 1,
    author: '李老师',
    time: '2024-01-27 10:23',
    content: '这里的解法很清晰，继续保持！',
    position: '第 2 页'
  },
  {
    id: 2,
    author: '李老师',
    time: '2024-01-27 10:25',
    content: '注意单位换算，这里容易出错',
    position: '第 3 页'
  }
])

// 处理上传文档
const handleUploadDocument = () => {
  uploadDialogVisible.value = true
}

// 处理文件选择
const handleFileChange = (file) => {
  selectedFile.value = file.raw
}

// 处理提交上传
const handleSubmitUpload = () => {
  if (!selectedFile.value) {
    ElMessage.error('请选择文件')
    return
  }
  
  // 模拟上传过程
  ElMessage.success('文档上传成功')
  uploadDialogVisible.value = false
  
  // 添加到最近文档列表
  const newDocument = {
    id: Date.now(),
    name: selectedFile.value.name,
    student: '未知',
    subject: '未知',
    lastModified: new Date().toLocaleString('zh-CN')
  }
  recentDocuments.value.unshift(newDocument)
  currentDocument.value = newDocument
}

// 处理刷新
const handleRefresh = () => {
  ElMessage.success('刷新成功')
}

// 处理打开文档
const handleOpenDocument = (document) => {
  currentDocument.value = document
  ElMessage.success(`文档 ${document.name} 已打开`)
}

// 处理添加评论
const handleAddComment = () => {
  commentDialogVisible.value = true
}

// 处理提交评论
const handleSubmitComment = () => {
  if (!commentForm.content) {
    ElMessage.error('请输入评论内容')
    return
  }
  
  const newComment = {
    id: Date.now(),
    author: '李老师',
    time: new Date().toLocaleString('zh-CN'),
    content: commentForm.content,
    position: commentForm.position || '未知位置'
  }
  
  documentComments.value.push(newComment)
  commentDialogVisible.value = false
  ElMessage.success('评论添加成功')
  
  // 重置表单
  commentForm.content = ''
  commentForm.position = ''
}

// 处理回复评论
const handleReplyComment = (comment) => {
  ElMessage.info('回复评论功能开发中')
}

// 处理删除评论
const handleDeleteComment = (comment) => {
  ElMessageBox.confirm(
    `确定要删除这条评论吗？`,
    '删除评论',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = documentComments.value.findIndex(item => item.id === comment.id)
    if (index > -1) {
      documentComments.value.splice(index, 1)
      ElMessage.success('评论删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 处理清除批注
const handleClearAnnotations = () => {
  ElMessageBox.confirm(
    '确定要清除所有批注吗？此操作不可恢复。',
    '清除批注',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('批注清除成功')
  }).catch(() => {
    // 取消清除
  })
}

// 处理导出文档
const handleExportDocument = () => {
  ElMessage.success('文档导出功能开发中')
}
</script>

<style scoped>
.teacher-annotation {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.annotation-content {
  padding: 20px 0;
}

.document-list {
  margin-bottom: 30px;
}

.annotation-tools {
  margin-top: 30px;
}

.toolbars {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 30px;
  padding: 20px;
  background: #f9f9f9;
  border-radius: 8px;
}

.toolbar-section {
  min-width: 200px;
}

.toolbar-section h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.color-picker {
  display: flex;
  align-items: center;
  gap: 10px;
}

.color-value {
  font-size: 12px;
  color: #666;
}

.line-width-value {
  font-size: 12px;
  color: #666;
  margin-left: 10px;
}

.document-preview {
  margin-top: 30px;
}

.preview-container {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-top: 20px;
}

.document-content {
  background: #f5f7fa;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  min-height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pdf-placeholder {
  text-align: center;
  color: #999;
}

.placeholder-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.placeholder-text {
  font-size: 16px;
  margin-bottom: 8px;
}

.placeholder-desc {
  font-size: 14px;
}

.comments-sidebar {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 20px;
  max-height: 500px;
  overflow-y: auto;
}

.comments-sidebar h4 {
  margin: 0 0 20px 0;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.comment-item {
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.comment-author {
  font-weight: 500;
  font-size: 14px;
}

.comment-time {
  font-size: 12px;
  color: #999;
}

.comment-content {
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 12px;
}

.comment-actions {
  display: flex;
  gap: 10px;
}

@media (max-width: 1200px) {
  .preview-container {
    grid-template-columns: 1fr;
  }
  
  .comments-sidebar {
    max-height: 300px;
  }
}

@media (max-width: 768px) {
  .teacher-annotation {
    padding: 10px;
  }
  
  .toolbars {
    flex-direction: column;
    gap: 15px;
  }
  
  .toolbar-section {
    min-width: 100%;
  }
  
  .document-content {
    min-height: 400px;
  }
}
</style>
