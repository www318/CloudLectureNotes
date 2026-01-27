<template>
  <header class="app-header">
    <!-- 左侧区域 -->
    <div class="header-left">
      <el-button
        type="text"
        icon="Menu"
        size="large"
        @click="toggleSidebar"
        class="sidebar-toggle"
      />
      <div class="logo">
        <h1>云讲义平台</h1>
      </div>
    </div>
    
    <!-- 中间区域（面包屑） -->
    <div class="header-center">
      <Breadcrumb />
    </div>
    
    <!-- 右侧区域 -->
    <div class="header-right">
      <!-- 搜索框 -->
      <div class="search-box">
        <el-input
          v-model="searchQuery"
          placeholder="搜索"
          prefix-icon="Search"
          size="small"
          @input="handleSearch"
        />
      </div>
      
      <!-- 通知中心 -->
      <el-dropdown trigger="click">
        <el-button type="text" icon="Bell" size="large">
          <el-badge :value="notificationCount" :hidden="notificationCount === 0" />
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <div class="dropdown-header">
              <h3>通知中心</h3>
              <el-button type="text" size="small" @click="markAllRead">全部已读</el-button>
            </div>
            <el-dropdown-item
              v-for="notification in notifications"
              :key="notification.id"
              class="notification-item"
              @click="handleNotificationClick(notification)"
            >
              <div class="notification-content">
                <h4>{{ notification.title }}</h4>
                <p>{{ notification.message }}</p>
                <span class="notification-time">{{ notification.time }}</span>
              </div>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      
      <!-- 主题切换 -->
      <el-button
        type="text"
        :icon="isDarkMode ? 'Sunny' : 'Moon'"
        size="large"
        @click="toggleTheme"
      />
      
      <!-- 用户菜单 -->
      <el-dropdown trigger="click">
        <div class="user-info">
          <el-avatar :src="userAvatar" size="medium" :icon="User" />
          <span class="user-name">{{ userName }}</span>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="handleProfile">
              <el-icon><User /></el-icon>
              个人中心
            </el-dropdown-item>
            <el-dropdown-item @click="handleSettings">
              <el-icon><Setting /></el-icon>
              设置
            </el-dropdown-item>
            <el-dropdown-item divided @click="handleLogout">
              <el-icon><CircleClose /></el-icon>
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '../../store/modules/app'
import { useAuthStore } from '../../store/modules/auth'
import Breadcrumb from './Breadcrumb.vue'

const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

// 搜索查询
const searchQuery = ref('')

// 通知数据
const notificationCount = ref(3)
const notifications = ref([
  { id: 1, title: '新消息', message: '您有一条新的讲义评论', time: '2分钟前' },
  { id: 2, title: '系统通知', message: '系统将于今晚进行维护', time: '1小时前' },
  { id: 3, title: '课程更新', message: '您的课程已更新', time: '3小时前' }
])

// 用户信息
const userName = ref('张老师')
const userAvatar = ref('')

// 计算属性
const isDarkMode = appStore.isDarkMode

// 方法
const toggleSidebar = () => {
  appStore.toggleSidebar()
}

const toggleTheme = () => {
  appStore.toggleTheme()
}

const handleSearch = (query) => {
  console.log('搜索:', query)
  // 可以在这里添加搜索逻辑
}

const markAllRead = () => {
  notificationCount.value = 0
}

const handleNotificationClick = (notification) => {
  console.log('点击通知:', notification)
}

const handleProfile = () => {
  router.push('/profile')
}

const handleSettings = () => {
  console.log('打开设置')
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 60px;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

/* 左侧区域 */
.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sidebar-toggle {
  font-size: 20px;
}

.logo h1 {
  font-size: 20px;
  font-weight: bold;
  margin: 0;
  color: var(--el-color-primary);
}

/* 中间区域 */
.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

/* 右侧区域 */
.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-box {
  width: 200px;
}

/* 通知样式 */
.notification-item {
  padding: 12px 16px;
}

.notification-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.notification-content h4 {
  margin: 0;
  font-size: 14px;
  font-weight: bold;
}

.notification-content p {
  margin: 0;
  font-size: 13px;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.notification-time {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
}

.dropdown-header h3 {
  margin: 0;
  font-size: 14px;
}

/* 用户信息样式 */
.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-center {
    display: none;
  }
  
  .search-box {
    width: 150px;
  }
  
  .logo h1 {
    font-size: 16px;
  }
}
</style>