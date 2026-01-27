<template>
  <div class="layout-container">
    <!-- 顶部导航栏 -->
    <div class="top-nav">
      <div class="nav-left">
        <div class="logo">
          <span class="logo-text">云讲义学习平台</span>
        </div>
        <div class="nav-buttons">
          <el-button 
            :type="activeNav === 'dashboard' ? 'primary' : 'default'" 
            size="small"
            @click="navigateTo('/teacher/dashboard')"
            :class="{ 'active-nav': activeNav === 'dashboard' }"
          >
            首页仪表盘
          </el-button>
          <el-button 
            :type="activeNav === 'lectures' ? 'primary' : 'default'" 
            size="small"
            @click="navigateTo('/teacher/lectures')"
            :class="{ 'active-nav': activeNav === 'lectures' }"
          >
            我的讲义
          </el-button>
          <el-button 
            :type="activeNav === 'share' ? 'primary' : 'default'" 
            size="small"
            @click="navigateTo('/teacher/share')"
            :class="{ 'active-nav': activeNav === 'share' }"
          >
            讲义分享
          </el-button>
          <el-button 
            :type="activeNav === 'analytics' ? 'primary' : 'default'" 
            size="small"
            @click="navigateTo('/teacher/analytics')"
            :class="{ 'active-nav': activeNav === 'analytics' }"
          >
            学生数据
          </el-button>
          <el-button 
            :type="activeNav === 'profile' ? 'primary' : 'default'" 
            size="small"
            @click="navigateTo('/teacher/profile')"
            :class="{ 'active-nav': activeNav === 'profile' }"
          >
            个人中心
          </el-button>
        </div>
      </div>
      <div class="nav-right">
        <el-dropdown>
          <el-button size="small" circle>
            <el-icon><Bell /></el-icon>
            <span v-if="notificationCount > 0" class="notification-badge">{{ notificationCount > 99 ? '99+' : notificationCount }}</span>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="notification in recentNotifications" :key="notification.id">
                <div class="notification-item">
                  <div class="notification-title">{{ notification.title }}</div>
                  <div class="notification-time">{{ notification.time }}</div>
                </div>
              </el-dropdown-item>
              <el-dropdown-item divided>查看全部通知</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-dropdown>
          <div class="user-info">
            <el-avatar :size="32">{{ userInitial }}</el-avatar>
            <span class="user-name">{{ userName }}</span>
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>个人中心</el-dropdown-item>
              <el-dropdown-item>系统设置</el-dropdown-item>
              <el-dropdown-item divided>切换角色</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
    
    <!-- 主要内容区 -->
    <div class="main-content-wrapper">
      <!-- 左侧侧边栏 -->
      <div class="sidebar">
        <div class="sidebar-header">
          <el-button 
            circle 
            size="small"
            @click="toggleSidebar"
          >
            <el-icon><Menu /></el-icon>
          </el-button>
          <span class="sidebar-title">快速导航</span>
        </div>
        <el-menu
          :default-active="activeMenu"
          class="sidebar-menu"
          router
          :unique-opened="true"
        >
          <!-- 我的讲义 -->
          <el-sub-menu index="lectures">
            <template #title>
              <el-icon><Document /></el-icon>
              <span>我的讲义</span>
            </template>
            <el-menu-item index="/teacher/lectures">全部讲义</el-menu-item>
            <el-menu-item index="/teacher/lectures/published">已发布</el-menu-item>
            <el-menu-item index="/teacher/lectures/unshared">未分享</el-menu-item>
            <el-menu-item index="/teacher/recycle">
              <el-icon><Delete /></el-icon>
              <span>回收站</span>
            </el-menu-item>
          </el-sub-menu>
          
          <!-- 讲义分享 -->
          <el-sub-menu index="share">
            <template #title>
              <el-icon><Share /></el-icon>
              <span>讲义分享</span>
            </template>
            <el-menu-item index="/teacher/share/specified">指定分享</el-menu-item>
            <el-menu-item index="/teacher/share/public">公开分享</el-menu-item>
            <el-menu-item index="/teacher/share/records">分享记录</el-menu-item>
          </el-sub-menu>
          
          <!-- 学生数据 -->
          <el-sub-menu index="analytics">
            <template #title>
              <el-icon><DataAnalysis /></el-icon>
              <span>学生数据</span>
            </template>
            <el-menu-item index="/teacher/analytics/track">学习轨迹</el-menu-item>
            <el-menu-item index="/teacher/analytics/ranking">活跃度排行</el-menu-item>
            <el-menu-item index="/teacher/analytics/export">数据导出</el-menu-item>
          </el-sub-menu>
          
          <!-- 个人工具 -->
          <el-sub-menu index="tools">
            <template #title>
              <el-icon><Tools /></el-icon>
              <span>个人工具</span>
            </template>
            <el-menu-item index="/teacher/annotations">我的批注</el-menu-item>
            <el-menu-item index="/teacher/favorites">收藏夹</el-menu-item>
            <el-menu-item index="/teacher/history">浏览历史</el-menu-item>
          </el-sub-menu>
        </el-menu>
        
        <!-- 存储空间 -->
        <div class="storage-info">
          <div class="storage-header">
            <el-icon><Monitor /></el-icon>
            <span>存储空间</span>
          </div>
          <div class="storage-details">
            <div class="storage-text">
              已用 {{ usedStorage }}GB / {{ totalStorage }}GB ({{ storagePercentage }}%)
            </div>
            <div class="storage-bar">
              <div 
                class="storage-progress" 
                :style="{ width: storagePercentage + '%' }"
              ></div>
            </div>
            <el-button size="small" type="primary" plain class="upgrade-btn">
              申请扩容
            </el-button>
          </div>
        </div>
      </div>
      
      <!-- 右侧内容区 -->
      <div class="content-area">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeMount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../store/modules/auth'
