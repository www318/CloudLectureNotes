<template>
  <el-container class="student-layout">
    <!-- Header -->
    <el-header class="student-header">
      <div class="header-left">
        <div class="logo" @click="$router.push('/student')">
          <el-icon :size="28" color="#409EFF"><Cloudy /></el-icon>
          <span class="logo-text">云讲义学习平台</span>
        </div>
      </div>

      <el-menu
        mode="horizontal"
        :default-active="activeMenu"
        class="student-nav"
        router
      >
        <el-menu-item index="/student/home">首页</el-menu-item>
        <el-menu-item index="/student/lectures">讲义库</el-menu-item>
        <el-menu-item index="/student/favorites">收藏夹</el-menu-item>
        <el-menu-item index="/student/messages">消息通知</el-menu-item>
        <el-menu-item index="/student/profile">个人中心</el-menu-item>
      </el-menu>

      <div class="header-right">
        <el-popover
          placement="bottom-end"
          :width="320"
          trigger="click"
          popper-class="notification-popover"
        >
          <template #reference>
            <el-badge :value="unreadCount" :hidden="unreadCount === 0" class="notice-badge">
              <el-icon :size="20"><Bell /></el-icon>
            </el-badge>
          </template>
          <div class="popover-header">
            <span>通知消息</span>
            <el-button link type="primary" @click="markAllRead">全部已读</el-button>
          </div>
          <el-scrollbar max-height="400px">
            <div class="notice-list">
              <div v-for="n in notifications" :key="n.id" class="notice-item" @click="$router.push('/student/messages')">
                <div class="notice-icon" :class="n.type">
                  <el-icon><component :is="n.icon" /></el-icon>
                </div>
                <div class="notice-info">
                  <div class="notice-title">{{ n.title }}</div>
                  <div class="notice-time">{{ n.time }}</div>
                </div>
              </div>
            </div>
          </el-scrollbar>
          <div class="popover-footer">
            <el-button block @click="$router.push('/student/messages')">查看全部消息</el-button>
          </div>
        </el-popover>
        <el-divider direction="vertical" />
        <el-dropdown trigger="click">
          <div class="user-profile">
            <el-avatar :size="32" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Student" />
            <span class="user-name">{{ userName }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="$router.push('/student/profile')">个人中心</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container class="main-body">
      <!-- Sidebar -->
      <el-aside width="240px" class="student-sidebar" v-if="showSidebar">
        <div class="sidebar-search">
          <el-input 
            v-model="sideSearch" 
            placeholder="全站检索讲义..." 
            :prefix-icon="Search"
            clearable
          />
        </div>
        
        <div class="sidebar-section">
          <div class="section-title">讲义分类导航</div>
          <el-scrollbar height="400px">
            <el-tree 
              :data="categories" 
              :props="defaultProps" 
              @node-click="handleNodeClick"
              highlight-current
              class="category-tree"
            >
              <template #default="{ node, data }">
                <span class="custom-tree-node">
                  <el-icon v-if="data.icon" class="node-icon"><component :is="data.icon" /></el-icon>
                  <span class="node-label">{{ node.label }}</span>
                </span>
              </template>
            </el-tree>
          </el-scrollbar>
        </div>

        <div class="sidebar-section mt-20">
          <div class="section-title">快捷入口</div>
          <el-menu class="quick-nav" router :default-active="$route.path">
            <el-menu-item index="/student/history">
              <el-icon><Timer /></el-icon>
              <span>最近浏览</span>
            </el-menu-item>
            <el-menu-item index="/student/profile?tab=annotate">
              <el-icon><EditPen /></el-icon>
              <span>我的批注</span>
            </el-menu-item>
            <el-menu-item index="/student/profile?tab=download">
              <el-icon><Download /></el-icon>
              <span>下载中心</span>
            </el-menu-item>
          </el-menu>
        </div>
      </el-aside>

      <!-- Main Content -->
      <el-main class="student-main">
        <div class="content-wrapper">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
        <el-footer class="student-footer">
          <p>© 2026 云讲义学习平台 | <el-button link>帮助中心</el-button> | 技术支持：IT服务部</p>
        </el-footer>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, markRaw, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Cloudy, Bell, ArrowDown, Search, Timer, EditPen, Download,
  Monitor, Management, Notebook, Connection,
  ChatDotRound, Warning, CircleCheck, Document, Trophy, InfoFilled, WarningFilled
} from '@element-plus/icons-vue'
import * as MessageAPI from '@/api/messages'
import * as UserAPI from '@/api/user'

const route = useRoute()
const router = useRouter()
const activeMenu = computed(() => route.path)
const sideSearch = ref('')
const unreadCount = ref(0)
const notifications = ref<any[]>([])
const userName = ref('陈同学')

onMounted(() => {
  fetchNotifications()
  fetchUserInfo()
})

