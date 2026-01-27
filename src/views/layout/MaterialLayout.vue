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
          <el-menu-item index="/material/list">
            <el-icon><Document /></el-icon>
            <span>资料列表</span>
          </el-menu-item>
          <el-menu-item index="/material/manage">
            <el-icon><Setting /></el-icon>
            <span>资料管理</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      
      <!-- 主内容区域 -->
      <el-container class="layout-main">
        <!-- 顶部导航栏 -->
        <el-header class="layout-header">
          <div class="header-left">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/material/list' }">首页</el-breadcrumb-item>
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
import { Document, Setting, ArrowDown } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 当前页面名称
const currentPage = computed(() => {
  const pageMap = {
    '/material/list': '资料列表',
    '/material/manage': '资料管理'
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
  overflow: hidden;
}

.layout-sidebar {
  background-color: #f0f2f5;
  border-right: 1px solid #e8e8e8;
}

.sidebar-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #e8e8e8;
}

.sidebar-logo {
  font-size: 18px;
  font-weight: 600;
  color: #1890ff;
}

.layout-menu {
  margin-top: 20px;
}

.layout-main {
  height: 100vh;
}

.layout-header {
  height: 60px;
  background-color: white;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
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
  cursor: pointer;
}

.user-name {
  margin-left: 10px;
  margin-right: 5px;
}

.layout-content {
  padding: 20px;
  background-color: #f9f9f9;
  overflow-y: auto;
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
</style>