import { 
  Bell, Menu, Document, Share, DataAnalysis, 
  Tools, Monitor, Delete, ArrowDown 
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// 侧边栏状态
const sidebarCollapsed = ref(false)

// 通知数据
const notificationCount = ref(5)
const recentNotifications = ref([
  { id: 1, title: '学生张三提交了作业', time: '10分钟前' },
  { id: 2, title: '讲义《SpringBoot核心教程》已被查看', time: '1小时前' },
  { id: 3, title: '系统通知：存储空间即将用完', time: '2小时前' },
  { id: 4, title: '学生李四请求分享讲义', time: '3小时前' },
  { id: 5, title: '作业批改完成提醒', time: '4小时前' }
])

// 存储数据
const usedStorage = ref(2.8)
const totalStorage = ref(10)
const storagePercentage = computed(() => {
  return Math.round((usedStorage.value / totalStorage.value) * 100)
})

// 当前激活的导航
const activeNav = computed(() => {
  const path = route.path
  if (path.includes('dashboard')) return 'dashboard'
  if (path.includes('lectures')) return 'lectures'
  if (path.includes('share')) return 'share'
  if (path.includes('analytics')) return 'analytics'
  if (path.includes('profile')) return 'profile'
  return 'dashboard'
})

// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 用户名
const userName = computed(() => {
  return authStore.userInfo?.name || '教师'
})

// 用户头像初始化
const userInitial = computed(() => {
  return userName.value.charAt(0).toUpperCase()
})

// 导航到指定页面
const navigateTo = (path) => {
  router.push(path)
}

// 切换侧边栏
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

// 退出登录
const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

// 组件渲染前检查登录状态
onBeforeMount(() => {
  // 检查是否已登录
  if (!authStore.token) {
    router.push('/login')
  }
})
</script>

<style scoped>
.layout-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 顶部导航栏 */
.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
  background-color: #fff;
  border-bottom: 1px solid #ebeef5;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 30px;
}

.logo {
  font-size: 20px;
  font-weight: bold;
  color: #1A73E8;
}

.logo-text {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.nav-buttons {
  display: flex;
  gap: 2px;
}

.active-nav {
  position: relative;
}

.active-nav::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #1A73E8;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.notification-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background-color: #f56c6c;
  color: white;
  font-size: 10px;
  min-width: 16px;
  height: 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 10px;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

/* 主要内容区 */
.main-content-wrapper {
  display: flex;
  flex: 1;
  margin-top: 60px;
  overflow: hidden;
}

/* 左侧侧边栏 */
.sidebar {
  width: 220px;
  background-color: #f5f7fa;
  border-right: 1px solid #ebeef5;
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
}

.sidebar.collapsed {
  width: 60px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  padding: 0 20px 20px;
  border-bottom: 1px solid #ebeef5;
  gap: 10px;
}

.sidebar-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.sidebar-menu {
  flex: 1;
  padding: 20px 0;
}

/* 存储空间 */
.storage-info {
  padding: 20px;
  border-top: 1px solid #ebeef5;
}

.storage-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.storage-text {
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
}

.storage-bar {
  width: 100%;
  height: 6px;
  background-color: #ebeef5;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 12px;
}

.storage-progress {
  height: 100%;
  background-color: #1A73E8;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.upgrade-btn {
  width: 100%;
  font-size: 12px;
}

/* 右侧内容区 */
.content-area {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #fafafa;
}

/* 动画效果 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .sidebar {
    width: 180px;
  }
  
  .nav-buttons {
    gap: 1px;
  }
  
  .el-button {
    font-size: 12px;
  }
}

@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: -220px;
    top: 60px;
    bottom: 0;
    z-index: 999;
    transition: left 0.3s ease;
  }
  
  .sidebar.open {
    left: 0;
  }
  
  .nav-buttons {
    display: none;
  }
  
  .content-area {
    padding: 16px;
  }
}
</style>