async function fetchNotifications() {
  const res = await MessageAPI.getMessages({ limit: 5 })
  notifications.value = ((res as any[]) || []).map(n => ({
    ...n,
    icon: markRaw(getIconByType(n.type))
  }))
  
  const countRes = await MessageAPI.getUnreadCount()
  unreadCount.value = (countRes as any)?.count || 0
}

function getIconByType(type: string) {
  const iconMap: Record<string, any> = {
    homework: Document,
    grade: Trophy,
    message: ChatDotRound,
    system: InfoFilled,
    warning: WarningFilled
  }
  return iconMap[type] || Bell
}

async function fetchUserInfo() {
  const res = await UserAPI.getUserProfile()
  userName.value = (res as any)?.name || '学生'
}

async function markAllRead() {
  await Promise.all(notifications.value.filter(n => !n.isRead).map(n => MessageAPI.markAsRead(n.id)))
  notifications.value.forEach(n => n.isRead = true)
  unreadCount.value = 0
}

// Only show sidebar on library and home
const showSidebar = computed(() => {
  return ['/student/lectures', '/student/home'].includes(route.path)
})

const categories = shallowRef([
  {
    label: '计算机科学',
    icon: markRaw(Monitor),
    children: [
      { label: '编程语言', children: [{ label: 'Java' }, { label: 'Python' }, { label: 'C++' }] },
      { label: '软件工程', children: [{ label: '架构设计' }, { label: '质量保证' }] },
      { label: '人工智能', children: [{ label: '机器学习' }, { label: '深度学习' }] }
    ]
  },
  {
    label: '经济管理',
    icon: markRaw(Management),
    children: [
      { label: '金融学', children: [{ label: '投资学' }, { label: '货币银行' }] },
      { label: '工商管理', children: [{ label: '人力资源' }, { label: '市场营销' }] }
    ]
  },
  {
    label: '人文社科',
    icon: markRaw(Notebook),
    children: [
      { label: '中国文学', children: [{ label: '古代文学' }, { label: '现当代文学' }] },
      { label: '哲学', children: [{ label: '中外哲学史' }] }
    ]
  },
  {
    label: '理工基础',
    icon: markRaw(Connection),
    children: [
      { label: '高等数学', children: [{ label: '微积分' }, { label: '线性代数' }] },
      { label: '大学物理', children: [{ label: '力学' }, { label: '电磁学' }] }
    ]
  }
])

const defaultProps = {
  children: 'children',
  label: 'label'
}

const handleNodeClick = (data: any) => {
  router.push({ path: '/student/lectures', query: { cat: data.label } })
}

const handleLogout = async () => {
  // await UserAPI.logout()
  localStorage.removeItem('token')
  router.push('/')
}
</script>

<style scoped>
.student-layout {
  height: 100vh;
  background-color: #f5f7f9;
}

.student-header {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #e6e8eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 40px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left .logo {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.logo-text {
  font-size: 18px;
  font-weight: bold;
  color: #2c3e50;
}

.student-nav {
  flex: 1;
  margin: 0 60px;
  border-bottom: none;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.notice-badge { cursor: pointer; }

.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.main-body {
  height: calc(100vh - 60px);
}

.student-sidebar {
  background: #fff;
  border-right: 1px solid #e6e8eb;
  padding: 20px 0;
  display: flex;
  flex-direction: column;
}

.sidebar-search { padding: 0 20px 20px; }

.sidebar-section { padding: 0 20px; }
.section-title {
  font-size: 12px;
  font-weight: bold;
  color: #909399;
  text-transform: uppercase;
  margin-bottom: 12px;
}

.category-tree {
  --el-tree-node-content-height: 36px;
}

.custom-tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.node-icon {
  font-size: 16px;
  color: #409eff;
}

.node-label {
  color: #595959;
}

/* Notification Popover */
.popover-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f2f5;
  font-weight: bold;
}

.notice-list { padding: 8px 0; }
.notice-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s;
}
.notice-item:hover { background: #f8f9fb; }
.notice-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.notice-icon.message { background: #e6f7ff; color: #1890ff; }
.notice-icon.info { background: #f6ffed; color: #52c41a; }
.notice-icon.warning { background: #fff7e6; color: #fa8c16; }

.notice-info { flex: 1; min-width: 0; }
.notice-title { font-size: 13px; color: #262626; line-height: 1.4; margin-bottom: 4px; }
.notice-time { font-size: 11px; color: #bfbfbf; }

.popover-footer {
  padding: 12px 16px;
  border-top: 1px solid #f0f2f5;
}

.quick-nav { border: none; }
.quick-nav :deep(.el-menu-item) {
  height: 40px;
  line-height: 40px;
  border-radius: 6px;
  margin-bottom: 4px;
}
.quick-nav :deep(.el-menu-item.is-active) {
  background-color: #ecf5ff;
}

.student-main {
  padding: 24px 40px;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
}

.content-wrapper { flex: 1; }

.student-footer {
  text-align: center;
  color: #909399;
  font-size: 13px;
  padding: 40px 0 20px;
}

/* Transitions */
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.mt-20 { margin-top: 20px; }
.mr-6 { margin-right: 6px; }
</style>