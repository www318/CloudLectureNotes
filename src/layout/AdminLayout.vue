<template>
  <el-container class="admin-layout">
    <!-- Header -->
    <el-header class="admin-header">
      <div class="header-left">
        <div class="logo" @click="$router.push('/admin')">
          <el-icon :size="28" color="#409EFF"><Cloudy /></el-icon>
          <span class="logo-text">云讲义管理后台</span>
        </div>
        <el-menu
          mode="horizontal"
          :default-active="activeTopMenu"
          class="top-nav-menu"
          router
        >
          <el-menu-item index="/admin/dashboard">仪表盘</el-menu-item>
          <el-menu-item index="/admin/users">用户管理</el-menu-item>
          <el-menu-item index="/admin/categories">分类管理</el-menu-item>
          <el-menu-item index="/admin/config">系统配置</el-menu-item>
          <el-menu-item index="/admin/stats">数据统计</el-menu-item>
        </el-menu>
      </div>

      <div class="header-right">
        <div class="status-indicator">
          <el-icon color="#67C23A"><CircleCheckFilled /></el-icon>
          <span class="status-text">系统运行正常</span>
        </div>
        <el-divider direction="vertical" />
        <el-dropdown trigger="click">
          <div class="admin-profile">
            <el-avatar :size="36" :src="userInfo.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin'" />
            <span class="admin-name">{{ userInfo.name }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>个人中心</el-dropdown-item>
              <el-dropdown-item>修改密码</el-dropdown-item>
              <el-dropdown-item>系统日志</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container class="admin-body">
      <!-- Sidebar -->
      <el-aside :width="isCollapse ? '64px' : '220px'" class="admin-sidebar">
        <div class="sidebar-title" v-if="!isCollapse">功能导航</div>
        <el-scrollbar>
          <el-menu
            :default-active="activeMenu"
            class="sidebar-el-menu"
            :collapse="isCollapse"
            router
            unique-opened
          >
            <el-sub-menu index="user-mgmt">
              <template #title>
                <el-icon><User /></el-icon>
                <span>用户管理</span>
              </template>
              <el-menu-item index="/admin/users">账号管理</el-menu-item>
              <el-menu-item index="/admin/users/import">批量导入</el-menu-item>
              <el-menu-item index="/admin/users/permissions">权限分配</el-menu-item>
            </el-sub-menu>

            <el-sub-menu index="cat-mgmt">
              <template #title>
                <el-icon><Files /></el-icon>
                <span>讲义分类管理</span>
              </template>
              <el-menu-item index="/admin/categories">分类树</el-menu-item>
              <el-menu-item index="/admin/categories/adjust">批量调整</el-menu-item>
              <el-menu-item index="/admin/categories/stats">分类统计</el-menu-item>
            </el-sub-menu>

            <el-sub-menu index="sys-config">
              <template #title>
                <el-icon><Setting /></el-icon>
                <span>系统配置</span>
              </template>
              <el-menu-item index="/admin/config/rules">权限规则</el-menu-item>
              <el-menu-item index="/admin/config/storage">存储配置</el-menu-item>
              <el-menu-item index="/admin/config/files">文件配置</el-menu-item>
              <el-menu-item index="/admin/config/params">参数配置</el-menu-item>
            </el-sub-menu>

            <el-sub-menu index="data-stats">
              <template #title>
                <el-icon><PieChart /></el-icon>
                <span>数据统计</span>
              </template>
              <el-menu-item index="/admin/stats/overview">平台概览</el-menu-item>
              <el-menu-item index="/admin/stats/subjects">学科维度</el-menu-item>
              <el-menu-item index="/admin/stats/师生">师生维度</el-menu-item>
              <el-menu-item index="/admin/stats/export">报表导出</el-menu-item>
            </el-sub-menu>

            <el-sub-menu index="ops-tools">
              <template #title>
                <el-icon><Tools /></el-icon>
                <span>运维工具</span>
              </template>
              <el-menu-item index="/admin/maintenance/cache">缓存清理</el-menu-item>
              <el-menu-item index="/admin/maintenance/logs">日志查看</el-menu-item>
              <el-menu-item index="/admin/maintenance/monitor">异常监控</el-menu-item>
            </el-sub-menu>
          </el-menu>
        </el-scrollbar>

        <div class="sidebar-footer" v-if="!isCollapse">
          <div class="version">V 2.1.0 Stable</div>
          <el-button link type="primary" size="small">在线客服</el-button>
        </div>
        
        <div class="collapse-btn" @click="isCollapse = !isCollapse">
          <el-icon><Expand v-if="isCollapse" /><Fold v-else /></el-icon>
        </div>
      </el-aside>

      <!-- Main -->
      <el-main class="admin-main">
        <div class="main-wrapper">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
        <el-footer class="admin-footer">
          <div class="footer-left">© 2026 云讲义学习平台 版权所有</div>
          <div class="footer-right">
            <el-button link>技术支持</el-button>
            <el-divider direction="vertical" />
            <el-button link>帮助中心</el-button>
          </div>
        </el-footer>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Cloudy, User, Files, Setting, PieChart, Tools, 
  CircleCheckFilled, ArrowDown, Expand, Fold
} from '@element-plus/icons-vue'
import * as UserAPI from '@/api/user'

const route = useRoute()
const router = useRouter()
const isCollapse = ref(false)

const userInfo = ref({
  name: '管理员',
  avatar: ''
})

onMounted(() => {
  fetchUserInfo()
})

async function fetchUserInfo() {
  try {
    const res: any = await UserAPI.getUserProfile()
    userInfo.value = res.data
  } catch (error) {
    console.error('获取用户信息失败', error)
  }
}

const activeMenu = computed(() => route.path)
const activeTopMenu = computed(() => {
  const pathParts = route.path.split('/')
  if (pathParts.length >= 3) {
    return `/admin/${pathParts[2]}`
  }
  return '/admin/dashboard'
})

const handleLogout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('role')
  localStorage.removeItem('user')
  router.push('/')
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
  background-color: #f5f7f9;
}

.admin-header {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #e6e8eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 40px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.logo-text {
  font-size: 18px;
  font-weight: bold;
  color: #2c3e50;
  white-space: nowrap;
}

.top-nav-menu {
  border-bottom: none;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #606266;
}

.admin-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background 0.2s;
}

.admin-profile:hover {
  background: #f5f7f9;
}

.admin-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.admin-body {
  height: calc(100vh - 60px);
}

.admin-sidebar {
  background: #fff;
  border-right: 1px solid #e6e8eb;
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
  position: relative;
}

.sidebar-title {
  padding: 16px 20px;
  font-size: 14px;
  font-weight: bold;
  color: #909399;
}

.sidebar-el-menu {
  border-right: none;
}

.sidebar-footer {
  padding: 16px 20px;
  border-top: 1px solid #f2f4f7;
  font-size: 12px;
}

.version {
  color: #c0c4cc;
  margin-bottom: 4px;
}

.collapse-btn {
  position: absolute;
  bottom: 80px;
  right: -12px;
  width: 24px;
  height: 24px;
  background: #fff;
  border: 1px solid #e6e8eb;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  z-index: 10;
}

.admin-main {
  padding: 20px;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
}

.main-wrapper {
  flex: 1;
}

.admin-footer {
  height: 40px;
  background: transparent;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #909399;
  font-size: 13px;
  padding: 0;
  margin-top: 20px;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>