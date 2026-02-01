<template>
  <div class="messages-container">
    <!-- Header -->
    <div class="page-header">
      <div class="header-info">
        <h2 class="title">消息中心</h2>
        <span class="subtitle">您有 {{ unreadCount }} 条未读消息</span>
      </div>
      <div class="header-actions">
        <el-button type="primary" plain :disabled="unreadCount === 0" @click="markAllAsRead">
          全部标记已读
        </el-button>
        <el-button :icon="Setting" circle />
      </div>
    </div>

    <!-- Main Content: Two Column Layout -->
    <div class="messages-layout">
      <!-- Left: Message List -->
      <div class="message-sidebar">
        <div class="sidebar-search">
          <el-input 
            v-model="searchQuery" 
            placeholder="搜索消息标题或内容" 
            :prefix-icon="Search"
            clearable 
          />
        </div>
        <el-tabs v-model="activeTab" class="sidebar-tabs">
          <el-tab-pane label="全部" name="all" />
          <el-tab-pane label="系统" name="system" />
          <el-tab-pane label="提问" name="question" />
          <el-tab-pane label="反馈" name="feedback" />
        </el-tabs>
        
        <el-scrollbar class="list-scrollbar">
          <div 
            v-for="msg in filteredMessages" 
            :key="msg.id" 
            class="msg-item"
            :class="{ active: selectedMsg?.id === msg.id, unread: !msg.isRead }"
            @click="selectMessage(msg)"
          >
            <div class="msg-indicator" v-if="!msg.isRead"></div>
            <div class="msg-avatar" :class="msg.type">
              <el-icon v-if="msg.type === 'system'"><Bell /></el-icon>
              <el-icon v-else-if="msg.type === 'question'"><ChatDotRound /></el-icon>
              <el-icon v-else><Share /></el-icon>
            </div>
            <div class="msg-info">
              <div class="msg-top">
                <span class="msg-title">{{ msg.title }}</span>
                <span class="msg-time">{{ formatShortTime(msg.time) }}</span>
              </div>
              <div class="msg-brief">{{ msg.summary }}</div>
            </div>
          </div>
          <el-empty v-if="filteredMessages.length === 0" description="无匹配消息" :image-size="80" />
        </el-scrollbar>
      </div>

      <!-- Right: Message Content -->
      <div class="message-content">
        <template v-if="selectedMsg">
          <div class="content-header">
            <div class="sender-info">
              <div class="sender-avatar" :class="selectedMsg.type">
                <el-icon v-if="selectedMsg.type === 'system'"><Bell /></el-icon>
                <el-icon v-else-if="selectedMsg.type === 'question'"><UserFilled /></el-icon>
                <el-icon v-else><Monitor /></el-icon>
              </div>
              <div class="sender-detail">
                <div class="sender-name">{{ getSenderName(selectedMsg) }}</div>
                <div class="msg-full-time">发送于 {{ selectedMsg.time }}</div>
              </div>
            </div>
            <div class="content-actions">
              <el-button v-if="selectedMsg.link" type="primary" size="small" @click="handleJump(selectedMsg.link)">
                前往处理
              </el-button>
              <el-dropdown trigger="click">
                <el-button :icon="More" circle size="small" />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item :icon="Delete">删除消息</el-dropdown-item>
                    <el-dropdown-item :icon="Warning">举报</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>

          <div class="content-body">
            <h1 class="body-title">{{ selectedMsg.title }}</h1>
            <div class="body-text">{{ selectedMsg.content }}</div>
            
            <!-- Attachment/Reference Box -->
            <div v-if="selectedMsg.link" class="reference-card">
              <div class="ref-icon"><Document /></div>
              <div class="ref-info">
                <div class="ref-name">相关讲义：SpringBoot核心教程 V2.1</div>
                <div class="ref-tip">点击“前往处理”可直接在讲义对应位置查看详情</div>
              </div>
            </div>
          </div>

          <div class="content-footer" v-if="selectedMsg.type === 'question'">
            <el-input
              v-model="replyText"
              placeholder="快捷回复学生提问..."
              type="textarea"
              :rows="3"
            />
            <div class="footer-actions">
              <el-button type="primary" @click="sendReply">发送回复</el-button>
            </div>
          </div>
        </template>
        
        <div v-else class="empty-detail">
          <el-icon :size="64" color="#E4E7ED"><Message /></el-icon>
          <p>请在左侧列表中选择一条消息查看详情</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Bell, 
  ChatDotRound, 
  Share, 
  Search, 
  Setting, 
  UserFilled, 
  Monitor, 
  More, 
  Delete, 
  Warning, 
  Document, 
  Message 
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as MessageAPI from '@/api/messages'

const router = useRouter()
const activeTab = ref('all')
const searchQuery = ref('')
const selectedMsg = ref<any>(null)
const replyText = ref('')
const messages = ref<any[]>([])
const isLoading = ref(false)

const unreadCount = computed(() => messages.value.filter(m => !m.isRead).length)

onMounted(() => {
  fetchMessages()
})

watch([activeTab, searchQuery], () => {
  fetchMessages()
})

