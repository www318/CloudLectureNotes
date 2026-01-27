<template>
  <div class="teacher-share">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">讲义分享</h2>
      <div class="page-actions">
        <el-button type="primary" size="small" @click="handleRefresh">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <!-- 标签页 -->
    <el-card shadow="hover" class="share-card">
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <!-- 指定分享 -->
        <el-tab-pane label="指定分享" name="specified">
          <div class="share-tab-content">
            <!-- 分享设置 -->
            <div class="share-settings">
              <h3>分享设置</h3>
              <el-form :model="shareForm" label-width="120px" class="share-form">
                <el-form-item label="选择讲义">
                  <el-select
                    v-model="shareForm.lectureId"
                    placeholder="请选择要分享的讲义"
                    class="lecture-select"
                  >
                    <el-option
                      v-for="lecture in availableLectures"
                      :key="lecture.id"
                      :label="lecture.name"
                      :value="lecture.id"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item label="分享方式">
                  <el-radio-group v-model="shareForm.shareMethod">
                    <el-radio label="batch">批量导入</el-radio>
                    <el-radio label="manual">手动勾选</el-radio>
                  </el-radio-group>
                </el-form-item>
                
                <!-- 批量导入 -->
                <div v-if="shareForm.shareMethod === 'batch'" class="batch-import">
                  <el-form-item label="Excel模板">
                    <el-upload
                      class="upload-excel"
                      action="#"
                      :auto-upload="false"
                      :on-change="handleExcelUpload"
                    >
                      <el-button size="small">
                        <el-icon><Upload /></el-icon>
                        上传Excel文件
                      </el-button>
                      <template #tip>
                        <div class="el-upload__tip">
                          支持 .xlsx 格式，包含学号、姓名、班级三列
                          <el-button type="text" size="small" @click="handleDownloadTemplate">
                            下载模板
                          </el-button>
                        </div>
                      </template>
                    </el-upload>
                  </el-form-item>
                </div>
                
                <!-- 手动勾选 -->
                <div v-if="shareForm.shareMethod === 'manual'" class="manual-select">
                  <el-form-item label="选择学生">
                    <el-select
                      v-model="shareForm.studentIds"
                      multiple
                      placeholder="请选择学生"
                      class="student-select"
                      filterable
                    >
                      <el-option
                        v-for="student in students"
                        :key="student.id"
                        :label="`${student.name} (${student.id})`"
                        :value="student.id"
                      />
                    </el-select>
                  </el-form-item>
                </div>
                
                <el-form-item label="分享备注">
                  <el-input
                    v-model="shareForm.remark"
                    type="textarea"
                    placeholder="请输入分享备注"
                    :rows="3"
                  />
                </el-form-item>
                
                <el-form-item label="权限设置">
                  <el-checkbox-group v-model="shareForm.permissions">
                    <el-checkbox label="preview">预览</el-checkbox>
                    <el-checkbox label="download">下载</el-checkbox>
                    <el-checkbox label="annotate">批注</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                
                <el-form-item label="有效期">
                  <el-date-picker
                    v-model="shareForm.expireDate"
                    type="datetime"
                    placeholder="选择有效期"
                    class="date-picker"
                  />
                </el-form-item>
              </el-form>
              
              <div class="form-actions">
                <el-button type="primary" @click="handleShareSubmit">确认分享</el-button>
                <el-button @click="handleReset">重置</el-button>
              </div>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 公开分享 -->
        <el-tab-pane label="公开分享" name="public">
          <div class="share-tab-content">
            <div class="public-share">
              <h3>公开分享设置</h3>
              <el-form :model="publicShareForm" label-width="120px" class="share-form">
                <el-form-item label="选择讲义">
                  <el-select
                    v-model="publicShareForm.lectureId"
                    placeholder="请选择要分享的讲义"
                    class="lecture-select"
                  >
                    <el-option
                      v-for="lecture in availableLectures"
                      :key="lecture.id"
                      :label="lecture.name"
                      :value="lecture.id"
                    />
                  </el-select>
                </el-form-item>
                
                <el-form-item label="分享标题">
                  <el-input
                    v-model="publicShareForm.title"
                    placeholder="请输入分享标题"
                    class="title-input"
                  />
                </el-form-item>
                
                <el-form-item label="分享描述">
                  <el-input
                    v-model="publicShareForm.description"
                    type="textarea"
                    placeholder="请输入分享描述"
                    :rows="3"
                  />
                </el-form-item>
                
                <el-form-item label="权限设置">
                  <el-checkbox-group v-model="publicShareForm.permissions">
                    <el-checkbox label="preview">预览</el-checkbox>
                    <el-checkbox label="download">下载</el-checkbox>
                    <el-checkbox label="annotate">批注</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
                
                <el-form-item label="访问限制">
                  <el-radio-group v-model="publicShareForm.accessLimit">
                    <el-radio label="unlimited">无限制</el-radio>
                    <el-radio label="password">密码访问</el-radio>
                    <el-radio label="verifycode">验证码访问</el-radio>
                  </el-radio-group>
                </el-form-item>
                
                <el-form-item v-if="publicShareForm.accessLimit === 'password'" label="访问密码">
                  <el-input
                    v-model="publicShareForm.password"
                    type="password"
                    placeholder="请输入访问密码"
                    class="password-input"
                  />
                </el-form-item>
                
                <el-form-item label="有效期">
                  <el-date-picker
                    v-model="publicShareForm.expireDate"
                    type="datetime"
                    placeholder="选择有效期"
                    class="date-picker"
                  />
                </el-form-item>
              </el-form>
              
              <div class="form-actions">
                <el-button type="primary" @click="handlePublicShareSubmit">生成分享链接</el-button>
                <el-button @click="handlePublicReset">重置</el-button>
              </div>
              
              <!-- 分享链接 -->
              <div v-if="publicShareUrl" class="share-url">
                <h4>分享链接</h4>
                <el-input
                  v-model="publicShareUrl"
                  readonly
                  class="url-input"
                >
                  <template #append>
                    <el-button size="small" @click="handleCopyUrl">复制</el-button>
                  </template>
                </el-input>
                <div class="url-tips">
                  <el-icon><InfoFilled /></el-icon>
                  链接包含6位随机码，首次访问需要验证码
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        
        <!-- 分享记录 -->
        <el-tab-pane label="分享记录" name="records">
          <div class="share-tab-content">
            <!-- 搜索 -->
            <div class="share-search">
              <el-input
                v-model="shareSearchKeyword"
                placeholder="搜索分享记录"
                prefix-icon="Search"
                size="small"
                class="search-input"
              >
                <template #append>
                  <el-button size="small" @click="handleShareSearch">搜索</el-button>
                </template>
              </el-input>
              <el-select
                v-model="shareStatusFilter"
                placeholder="选择状态"
                size="small"
                class="status-select"
              >
                <el-option label="全部状态" value="" />
                <el-option label="有效" value="active" />
                <el-option label="已过期" value="expired" />
                <el-option label="已取消" value="cancelled" />
              </el-select>
            </div>
            
            <!-- 记录列表 -->
            <el-table
              :data="filteredShareRecords"
              style="width: 100%"
              class="share-records-table"
            >
              <el-table-column prop="id" label="分享ID" width="100" />
              <el-table-column prop="lectureName" label="讲义名称" />
              <el-table-column prop="shareType" label="分享类型" width="120">
                <template #default="scope">
                  <el-tag :type="scope.row.shareType === 'specified' ? 'primary' : 'success'">
                    {{ scope.row.shareType === 'specified' ? '指定分享' : '公开分享' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="shareTime" label="分享时间" width="180" />
              <el-table-column prop="expireTime" label="过期时间" width="180" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="scope">
                  <el-tag
                    :type="{
                      'active': 'success',
                      'expired': 'warning',
                      'cancelled': 'danger'
                    }[scope.row.status]"
                  >
                    {{ {
                      'active': '有效',
                      'expired': '已过期',
                      'cancelled': '已取消'
                    }[scope.row.status] }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="actions" label="操作" width="180">
                <template #default="scope">
                  <div class="action-buttons">
                    <el-button size="small" @click="handleViewDetails(scope.row.id)">
                      查看详情
                    </el-button>
                    <el-button
                      size="small"
                      type="danger"
                      @click="handleCancelShare(scope.row.id)"
                      v-if="scope.row.status === 'active'"
                    >
                      取消分享
                    </el-button>
                  </div>
                </template>
              </el-table-column>
            </el-table>
            
            <!-- 分页 -->
            <div class="pagination">
              <el-pagination
                v-model:current-page="shareCurrentPage"
                v-model:page-size="sharePageSize"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="filteredShareRecords.length"
                @size-change="handleShareSizeChange"
                @current-change="handleShareCurrentChange"
              />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Refresh, Upload, Share, InfoFilled 
} from '@element-plus/icons-vue'
import { useAuthStore } from '../../store/modules/auth'

const router = useRouter()
const authStore = useAuthStore()

// 状态变量
const activeTab = ref('specified')
const shareForm = ref({
  lectureId: '',
  shareMethod: 'batch',
  studentIds: [],
  remark: '',
  permissions: ['preview'],
  expireDate: ''
})
const publicShareForm = ref({
  lectureId: '',
  title: '',
  description: '',
  permissions: ['preview'],
  accessLimit: 'unlimited',
  password: '',
  expireDate: ''
})
const publicShareUrl = ref('')
const shareSearchKeyword = ref('')
const shareStatusFilter = ref('')
const shareCurrentPage = ref(1)
const sharePageSize = ref(10)

// 可用讲义
const availableLectures = ref([
  { id: 1, name: 'SpringBoot核心教程 V2.1' },
  { id: 2, name: '微服务架构设计' },
  { id: 3, name: '数据库优化指南' },
  { id: 4, name: '高等数学上册知识点总结' }
])

// 学生数据
const students = ref([
  { id: '2025001', name: '张三', class: '软工2301' },
  { id: '2025002', name: '李四', class: '软工2301' },
  { id: '2025003', name: '王五', class: '软工2302' },
  { id: '2025004', name: '赵六', class: '软工2302' },
  { id: '2025005', name: '钱七', class: '软工2303' }
])

// 分享记录
const shareRecords = ref([
  {
    id: 'S20260127001',
    lectureName: 'SpringBoot核心教程 V2.1',
    shareType: 'specified',
    shareTime: '2026-01-27 10:30',
    expireTime: '2026-02-27 10:30',
    status: 'active'
  },
  {
    id: 'S20260127002',
    lectureName: '微服务架构设计',
    shareType: 'public',
    shareTime: '2026-01-27 09:15',
    expireTime: '2026-02-27 09:15',
    status: 'active'
  },
  {
    id: 'S20260126001',
    lectureName: '数据库优化指南',
    shareType: 'specified',
    shareTime: '2026-01-26 16:45',
    expireTime: '2026-02-26 16:45',
    status: 'active'
  },
  {
    id: 'S20260125001',
    lectureName: '高等数学上册知识点总结',
    shareType: 'public',
    shareTime: '2026-01-25 14:20',
    expireTime: '2026-01-26 14:20',
    status: 'expired'
  }
])

// 过滤后的分享记录
const filteredShareRecords = computed(() => {
  let result = [...shareRecords.value]
  
  // 搜索
  if (shareSearchKeyword.value) {
    const keyword = shareSearchKeyword.value.toLowerCase()
    result = result.filter(record => 
      record.lectureName.toLowerCase().includes(keyword) ||
      record.id.toLowerCase().includes(keyword)
    )
  }
  
  // 状态过滤
  if (shareStatusFilter.value) {
    result = result.filter(record => record.status === shareStatusFilter.value)
  }
  
  return result
})

// 处理标签页切换
const handleTabClick = (tab) => {
  activeTab.value = tab.props.name
}

// 处理Excel上传
const handleExcelUpload = (file) => {
  console.log('上传Excel文件:', file)
  // 这里可以添加文件解析逻辑
}

// 处理下载模板
const handleDownloadTemplate = () => {
  console.log('下载模板')
  // 这里可以添加模板下载逻辑
}

// 处理分享提交
const handleShareSubmit = () => {
  console.log('确认分享:', shareForm.value)
  // 这里可以添加分享逻辑
}

// 处理重置
const handleReset = () => {
  shareForm.value = {
    lectureId: '',
    shareMethod: 'batch',
    studentIds: [],
    remark: '',
    permissions: ['preview'],
    expireDate: ''
  }
}

// 处理公开分享提交
const handlePublicShareSubmit = () => {
  console.log('生成分享链接:', publicShareForm.value)
  // 模拟生成分享链接
  publicShareUrl.value = `https://xxx.com/s/Ab3x9K`
}

// 处理公开分享重置
const handlePublicReset = () => {
  publicShareForm.value = {
    lectureId: '',
    title: '',
    description: '',
    permissions: ['preview'],
    accessLimit: 'unlimited',
    password: '',
    expireDate: ''
  }
  publicShareUrl.value = ''
}

// 处理复制链接
const handleCopyUrl = () => {
  navigator.clipboard.writeText(publicShareUrl.value)
  console.log('复制链接成功')
}

// 处理分享搜索
const handleShareSearch = () => {
  shareCurrentPage.value = 1
}

// 处理分享记录分页
const handleShareSizeChange = (size) => {
  sharePageSize.value = size
  shareCurrentPage.value = 1
}

const handleShareCurrentChange = (current) => {
  shareCurrentPage.value = current
}

// 处理查看详情
const handleViewDetails = (id) => {
  console.log('查看详情:', id)
}

// 处理取消分享
const handleCancelShare = (id) => {
  console.log('取消分享:', id)
}

// 处理刷新
const handleRefresh = () => {
  console.log('刷新')
}

// 检查登录状态
const checkLoginStatus = () => {
  if (!authStore.isLoggedIn) {
    router.push('/login')
    return false
  }
  return true
}

// 组件挂载
onMounted(() => {
  checkLoginStatus()
})
</script>

<style scoped>
.teacher-share {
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
  align-items: center;
}

/* 分享卡片 */
.share-card {
  margin-bottom: 24px;
}

/* 标签页内容 */
.share-tab-content {
  padding: 20px 0;
}

/* 分享设置 */
.share-settings h3,
.public-share h3 {
  font-size: 18px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 20px;
}

.share-form {
  max-width: 800px;
}

.lecture-select,
.student-select,
.title-input,
.url-input {
  width: 100%;
  max-width: 400px;
}

.batch-import,
.manual-select {
  margin: 15px 0;
}

.form-actions {
  margin-top: 30px;
  display: flex;
  gap: 10px;
}

/* 公开分享 */
.share-url {
  margin-top: 30px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.share-url h4 {
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 500;
}

.url-tips {
  margin-top: 10px;
  font-size: 12px;
  color: #606266;
  display: flex;
  align-items: center;
  gap: 5px;
}

/* 分享记录 */
.share-search {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  align-items: center;
}

.search-input {
  flex: 1;
  max-width: 300px;
}

.status-select {
  width: 150px;
}

.share-records-table {
  margin-bottom: 20px;
}

.action-buttons {
  display: flex;
  gap: 5px;
}

.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .share-search {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .search-input {
    width: 100%;
    max-width: none;
  }
  
  .status-select {
    width: 100%;
  }
  
  .lecture-select,
  .student-select,
  .title-input,
  .url-input {
    width: 100%;
    max-width: none;
  }
  
  .form-actions {
    flex-direction: column;
    gap: 10px;
  }
  
  .form-actions .el-button {
    width: 100%;
  }
}
</style>