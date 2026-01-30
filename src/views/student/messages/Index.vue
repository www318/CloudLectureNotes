<template>
  <div class="messages-container">
    <!-- Header -->
    <div class="page-header">
      <div class="header-info">
        <h2 class="title">消息提醒</h2>
        <span class="subtitle">您有 {{ unreadCount }} 条新通知</span>
      </div>
      <div class="header-actions">
        <el-button type="primary" plain :disabled="unreadCount === 0" @click="markAllAsRead">
          全部标记已读
        </el-button>
      </div>
    </div>

    <!-- Main Content: Two Column Layout -->
    <div class="messages-layout">
      <!-- Left: Message List -->
      <div class="message-sidebar">
        <div class="sidebar-search">
          <el-input 
            v-model="searchQuery" 
            placeholder="搜索通知" 
            :prefix-icon="Search"
            clearable 
          />
        </div>
        <el-tabs v-model="activeTab" class="sidebar-tabs">
          <el-tab-pane label="全部" name="all" />
          <el-tab-pane label="系统" name="system" />
          <el-tab-pane label="作业" name="homework" />
          <el-tab-pane label="回复" name="reply" />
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
              <el-icon v-else-if="msg.type === 'homework'"><Document /></el-icon>
              <el-icon v-else><ChatDotRound /></el-icon>
            </div>
            <div class="msg-info">
              <div class="msg-top">
                <span class="msg-title">{{ msg.title }}</span>
                <span class="msg-time">{{ formatShortTime(msg.time) }}</span>
              </div>
              <div class="msg-brief">{{ msg.summary }}</div>
            </div>
          </div>
          <el-empty v-if="filteredMessages.length === 0" description="无消息记录" :image-size="80" />
        </el-scrollbar>
      </div>

      <!-- Right: Message Content -->
      <div class="message-content">
        <template v-if="selectedMsg">
          <div class="content-header">
            <div class="sender-info">
              <div class="sender-avatar" :class="selectedMsg.type">
                <el-icon v-if="selectedMsg.type === 'system'"><Bell /></el-icon>
                <el-icon v-else-if="selectedMsg.type === 'homework'"><Collection /></el-icon>
                <el-icon v-else><Avatar /></el-icon>
              </div>
              <div class="sender-detail">
                <div class="sender-name">{{ getSenderName(selectedMsg) }}</div>
                <div class="msg-full-time">{{ selectedMsg.time }}</div>
              </div>
            </div>
            <div class="content-actions">
              <el-button v-if="selectedMsg.link" type="primary" size="small" @click="handleJump(selectedMsg.link)">
                立即前往
              </el-button>
            </div>
          </div>

          <div class="content-body">
            <h1 class="body-title">{{ selectedMsg.title }}</h1>
            <div class="body-text">{{ selectedMsg.content }}</div>
            
            <div v-if="selectedMsg.link" class="reference-card">
              <div class="ref-icon"><Document /></div>
              <div class="ref-info">
                <div class="ref-name">相关讲义：SpringBoot核心教程</div>
                <div class="ref-tip">点击“立即前往”跳转至关联的学习位置</div>
              </div>
            </div>
          </div>
        </template>
        
        <div v-else class="empty-detail">
          <el-icon :size="64" color="#E4E7ED"><Message /></el-icon>
          <p>请选择消息查看内容</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Bell, ChatDotRound, Document, Search, 
  Collection, Avatar, Message 
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const activeTab = ref('all')
const searchQuery = ref('')
const selectedMsg = ref<any>(null)

const messages = ref([
  {
    id: 1,
    type: 'system',
    title: '账户安全提醒',
    summary: '您的账户于今日 10:24 在新设备登录，如非本人操作请及时修改密码。',
    content: '亲爱的同学：\n\n您的账号刚才在新的设备（MacBook Pro / Chrome）上登录成功。如果这是您本人的操作，您可以忽略此提醒。\n\n如果这并非您的操作，请立即前往“个人中心-安全设置”修改登录密码，或联系系统管理员冻结账号。',
    time: '2025-01-28 10:25',
    isRead: false,
    link: '/student/profile'
  },
  {
    id: 2,
    type: 'reply',
    title: '李老师回复了你的问题',
    summary: '关于“SpringBoot自动配置加载顺序”的提问已有回复。',
    content: '陈同学，你好！\n\n关于你提到的 Starter 加载顺序问题，通常 Spring Boot 会按照字母顺序扫描加载。如果你需要显示声明，@AutoConfigureOrder 是有效的，它的值越小优先级越高。\n\n更多细节我已经补充在讲义第 3 页的侧边批注中了，你可以去看看。',
    time: '2025-01-27 15:40',
    isRead: false,
    link: '/student/annotate/1'
  },
  {
    id: 3,
    type: 'homework',
    title: '新课件上传通知',
    summary: '张教授上传了《分布式系统》新课件，请及时预习。',
    content: '各位同学：\n\n下周我们要开始讨论“Raft 一致性算法”，相关的预习讲义已经上传至讲义库。请大家务必在课前完成前 10 页的阅读，并对选票瓜分（Split Vote）逻辑进行思考。',
    time: '2025-01-27 09:00',
    isRead: true,
    link: '/student/lectures'
  }
])

