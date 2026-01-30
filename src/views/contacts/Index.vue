<template>
  <div class="contacts-container">
    <div class="page-header">
      <div class="header-info">
        <h2 class="title">联系人管理</h2>
        <span class="subtitle">共 {{ contacts.length }} 位联系人</span>
      </div>
      <div class="header-actions">
        <el-button type="primary" :icon="Plus">新增联系人</el-button>
        <el-button :icon="Download">导出通讯录</el-button>
      </div>
    </div>

    <div class="contacts-layout">
      <!-- Left: Contact List -->
      <div class="contacts-sidebar">
        <div class="sidebar-search">
          <el-input 
            v-model="searchQuery" 
            placeholder="搜索姓名、学号或班级" 
            :prefix-icon="Search"
            clearable 
          />
        </div>
        <div class="sidebar-tabs">
          <div 
            v-for="tab in tabs" 
            :key="tab.id" 
            class="tab-item" 
            :class="{ active: activeTab === tab.id }"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
            <span class="count">{{ getTabCount(tab.id) }}</span>
          </div>
        </div>
        
        <el-scrollbar class="list-scrollbar">
          <div 
            v-for="contact in filteredContacts" 
            :key="contact.id" 
            class="contact-item"
            :class="{ active: selectedContact?.id === contact.id }"
            @click="selectContact(contact)"
          >
            <el-avatar :size="40" :src="contact.avatar" />
            <div class="contact-info">
              <div class="name-row">
                <span class="contact-name">{{ contact.name }}</span>
                <el-tag size="small" :type="contact.role === '教师' ? 'danger' : 'info'" effect="light" round>
                  {{ contact.role }}
                </el-tag>
              </div>
              <div class="contact-meta">{{ contact.id }} · {{ contact.group }}</div>
            </div>
          </div>
          <el-empty v-if="filteredContacts.length === 0" description="无匹配联系人" :image-size="80" />
        </el-scrollbar>
      </div>

      <!-- Right: Contact Profile -->
      <div class="contacts-detail">
        <template v-if="selectedContact">
          <el-scrollbar>
            <div class="profile-header">
              <div class="profile-bg"></div>
              <div class="profile-main">
                <el-avatar :size="100" :src="selectedContact.avatar" class="profile-avatar" />
                <div class="profile-info">
                  <h1 class="p-name">{{ selectedContact.name }}</h1>
                  <p class="p-group">{{ selectedContact.group }} · {{ selectedContact.role }}</p>
                  <div class="p-tags">
                    <el-tag v-for="tag in selectedContact.tags" :key="tag" class="mr-8">{{ tag }}</el-tag>
                  </div>
                </div>
                <div class="profile-actions">
                  <el-button type="primary" :icon="ChatDotRound" @click="handleMessage">发送消息</el-button>
                  <el-button :icon="Share" @click="handleShare">分享讲义</el-button>
                  <el-button :icon="More" circle />
                </div>
              </div>
            </div>

            <div class="profile-body">
              <el-tabs v-model="profileActiveTab">
                <el-tab-pane label="基本资料" name="info">
                  <div class="info-grid">
                    <div class="info-item" v-for="(val, key) in selectedContact.details" :key="key">
                      <label>{{ key }}</label>
                      <span>{{ val }}</span>
                    </div>
                  </div>
                </el-tab-pane>
                <el-tab-pane label="共享历史" name="shared">
                  <el-table :data="sharedHistory" size="small" style="width: 100%">
                    <el-table-column prop="title" label="讲义名称" />
                    <el-table-column prop="time" label="分享时间" width="150" />
                    <el-table-column prop="status" label="交互状态">
                      <template #default="{ row }">
                        <el-tag size="small" :type="row.status === '已读' ? 'success' : 'info'">{{ row.status }}</el-tag>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-tab-pane>
                <el-tab-pane label="学习足迹" name="activity">
                  <el-timeline class="activity-timeline">
                    <el-timeline-item 
                      v-for="(act, idx) in activities" 
                      :key="idx" 
                      :timestamp="act.time"
                      :type="act.type"
                    >
                      {{ act.content }}
                    </el-timeline-item>
                  </el-timeline>
                </el-tab-pane>
              </el-tabs>
            </div>
          </el-scrollbar>
        </template>
        
        <div v-else class="empty-detail">
          <div class="empty-box">
            <el-icon :size="80" color="#E4E7ED"><User /></el-icon>
            <h3>选择联系人以查看详情</h3>
            <p>您可以从左侧列表中点击任何学生或教师</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  Plus, Search, Download, User, ChatDotRound, Share, More, Phone, Message
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const searchQuery = ref('')
const activeTab = ref('all')
const profileActiveTab = ref('info')
const selectedContact = ref<any>(null)

const tabs = [
  { id: 'all', label: '全部' },
  { id: 'student', label: '学生' },
  { id: 'teacher', label: '教师' },
  { id: 'fav', label: '星标' }
]