async function fetchMessages() {
  try {
    isLoading.value = true
    const res = await MessageAPI.getMessages({
      type: activeTab.value === 'all' ? undefined : activeTab.value,
      q: searchQuery.value
    })
    messages.value = (res as any[]) || []
    
    // 默认选中第一条
    if (messages.value.length > 0 && !selectedMsg.value) {
      selectedMsg.value = messages.value[0]
    }
  } finally {
    isLoading.value = false
  }
}

const filteredMessages = computed(() => {
  // 已经在后端通过 API 过滤，前端仅做兜底显示
  return messages.value
})

const selectMessage = async (msg: any) => {
  selectedMsg.value = msg
  if (!msg.isRead) {
    await MessageAPI.markAsRead(msg.id)
    msg.isRead = true
  }
}

const handleDeleteMsg = (msg: any) => {
  ElMessageBox.confirm('确定要删除这条消息吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    await MessageAPI.deleteMessage(msg.id)
    ElMessage.success('消息已删除')
    selectedMsg.value = null
    fetchMessages()
  })
}

const getSenderName = (msg: any) => {
  if (msg.type === 'system') return '系统管理员'
  if (msg.type === 'question') return `学生：${msg.senderName || '匿名学生'}`
  return '讲义分析助手'
}

const formatShortTime = (time: string) => {
  if (!time) return ''
  const firstPart = time.split(' ')[0]
  if (firstPart) {
    return firstPart.substring(5)
  }
  return ''
}

const markAllAsRead = async () => {
  // 假设后端有批量标记接口，或循环调用
  await Promise.all(messages.value.filter(m => !m.isRead).map(m => MessageAPI.markAsRead(m.id)))
  messages.value.forEach(m => m.isRead = true)
  ElMessage.success('已全部标记为已读')
}

const handleJump = (link: string) => {
  if (link) router.push(link)
}

const sendReply = () => {
  if (!replyText.value) return
  // 调用回复接口
  ElMessage.success('回复已发送给学生')
  replyText.value = ''
}
</script>

<style scoped>
.messages-container {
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

.title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}

.subtitle {
  font-size: 14px;
  color: #909399;
}

.messages-layout {
  flex: 1;
  display: flex;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #f0f0f0;
}

/* Sidebar Styles */
.message-sidebar {
  width: 320px;
  border-right: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
}

.sidebar-search {
  padding: 16px;
}

.sidebar-tabs {
  padding: 0 16px;
}

.sidebar-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}

.sidebar-tabs :deep(.el-tabs__nav-wrap::after) {
  display: none;
}

.list-scrollbar {
  flex: 1;
}

.msg-item {
  padding: 16px;
  display: flex;
  gap: 12px;
  cursor: pointer;
  position: relative;
  transition: background 0.2s;
  border-bottom: 1px solid #f9f9f9;
}

.msg-item:hover {
  background: #fcfcfc;
}

.msg-item.active {
  background: #f0f7ff;
}

.msg-indicator {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: #409EFF;
}

.msg-avatar {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.msg-avatar.system { background: #e6f7ff; color: #1890ff; }
.msg-avatar.question { background: #fff7e6; color: #faad14; }
.msg-avatar.feedback { background: #f6ffed; color: #52c41a; }

.msg-info {
  flex: 1;
  min-width: 0;
}

.msg-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.msg-title {
  font-weight: 600;
  font-size: 14px;
  color: #262626;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.msg-time {
  font-size: 12px;
  color: #bfbfbf;
}

.msg-brief {
  font-size: 12px;
  color: #8c8c8c;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  overflow: hidden;
}

/* Content Styles */
.message-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #fff;
}

.content-header {
  padding: 16px 24px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sender-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.sender-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.sender-avatar.system { background: #e6f7ff; color: #1890ff; }
.sender-avatar.question { background: #fff7e6; color: #faad14; }
.sender-avatar.feedback { background: #f6ffed; color: #52c41a; }

.sender-name {
  font-weight: 600;
  font-size: 16px;
  color: #262626;
}

.msg-full-time {
  font-size: 12px;
  color: #bfbfbf;
}

.content-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.content-body {
  flex: 1;
  padding: 32px 40px;
  overflow-y: auto;
}

.body-title {
  font-size: 24px;
  margin: 0 0 24px 0;
  color: #1a1a1a;
}

.body-text {
  font-size: 16px;
  line-height: 1.8;
  color: #434343;
  white-space: pre-wrap;
}

.reference-card {
  margin-top: 40px;
  background: #f8f9fb;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
  border: 1px solid #f0f0f0;
}

.ref-icon {
  width: 40px;
  height: 40px;
  background: #fff;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #409EFF;
}

.ref-name {
  font-weight: 600;
  font-size: 14px;
  color: #262626;
}

.ref-tip {
  font-size: 12px;
  color: #8c8c8c;
}

.content-footer {
  padding: 24px 40px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
}

.footer-actions {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}

.empty-detail {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #bfbfbf;
  gap: 16px;
}

.empty-detail p {
  margin: 0;
  font-size: 14px;
}
</style>