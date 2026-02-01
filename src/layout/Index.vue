<template>
  <el-container class="layout-container">
    <!-- Header -->
    <el-header class="header">
      <div class="logo-container">
        <el-icon :size="24" color="#409EFF"><Cloudy /></el-icon>
        <span class="logo-text">云讲义学习平台</span>
      </div>
      
      <el-menu
        mode="horizontal"
        :default-active="activeMenu"
        class="top-menu"
        router
      >
        <el-menu-item index="/teacher/home">首页仪表盘</el-menu-item>
        <el-menu-item index="/teacher/lectures">我的讲义</el-menu-item>
        <el-menu-item index="/teacher/share">讲义分享</el-menu-item>
        <el-sub-menu index="/teacher/data-center">
          <template #title>学生数据</template>
          <el-menu-item index="/teacher/student-data">行为分析</el-menu-item>
          <el-menu-item index="/teacher/class-mgmt">班级管理</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/teacher/contacts">联系人</el-menu-item>
        <el-menu-item index="/teacher/messages">消息中心</el-menu-item>
        <el-menu-item index="/teacher/profile">个人中心</el-menu-item>
      </el-menu>

      <div class="header-right">
        <el-badge :value="2" class="notice-badge" @click="$router.push('/teacher/messages')">
          <el-icon :size="20"><Bell /></el-icon>
        </el-badge>
        <el-dropdown>
          <div class="user-info">
            <el-avatar :size="32" :src="userInfo.avatar || 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'" />
            <span class="username">{{ userInfo.name }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="$router.push('/teacher/profile')">个人信息</el-dropdown-item>
              <el-dropdown-item>修改密码</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container>
      <!-- Sidebar -->
      <el-aside :width="isCollapse ? '64px' : '200px'" class="aside">
        <div class="sidebar-header" v-if="!isCollapse">快速导航</div>
        <el-menu
          :default-active="activeMenu"
          class="sidebar-menu"
          :collapse="isCollapse"
          router
        >
          <el-sub-menu index="/teacher/lectures">
            <template #title>
              <el-icon><Document /></el-icon>
              <span>我的讲义</span>
            </template>
            <el-menu-item index="/teacher/lectures?tab=all">全部</el-menu-item>
            <el-menu-item index="/teacher/lectures?tab=published">已发布</el-menu-item>
            <el-menu-item index="/teacher/lectures?tab=unshared">未分享</el-menu-item>
            <el-menu-item index="/teacher/lectures?tab=trash">回收站</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="/teacher/share">
            <template #title>
              <el-icon><Share /></el-icon>
              <span>讲义分享</span>
            </template>
            <el-menu-item index="/teacher/share?type=target">指定分享</el-menu-item>
            <el-menu-item index="/teacher/share?type=public">公开分享</el-menu-item>
            <el-menu-item index="/teacher/share?type=history">分享记录</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="/teacher/student-data">
            <template #title>
              <el-icon><DataLine /></el-icon>
              <span>数据分析</span>
            </template>
            <el-menu-item index="/teacher/student-data">学生行为分析</el-menu-item>
            <el-menu-item index="/teacher/class-mgmt">班级管理</el-menu-item>
          </el-sub-menu>

          <el-menu-item index="/teacher/messages">
            <el-icon><ChatDotRound /></el-icon>
            <span>消息中心</span>
          </el-menu-item>

          <el-menu-item index="/teacher/contacts">
            <el-icon><User /></el-icon>
            <span>联系人</span>
          </el-menu-item>

          <el-sub-menu index="/teacher/tools">
            <template #title>
              <el-icon><Tools /></el-icon>
              <span>个人工具</span>
            </template>
            <el-menu-item index="/teacher/annotate">我的批注</el-menu-item>
            <el-menu-item index="/teacher/favorites">收藏夹</el-menu-item>
          </el-sub-menu>
        </el-menu>

        <div class="storage-info" v-if="!isCollapse">
          <div class="storage-label">存储空间 (2.8GB/10GB)</div>
          <el-progress :percentage="28" :stroke-width="8" :show-text="false" />
          <el-button link type="primary" size="small">扩容申请</el-button>
        </div>
      </el-aside>

      <!-- Main -->
      <el-main class="main">
        <div class="main-content-inner">
          <router-view v-slot="{ Component }">
            <transition name="fade-transform" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
        <footer class="footer">
          <p>© 2025 云讲义学习平台 | 技术支持：IT服务中心 | <el-button link>帮助中心</el-button></p>
        </footer>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Cloudy,
  Bell,
  ArrowDown,
  Document,
  Share,
  DataLine,
  Tools,
  ChatDotRound,
  User
} from '@element-plus/icons-vue'
import * as UserAPI from '@/api/user'

const route = useRoute()
const router = useRouter()
const isCollapse = ref(false)
const activeMenu = computed(() => route.path)

const userInfo = ref({
  name: '加载中...',
  avatar: ''
})

onMounted(() => {
  fetchUserInfo()
})

async function fetchUserInfo() {
  try {
    const res: any = await UserAPI.getUserProfile()
    userInfo.value = res
  } catch (error) {
    console.error('获取用户信息失败', error)
  }
}

const handleLogout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('role')
  localStorage.removeItem('user')
  router.push('/')
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #dcdfe6;
  padding: 0 20px;
  background-color: #fff;
  z-index: 10;
}

.logo-container {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-text {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.top-menu {
  flex: 1;
  margin: 0 40px;
  border-bottom: none;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.notice-badge {
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.username {
  font-size: 14px;
  color: #606266;
}

.aside {
  background-color: #fff;
  border-right: 1px solid #dcdfe6;
  display: flex;
  flex-direction: column;
  transition: width 0.3s;
}

.sidebar-header {
  padding: 15px 20px;
  font-size: 12px;
  font-weight: bold;
  color: #909399;
  text-transform: uppercase;
}

.sidebar-menu {
  border-right: none;
  flex: 1;
}

.storage-info {
  padding: 20px;
  border-top: 1px solid #f2f6fc;
}

.storage-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.main {
  background-color: #f5f7fa;
  padding: 24px;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
}

.main-content-inner {
  flex: 1;
  max-width: 1600px;
  margin: 0 auto;
  width: 100%;
}

.footer {
  margin-top: 40px;
  padding: 24px 0;
  text-align: center;
  color: #bfbfbf;
  font-size: 13px;
}

/* Transition */
.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.3s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>