const contacts = ref([
  {
    id: '2025001',
    name: '张三',
    role: '学生',
    group: '软件2101班',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zhang',
    tags: ['活跃', '优等生', '课代表'],
    details: {
      '学号': '2025001',
      '邮箱': 'zhangsan@university.edu',
      '手机': '138-0000-0001',
      '加入时间': '2021-09-01',
      '备注': 'SpringBoot课程课代表'
    }
  },
  {
    id: '2025002',
    name: '李四',
    role: '学生',
    group: '软件2101班',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Li',
    tags: ['需关注'],
    details: {
      '学号': '2025002',
      '邮箱': 'lisi@university.edu',
      '手机': '138-0000-0002',
      '加入时间': '2021-09-01',
      '备注': '近期出勤率较低'
    }
  },
  {
    id: 'T1001',
    name: '王教授',
    role: '教师',
    group: '计算机学院',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Wang',
    tags: ['资深', '讲师'],
    details: {
      '工号': 'T1001',
      '办公室': '理科楼 402',
      '研究方向': '分布式系统',
      '邮箱': 'wang@university.edu',
      '手机': '139-1111-2222'
    }
  }
])

const filteredContacts = computed(() => {
  let list = contacts.value
  if (activeTab.value === 'student') list = list.filter(c => c.role === '学生')
  if (activeTab.value === 'teacher') list = list.filter(c => c.role === '教师')
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(c => c.name.includes(q) || c.id.includes(q) || c.group.includes(q))
  }
  return list
})

const getTabCount = (id: string) => {
  if (id === 'all') return contacts.value.length
  if (id === 'student') return contacts.value.filter(c => c.role === '学生').length
  if (id === 'teacher') return contacts.value.filter(c => c.role === '教师').length
  return 0
}

const selectContact = (c: any) => {
  selectedContact.value = c
}

const handleMessage = () => {
  router.push('/messages')
}

const handleShare = () => {
  router.push('/share')
}

const sharedHistory = [
  { title: 'SpringBoot核心教程 V2.1', time: '2025-01-20', status: '已读' },
  { title: '微服务架构演进', time: '2025-01-15', status: '未读' }
]

const activities = [
  { time: '2025-01-28 14:20', content: '查看了 SpringBoot 讲义第 3 页', type: 'primary' },
  { time: '2025-01-27 10:00', content: '下载了 JVM 调优实战 PDF', type: 'success' },
  { time: '2025-01-25 16:30', content: '在讲义中添加了 2 条新批注', type: 'warning' }
]

onMounted(() => {
  if (filteredContacts.value.length > 0) {
    selectedContact.value = filteredContacts.value[0]
  }
})
</script>

<style scoped>
.contacts-container {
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

.title { margin: 0; font-size: 24px; font-weight: 600; }
.subtitle { font-size: 14px; color: #909399; }

.contacts-layout {
  flex: 1;
  display: flex;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #f0f0f0;
}

.contacts-sidebar {
  width: 320px;
  border-right: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
}

.sidebar-search { padding: 16px; }
.sidebar-tabs { 
  display: flex; 
  padding: 0 16px 12px; 
  gap: 16px; 
  border-bottom: 1px solid #f9f9f9;
}

.tab-item {
  font-size: 14px;
  color: #8c8c8c;
  cursor: pointer;
  padding-bottom: 8px;
  position: relative;
}

.tab-item.active { color: #409EFF; font-weight: 600; }
.tab-item.active::after {
  content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 2px;
  background: #409EFF;
}

.tab-item .count { font-size: 11px; margin-left: 4px; opacity: 0.6; }

.list-scrollbar { flex: 1; }

.contact-item {
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s;
  border-bottom: 1px solid #fcfcfc;
}

.contact-item:hover { background: #f8f9fb; }
.contact-item.active { background: #f0f7ff; }

.contact-info { flex: 1; min-width: 0; }
.name-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.contact-name { font-weight: 600; font-size: 14px; color: #262626; }
.contact-meta { font-size: 12px; color: #8c8c8c; }

.contacts-detail { flex: 1; display: flex; flex-direction: column; background: #fff; }

.profile-header { position: relative; }
.profile-bg { height: 120px; background: linear-gradient(120deg, #e0c3fc 0%, #8ec5fc 100%); opacity: 0.3; }

.profile-main {
  padding: 0 40px;
  margin-top: -50px;
  display: flex;
  align-items: flex-end;
  gap: 24px;
}

.profile-avatar { border: 4px solid #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }

.profile-info { flex: 1; margin-bottom: 10px; }
.p-name { font-size: 28px; margin: 0 0 8px 0; }
.p-group { font-size: 14px; color: #8c8c8c; margin: 0 0 12px 0; }

.profile-actions { margin-bottom: 15px; display: flex; gap: 12px; }

.profile-body { padding: 32px 40px; }

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  padding: 10px 0;
}

.info-item { display: flex; flex-direction: column; gap: 8px; }
.info-item label { font-size: 13px; color: #8c8c8c; }
.info-item span { font-size: 15px; color: #262626; font-weight: 500; }

.activity-timeline { padding: 20px 5px; }

.empty-detail {
  flex: 1; display: flex; align-items: center; justify-content: center;
  background: #fafafa; color: #bfbfbf;
}
.empty-box { text-align: center; }
.empty-box h3 { margin: 16px 0 8px 0; color: #595959; }

.mr-8 { margin-right: 8px; }
</style>