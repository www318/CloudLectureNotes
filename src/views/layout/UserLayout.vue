<template>
  <div class="layout-container">
    <el-container>
      <!-- 侧边栏 -->
      <el-aside width="240px" class="layout-sidebar">
        <div class="sidebar-header">
          <div class="sidebar-logo">
            <span class="logo-text">云讲义</span>
            <span class="logo-subtext">学习中心</span>
          </div>
        </div>
        <el-menu
          :default-active="activeMenu"
          class="layout-menu"
          router
          :unique-opened="true"
          background-color="#ffffff"
          text-color="#606266"
          active-text-color="#722ED1"
          :collapse-transition="false"
        >
          <el-menu-item index="/user/dashboard">
            <el-icon class="menu-icon"><HomeFilled /></el-icon>
            <span class="menu-text">用户首页</span>
          </el-menu-item>
          <el-menu-item index="/user/profile">
            <el-icon class="menu-icon"><UserFilled /></el-icon>
            <span class="menu-text">个人资料</span>
          </el-menu-item>
          <el-menu-item index="/user/courses">
            <el-icon class="menu-icon"><Document /></el-icon>
            <span class="menu-text">我的课程</span>
          </el-menu-item>
          <el-menu-item index="/user/learning-record">
            <el-icon class="menu-icon"><Timer /></el-icon>
            <span class="menu-text">学习记录</span>
          </el-menu-item>
        </el-menu>
        <div class="sidebar-footer">
          <div class="user-avatar">
            <el-avatar :size="40">{{ userInitial }}</el-avatar>
            <div class="user-info">
              <div class="user-name">{{ userName }}</div>
              <div class="user-role">{{ userRole }}</div>
            </div>
          </div>
        </div>
      </el-aside>
      
      <!-- 主内容区域 -->
      <el-container class="layout-main">
        <!-- 顶部导航栏 -->
        <el-header class="layout-header">
          <div class="header-left">
            <div class="header-title">{{ currentPage }}</div>
            <el-breadcrumb separator="/" class="breadcrumb">
              <el-breadcrumb-item :to="{ path: '/user/dashboard' }">首页</el-breadcrumb-item>
              <el-breadcrumb-item>{{ currentPage }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
          <div class="header-right">
            <div class="header-actions">
              <el-button size="small" circle class="action-btn">
                <el-icon><Bell /></el-icon>
              </el-button>
              <el-button size="small" circle class="action-btn">
                <el-icon><Setting /></el-icon>
              </el-button>
              <el-dropdown>
                <el-button size="small" class="user-dropdown-btn">
                  <el-avatar :size="28">{{ userInitial }}</el-avatar>
                  <span class="user-dropdown-name">{{ userName }}</span>
                  <el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="goToProfile">
                      <el-icon><UserFilled /></el-icon>
                      <span>个人资料</span>
                    </el-dropdown-item>
                    <el-dropdown-item @click="goToSettings">
                      <el-icon><Setting /></el-icon>
                      <span>账户设置</span>
                    </el-dropdown-item>
                    <el-dropdown-item divided @click="handleLogout">
                      <el-icon><SwitchButton /></el-icon>
                      <span>退出登录</span>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </el-header>
        
        <!-- 内容区域 -->
        <el-main class="layout-content">
          <router-view v-slot="{ Component }">
            <transition name="fade-slide" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed, onBeforeMount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../store/modules/auth'
import { HomeFilled, UserFilled, Document, Timer, ArrowDown, Bell, Setting, SwitchButton } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// 组件渲染前检查登录状态
onBeforeMount(() => {
  // 检查是否已登录
  if (!authStore.token) {
    router.push('/login')
  }
})

// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 当前页面名称
const currentPage = computed(() => {
  const pageMap = {
    '/user/dashboard': '用户首页',
    '/user/profile': '个人资料',
    '/user/courses': '我的课程',
    '/user/learning-record': '学习记录'
  }
  return pageMap[route.path] || '首页'
})

// 用户名
const userName = computed(() => {
  return authStore.userInfo?.name || '用户'
})

// 用户头像初始化
const userInitial = computed(() => {
  return userName.value.charAt(0).toUpperCase()
})

// 用户角色
const userRole = computed(() => {
  return authStore.userInfo?.role === 'student' ? '学生' : authStore.userInfo?.role === 'teacher' ? '教师' : '用户'
})

// 前往个人资料
const goToProfile = () => {
  router.push('/user/profile')
}

// 前往设置页面
const goToSettings = () => {
  // 这里可以跳转到设置页面，如果有的话
  ElMessage.info('设置功能即将上线')
}

// 退出登录
const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  overflow: hidden;
  background-color: #f5f7fa;
}

/* 侧边栏样式 */
.layout-sidebar {
  background-color: #ffffff;
  border-right: 1px solid #ebeef5;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #ebeef5;
  padding: 0 24px;
}

.sidebar-logo {
  text-align: center;
}

.logo-text {
  font-size: 20px;
  font-weight: 700;
  color: #722ED1;
  display: block;
  margin-bottom: 4px;
}

.logo-subtext {
  font-size: 12px;
  color: #909399;
  display: block;
}

.layout-menu {
  flex: 1;
  margin: 24px 0;
  border-right: none;
}

.menu-icon {
  font-size: 18px;
  margin-right: 12px;
}

.menu-text {
  font-size: 14px;
  font-weight: 500;
}

/* 侧边栏底部用户信息 */
.sidebar-footer {
  padding: 20px;
  border-top: 1px solid #ebeef5;
}

.user-avatar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  font-size: 12px;
  color: #909399;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 主内容区域 */
.layout-main {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏 */
.layout-header {
  height: 80px;
  background-color: #ffffff;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.header-left {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.header-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.breadcrumb {
  font-size: 12px;
}

.header-right {
  display: flex;
  align-items: center;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.action-btn {
  color: #606266;
  transition: all 0.3s ease;
}

.action-btn:hover {
  color: #722ED1;
  background-color: rgba(114, 46, 209, 0.1);
}

.user-dropdown-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #303133;
  background-color: #f5f7fa;
  border: 1px solid #ebeef5;
  transition: all 0.3s ease;
}

.user-dropdown-btn:hover {
  background-color: #ecf5ff;
  border-color: #d9ecff;
  color: #722ED1;
}

.user-dropdown-name {
  font-size: 14px;
  font-weight: 500;
  min-width: 60px;
  text-align: left;
}

/* 内容区域 */
.layout-content {
  flex: 1;
  padding: 32px;
  background-color: #f5f7fa;
  overflow-y: auto;
}

/* 动画效果 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .layout-sidebar {
    width: 200px !important;
  }
  
  .sidebar-header {
    padding: 0 16px;
  }
  
  .logo-text {
    font-size: 18px;
  }
  
  .layout-header {
    padding: 0 16px;
    height: 60px;
  }
  
  .header-title {
    font-size: 16px;
  }
  
  .user-dropdown-name {
    display: none;
  }
  
  .layout-content {
    padding: 16px;
  }
}
</style>