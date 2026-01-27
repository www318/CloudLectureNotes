<template>
  <div class="layout-container">
    <el-container>
      <!-- 侧边栏 -->
      <el-aside width="200px" class="layout-sidebar">
        <div class="sidebar-header">
          <div class="sidebar-logo">云讲义</div>
        </div>
        <el-menu
          :default-active="activeMenu"
          class="layout-menu"
          router
          :unique-opened="true"
        >
          <el-menu-item index="/student/lectures">
            <el-icon><Document /></el-icon>
            <span>讲义库</span>
          </el-menu-item>
          <el-menu-item index="/student/favorites">
            <el-icon><Star /></el-icon>
            <span>我的收藏</span>
          </el-menu-item>
          <el-menu-item index="/student/recent">
            <el-icon><Clock /></el-icon>
            <span>最近浏览</span>
          </el-menu-item>
          <el-menu-item index="/student/profile">
            <el-icon><User /></el-icon>
            <span>个人中心</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      
      <!-- 主内容区域 -->
      <el-container class="layout-main">
        <!-- 顶部导航栏 -->
        <el-header class="layout-header">
          <div class="header-left">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/student/lectures' }">首页</el-breadcrumb-item>
              <el-breadcrumb-item>{{ currentPage }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
          <div class="header-right">
            <el-dropdown>
              <span class="user-info">
                <el-avatar :size="32">{{ userInitial }}</el-avatar>
                <span class="user-name">{{ userName }}</span>
                <el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>
        
        <!-- 内容区域 -->
        <el-main class="layout-content">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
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
import { Document, Star, Clock, User, ArrowDown } from '@element-plus/icons-vue'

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
    '/student/lectures': '讲义库',
    '/student/favorites': '我的收藏',
    '/student/recent': '最近浏览',
    '/student/profile': '个人中心',
    '/student/preview': '讲义预览'
  }
  return pageMap[route.path] || '页面'
})

// 用户名
const userName = computed(() => {
  return authStore.userInfo?.name || '用户'
})

// 用户头像初始化
const userInitial = computed(() => {
  return userName.value.charAt(0).toUpperCase()
})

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
}

.layout-sidebar {
  background-color: #ffffff;
  border-right: 1px solid #ebeef5;
}

.sidebar-header {
  padding: 16px;
  border-bottom: 1px solid #ebeef5;
}

.sidebar-logo {
  font-size: 18px;
  font-weight: bold;
  color: #722ED1;
}

.layout-menu {
  border-right: none;
}

.layout-main {
  background-color: #f5f7fa;
}

.layout-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  background-color: #ffffff;
  border-bottom: 1px solid #ebeef5;
  height: 60px;
}

.header-left {
  flex: 1;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.user-name {
  font-size: 14px;
  color: #303133;
}

.layout-content {
  padding: 24px;
  overflow-y: auto;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .layout-sidebar {
    width: 180px !important;
  }
  
  .layout-content {
    padding: 16px;
  }
  
  .header-left {
    display: none;
  }
}
</style>