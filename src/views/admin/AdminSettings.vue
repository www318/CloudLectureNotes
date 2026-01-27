<template>
  <div class="admin-settings">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>⚙️ 系统设置</span>
        </div>
      </template>

      <el-tabs v-model="activeTab">
        <!-- 存储策略配置 -->
        <el-tab-pane label="💾 存储策略">
          <div class="storage-policy">
            <h3>存储策略管理</h3>
            <el-card class="storage-info-card">
              <div class="storage-stats">
                <div class="stat-item">
                  <div class="stat-label">总容量</div>
                  <div class="stat-value">500TB</div>
                  <div class="stat-detail">已用 425TB | 85%</div>
                  <el-progress :percentage="85" :format="() => '85%'" status="warning" />
                </div>
                <div class="stat-item">
                  <div class="stat-label">教师配额</div>
                  <div class="stat-value">10GB/人</div>
                  <div class="stat-detail">可调整范围：5-50GB</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">回收站保留</div>
                  <div class="stat-value">30天</div>
                  <div class="stat-detail">超期自动清理</div>
                </div>
                <div class="stat-item">
                  <div class="stat-label">冷数据归档</div>
                  <div class="stat-value">90天</div>
                  <div class="stat-detail">未访问讲义自动转低频存储</div>
                </div>
              </div>

              <div class="storage-actions">
                <el-button type="primary" @click="handleAdjustQuota">
                  <el-icon><Setting /></el-icon>
                  调整配额
                </el-button>
                <el-button @click="handleApplyExpansion">
                  <el-icon><Top /></el-icon>
                  申请扩容
                </el-button>
                <el-button @click="handleCleanRecycle">
                  <el-icon><Delete /></el-icon>
                  手动清理回收站
                </el-button>
                <el-button @click="handleViewStorageAnalysis">
                  <el-icon><DataAnalysis /></el-icon>
                  查看存储分析
                </el-button>
              </div>
            </el-card>

            <!-- 扩容申请表单 -->
            <el-card class="expansion-form-card" v-if="showExpansionForm">
              <h4>扩容申请表单</h4>
              <el-form :model="expansionForm" label-width="120px">
                <el-form-item label="申请容量">
                  <el-input-number v-model="expansionForm.capacity" :min="1" :max="1000" :step="1" />
                  <span class="unit">TB</span>
                </el-form-item>
                <el-form-item label="用途说明">
                  <el-input v-model="expansionForm.purpose" type="textarea" :rows="3" placeholder="请详细说明扩容用途" />
                </el-form-item>
                <el-form-item label="附件">
                  <el-upload
                    class="upload-demo"
                    action="#"
                    :auto-upload="false"
                    :on-change="handleFileChange"
                    accept=".pdf,.doc,.docx"
                  >
                    <el-button type="primary">
                      <el-icon><Upload /></el-icon>
                      上传证明文件
                    </el-button>
                  </el-upload>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleSubmitExpansion">提交申请</el-button>
                  <el-button @click="showExpansionForm = false">取消</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </div>
        </el-tab-pane>

        <!-- 安全策略配置 -->
        <el-tab-pane label="🔒 安全策略">
          <div class="security-policy">
            <h3>安全策略矩阵</h3>
            <el-table :data="securityPolicies" style="width: 100%">
              <el-table-column prop="item" label="策略项" width="180" />
              <el-table-column prop="current" label="当前配置" />
              <el-table-column label="操作" width="180">
                <template #default="{ row }">
                  <el-button size="small" @click="handleModifyPolicy(row)">
                    {{ row.action }}
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <!-- IP白名单配置 -->
            <el-card class="ip-whitelist-card" style="margin-top: 20px">
              <template #header>
                <div class="card-header">
                  <span>IP白名单管理</span>
                  <el-button size="small" type="primary" @click="handleAddIP">
                    <el-icon><Plus /></el-icon>
                    添加IP
                  </el-button>
                </div>
              </template>
              <el-table :data="ipWhitelist" style="width: 100%">
                <el-table-column prop="ip" label="IP地址/网段" />
                <el-table-column prop="description" label="描述" />
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="{ row }">
                    <el-tag :type="row.status === '启用' ? 'success' : 'danger'">
                      {{ row.status }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="180">
                  <template #default="{ row }">
                    <el-button size="small" @click="handleToggleIP(row)">
                      {{ row.status === '启用' ? '禁用' : '启用' }}
                    </el-button>
                    <el-button size="small" type="danger" @click="handleDeleteIP(row)">
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </div>
        </el-tab-pane>

        <!-- 通知模板配置 -->
        <el-tab-pane label="📧 通知模板">
          <div class="notification-templates">
            <h3>通知模板管理</h3>
            <el-table :data="notificationTemplates" style="width: 100%">
              <el-table-column prop="name" label="模板名称" width="180" />
              <el-table-column prop="type" label="通知类型" width="120" />
              <el-table-column prop="description" label="描述" />
              <el-table-column label="操作" width="180">
                <template #default="{ row }">
                  <el-button size="small" @click="handleEditTemplate(row)">
                    编辑
                  </el-button>
                  <el-button size="small" @click="handlePreviewTemplate(row)">
                    预览
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 系统参数配置 -->
        <el-tab-pane label="⚙️ 系统参数">
          <div class="system-params">
            <h3>系统参数配置</h3>
            <el-form :model="systemParams" label-width="150px">
              <el-form-item label="系统名称">
                <el-input v-model="systemParams.systemName" />
              </el-form-item>
              <el-form-item label="系统版本">
                <el-input v-model="systemParams.systemVersion" disabled />
              </el-form-item>
              <el-form-item label="最大上传文件大小">
                <el-input-number v-model="systemParams.maxFileSize" :min="1" :max="100" :step="1" />
                <span class="unit">MB</span>
              </el-form-item>
              <el-form-item label="允许的文件类型">
                <el-input v-model="systemParams.allowedFileTypes" placeholder="例如：pdf,doc,docx" />
              </el-form-item>
              <el-form-item label="默认语言">
                <el-select v-model="systemParams.defaultLanguage">
                  <el-option label="简体中文" value="zh-CN" />
                  <el-option label="English" value="en-US" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleSaveSystemParams">保存配置</el-button>
                <el-button @click="handleResetSystemParams">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 调整配额对话框 -->
    <el-dialog
      v-model="quotaDialogVisible"
      title="调整教师配额"
      width="500px"
    >
      <el-form :model="quotaForm" label-width="120px">
        <el-form-item label="教师配额">
          <el-input-number v-model="quotaForm.quota" :min="5" :max="50" :step="1" />
          <span class="unit">GB/人</span>
        </el-form-item>
        <el-form-item label="生效方式">
          <el-radio-group v-model="quotaForm.effectType">
            <el-radio label="立即生效">立即生效</el-radio>
            <el-radio label="下次登录生效">下次登录生效</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="quotaDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitQuota">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 修改安全策略对话框 -->
    <el-dialog
      v-model="policyDialogVisible"
      :title="'修改' + selectedPolicy?.item"
      width="500px"
    >
      <el-form :model="policyForm" label-width="120px">
        <el-form-item label="当前配置">
          <el-input v-model="policyForm.current" />
        </el-form-item>
        <el-form-item label="修改原因">
          <el-input v-model="policyForm.reason" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="policyDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitPolicy">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { Setting, Top, Delete, DataAnalysis, Upload, Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const activeTab = ref('0')
const showExpansionForm = ref(false)
const quotaDialogVisible = ref(false)
const policyDialogVisible = ref(false)

// 扩容申请表单
const expansionForm = reactive({
  capacity: 50,
  purpose: '',
  attachment: null
})

// 配额调整表单
const quotaForm = reactive({
  quota: 10,
  effectType: '立即生效'
})

// 安全策略表单
const policyForm = reactive({
  current: '',
  reason: ''
})

const selectedPolicy = ref(null)

// 存储策略数据
const storageStats = reactive({
  totalCapacity: '500TB',
  usedCapacity: '425TB',
  usagePercentage: 85,
  teacherQuota: '10GB/人',
  recycleBinRetention: '30天',
  coldDataArchive: '90天'
})

// 安全策略数据
const securityPolicies = ref([
  {
    item: '登录安全',
    current: '密码复杂度：强（8位+大小写+数字）',
    action: '修改规则'
  },
  {
    item: '会话管理',
    current: '超时：30分钟',
    action: '调整时长'
  },
  {
    item: '操作审计',
    current: '记录范围：全部敏感操作',
    action: '配置规则'
  },
  {
    item: 'IP白名单',
    current: '校园网段：192.168.0.0/16',
    action: '添加IP'
  },
  {
    item: '敏感操作',
    current: '需短信验证：删除用户/清空数据',
    action: '配置阈值'
  }
])

// IP白名单数据
const ipWhitelist = ref([
  {
    ip: '192.168.0.0/16',
    description: '校园网段',
    status: '启用'
  },
  {
    ip: '10.10.0.0/16',
    description: '内部网络',
    status: '启用'
  }
])

// 通知模板数据
const notificationTemplates = ref([
  {
    name: '教师账号审批',
    type: '系统通知',
    description: '教师账号申请审批通知'
  },
  {
    name: '讲义审核结果',
    type: '系统通知',
    description: '讲义审核通过或驳回通知'
  },
  {
    name: '存储配额预警',
    type: '预警通知',
    description: '存储配额即将用完预警'
  }
])

// 系统参数数据
const systemParams = reactive({
  systemName: '云讲义学习平台',
  systemVersion: 'v2.0.0',
  maxFileSize: 50,
  allowedFileTypes: 'pdf,doc,docx,xls,xlsx,ppt,pptx',
  defaultLanguage: 'zh-CN'
})

// 处理调整配额
const handleAdjustQuota = () => {
  quotaDialogVisible.value = true
}

// 处理申请扩容
const handleApplyExpansion = () => {
  showExpansionForm.value = true
}

// 处理手动清理回收站
const handleCleanRecycle = () => {
  ElMessageBox.confirm(
    '确定要手动清理回收站吗？此操作将永久删除回收站中的所有文件。',
    '清理回收站',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('回收站清理成功')
  }).catch(() => {
    // 取消清理
  })
}

// 处理查看存储分析
const handleViewStorageAnalysis = () => {
  ElMessage.info('存储分析功能开发中')
}

// 处理提交扩容申请
const handleSubmitExpansion = () => {
  if (!expansionForm.purpose) {
    ElMessage.error('请填写用途说明')
    return
  }
  
  ElMessage.success('扩容申请提交成功，需超级管理员审批')
  showExpansionForm.value = false
}

// 处理提交配额调整
const handleSubmitQuota = () => {
  ElMessage.success('教师配额调整成功')
  quotaDialogVisible.value = false
}

// 处理修改安全策略
const handleModifyPolicy = (policy) => {
  selectedPolicy.value = policy
  policyForm.current = policy.current
  policyForm.reason = ''
  policyDialogVisible.value = true
}

// 处理提交安全策略
const handleSubmitPolicy = () => {
  if (!policyForm.reason) {
    ElMessage.error('请填写修改原因')
    return
  }
  
  ElMessage.success('安全策略修改成功')
  policyDialogVisible.value = false
}

// 处理添加IP白名单
const handleAddIP = () => {
  ElMessage.info('添加IP白名单功能开发中')
}

// 处理切换IP状态
const handleToggleIP = (ipItem) => {
  ipItem.status = ipItem.status === '启用' ? '禁用' : '启用'
  ElMessage.success('IP状态切换成功')
}

// 处理删除IP
const handleDeleteIP = (ipItem) => {
  ElMessageBox.confirm(
    `确定要删除IP ${ipItem.ip} 吗？`,
    '删除IP',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = ipWhitelist.value.findIndex(item => item.ip === ipItem.ip)
    if (index > -1) {
      ipWhitelist.value.splice(index, 1)
      ElMessage.success('IP删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 处理编辑通知模板
const handleEditTemplate = (template) => {
  ElMessage.info('编辑通知模板功能开发中')
}

// 处理预览通知模板
const handlePreviewTemplate = (template) => {
  ElMessage.info('预览通知模板功能开发中')
}

// 处理保存系统参数
const handleSaveSystemParams = () => {
  ElMessage.success('系统参数保存成功')
}

// 处理重置系统参数
const handleResetSystemParams = () => {
  Object.assign(systemParams, {
    systemName: '云讲义学习平台',
    systemVersion: 'v2.0.0',
    maxFileSize: 50,
    allowedFileTypes: 'pdf,doc,docx,xls,xlsx,ppt,pptx',
    defaultLanguage: 'zh-CN'
  })
  ElMessage.info('系统参数已重置')
}

// 处理文件上传
const handleFileChange = (file) => {
  expansionForm.attachment = file.raw
}
</script>

<style scoped>
.admin-settings {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.storage-policy,
.security-policy,
.notification-templates,
.system-params {
  padding: 20px 0;
}

.storage-info-card {
  margin-bottom: 20px;
}

.storage-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-item {
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.stat-detail {
  font-size: 12px;
  color: #999;
  margin-bottom: 12px;
}

.storage-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.expansion-form-card {
  margin-top: 20px;
}

.unit {
  margin-left: 10px;
  color: #666;
}

@media (max-width: 768px) {
  .admin-settings {
    padding: 10px;
  }
  
  .storage-stats {
    grid-template-columns: 1fr;
  }
  
  .storage-actions {
    flex-direction: column;
  }
  
  .stat-item {
    text-align: left;
  }
}
</style>