const unreadCount = computed(() => messages.value.filter(m => !m.isRead).length)

const filteredMessages = computed(() => {
  let list = messages.value
  if (activeTab.value !== 'all') {
    list = list.filter(m => m.type === activeTab.value)
  }
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(m => m.title.toLowerCase().includes(q) || m.summary.toLowerCase().includes(q))
  }
  return list
})

const selectMessage = (msg: any) => {
  selectedMsg.value = msg
  msg.isRead = true
}

const getSenderName = (msg: any) => {
  if (msg.type === 'system') return '系统安全中心'
  if (msg.type === 'homework') return '教学办公室'
  return '教师：李老师'
}

const formatShortTime = (time: string) => {
  if (!time) return ''
  const datePart = time.split(' ')[0]
  return datePart ? datePart.substring(5) : ''
}

const markAllAsRead = () => {
  messages.value.forEach(m => m.isRead = true)
  ElMessage.success('已全部标记为已读')
}

const handleJump = (link: string) => {
  if (link) router.push(link)
}

onMounted(() => {
  if (filteredMessages.value.length > 0) {
    selectedMsg.value = filteredMessages.value[0]
  }
})
</script>

<style scoped>
.messages-container {
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
}

.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.title { margin: 0; font-size: 24px; font-weight: bold; }
.subtitle { font-size: 14px; color: #909399; }

.messages-layout { flex: 1; display: flex; background: #fff; border-radius: 20px; overflow: hidden; border: 1px solid #f0f0f0; }

.message-sidebar { width: 320px; border-right: 1px solid #f0f0f0; display: flex; flex-direction: column; }
.sidebar-search { padding: 16px; }
.sidebar-tabs { padding: 0 16px; }
.sidebar-tabs :deep(.el-tabs__header) { margin-bottom: 0; }
.sidebar-tabs :deep(.el-tabs__nav-wrap::after) { display: none; }

.list-scrollbar { flex: 1; }
.msg-item { padding: 16px; display: flex; gap: 12px; cursor: pointer; position: relative; border-bottom: 1px solid #f9f9f9; }
.msg-item:hover { background: #fcfcfc; }
.msg-item.active { background: #f0f7ff; }
.msg-indicator { position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: #409EFF; }

.msg-avatar { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.msg-avatar.system { background: #fff1f0; color: #f5222d; }
.msg-avatar.homework { background: #f0f7ff; color: #1890ff; }
.msg-avatar.reply { background: #f6ffed; color: #52c41a; }

.msg-info { flex: 1; min-width: 0; }
.msg-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.msg-title { font-weight: 600; font-size: 14px; color: #262626; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.msg-time { font-size: 12px; color: #bfbfbf; }
.msg-brief { font-size: 12px; color: #8c8c8c; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 1; overflow: hidden; }

.message-content { flex: 1; display: flex; flex-direction: column; background: #fff; }
.content-header { padding: 16px 24px; border-bottom: 1px solid #f0f0f0; display: flex; justify-content: space-between; align-items: center; }
.sender-info { display: flex; align-items: center; gap: 12px; }
.sender-avatar { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; }
.sender-avatar.system { background: #fff1f0; color: #f5222d; }
.sender-avatar.homework { background: #f0f7ff; color: #1890ff; }
.sender-avatar.reply { background: #f6ffed; color: #52c41a; }

.sender-name { font-weight: 600; font-size: 16px; }
.content-body { flex: 1; padding: 32px 40px; overflow-y: auto; }
.body-title { font-size: 24px; margin: 0 0 24px 0; }
.body-text { font-size: 16px; line-height: 1.8; color: #434343; white-space: pre-wrap; }

.reference-card { margin-top: 40px; background: #f8f9fb; border-radius: 12px; padding: 16px; display: flex; align-items: center; gap: 16px; border: 1px solid #f0f0f0; }
.ref-icon { width: 40px; height: 40px; background: #fff; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #409EFF; }
.ref-name { font-weight: 600; font-size: 14px; }
.ref-tip { font-size: 12px; color: #8c8c8c; }

.empty-detail { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #bfbfbf; gap: 16px; }
</style>