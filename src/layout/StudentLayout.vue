<template>
  <div class="student-layout">
    <!-- 顶部导航栏 -->
    <header class="student-header">
      <div class="header-left">
        <button 
          class="sidebar-toggle" 
          @click="toggleSidebar"
          :class="{ 'active': sidebarCollapsed }"
        >
          <el-icon><Menu /></el-icon>
        </button>
        <div class="logo">
          <span class="logo-text">云讲义学习平台</span>
        </div>
        <nav class="main-nav">
          <router-link to="/student/lectures" class="nav-item" :class="{ 'active': currentPath === '/student/lectures' }">
            首页
          </router-link>
          <router-link to="/student/lectures" class="nav-item" :class="{ 'active': currentPath === '/student/lectures' }">
            讲义库
          </router-link>
          <router-link to="/student/favorites" class="nav-item" :class="{ 'active': currentPath === '/student/favorites' }">
            收藏夹
          </router-link>
          <router-link to="/student/messages" class="nav-item" :class="{ 'active': currentPath === '/student/messages' }">
            消息
            <span v-if="unreadMessages > 0" class="message-badge">{{ unreadMessages }}</span>
          </router-link>
          <router-link to="/student/profile" class="nav-item" :class="{ 'active': currentPath === '/student/profile' }">
            个人中心
          </router-link>
        </nav>
      </div>
      <div class="header-right">
        <button class="message-button">
          <el-icon><Bell /></el-icon>
          <span v-if="unreadMessages > 0" class="message-badge">{{ unreadMessages }}</span>
        </button>
        <div class="user-avatar">
          <el-dropdown>
            <el-avatar :size="32" :src="userInfo.avatar || 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'" />
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="navigateToProfile">个人中心</el-dropdown-item>
                <el-dropdown-item @click="navigateToSettings">设置</el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </header>
    
    <!-- 主要内容区 -->
    <div class="student-content">
      <!-- 左侧侧边栏 -->
      <aside class="student-sidebar" :class="{ 'collapsed': sidebarCollapsed }">
        <div class="sidebar-header">
          <h3>讲义分类导航</h3>
          <button class="collapse-button" @click="toggleSidebar">
            <el-icon>{{ sidebarCollapsed ? 'ArrowRight' : 'ArrowLeft' }}</el-icon>
          </button>
        </div>
        
        <!-- 树形分类导航 -->
        <div class="category-tree">
          <el-tree
            :data="categoryTree"
            node-key="id"
            :props="treeProps"
            @node-click="handleCategoryClick"
          />
        </div>
        
        <!-- 快捷入口 -->
        <div class="quick-access">
          <h4>快捷入口</h4>
          <ul>
            <li @click="navigateToRecent">
              <el-icon><Timer /></el-icon>
              <span>最近浏览</span>
            </li>
            <li @click="navigateToAnnotations">
              <el-icon><Edit /></el-icon>
              <span>我的批注</span>
            </li>
            <li @click="navigateToDownloads">
              <el-icon><Download /></el-icon>
              <span>下载中心</span>
            </li>
          </ul>
        </div>
        
        <!-- 搜索框 -->
        <div class="sidebar-search">
          <el-input
            v-model="sidebarSearchKeyword"
            placeholder="输入关键词搜索"
            @keyup.enter="handleSidebarSearch"
            prefix-icon="Search"
          />
        </div>
      </aside>
      
      <!-- 中间内容区 -->
      <main class="content-area">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
    
    <!-- 底部页脚 -->
    <footer class="student-footer">
      <div class="footer-content">
        <div class="copyright">
          © 2026 云讲义学习平台 版权所有
        </div>
        <div class="footer-links">
          <a href="#">帮助中心</a>
          <a href="#">使用指南</a>
          <a href="#">隐私政策</a>
        </div>
        <div class="mobile-tip">
          <el-icon><Smartphone /></el-icon>
          <span>支持移动端访问</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../store/modules/auth'
import { useAppStore } from '../store/modules/app'
import { Menu, Bell, ArrowLeft, ArrowRight, Timer, Edit, Download, Search } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const appStore = useAppStore()

// 状态管理
const sidebarCollapsed = ref(false)
const unreadMessages = ref(3) // 模拟未读消息数
const sidebarSearchKeyword = ref('')

// 计算当前路径
const currentPath = computed(() => route.path)

// 用户信息
const userInfo = computed(() => authStore.userInfo || {})

// 树形分类数据
const categoryTree = ref([
  {
    id: 1,
    label: '计算机',
    children: [
      {
        id: 11,
        label: '本科',
        children: [
          { id: 111, label: 'Java' },
          { id: 112, label: 'Python' },
          { id: 113, label: '前端开发' },
          { id: 114, label: '计算机网络' }
        ]
      },
      {
        id: 12,
        label: '研究生',
        children: [
          { id: 121, label: '人工智能' },
          { id: 122, label: '机器学习' },
          { id: 123, label: '数据结构' }
        ]
      }
    ]
  },
  {
    id: 2,
    label: '数学',
    children: [
      {
        id: 21,
        label: '本科',
        children: [
          { id: 211, label: '高等数学' },
          { id: 212, label: '线性代数' },
          { id: 213, label: '概率论' }
        ]
      }
    ]
  },
  {
    id: 3,
    label: '英语',
    children: [
      {
        id: 31,
        label: '本科',
        children: [
          { id: 311, label: '大学英语' },
          { id: 312, label: '专业英语' }
        ]
      }
    ]
  }
])

const treeProps = {
  children: 'children',
  label: 'label'
}

// 方法
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const handleCategoryClick = (data) => {
  console.log('Category clicked:', data)
  // 处理分类点击逻辑
  router.push(`/student/lectures?category=${data.id}`)
}

const handleSidebarSearch = () => {
  if (sidebarSearchKeyword.value.trim()) {
    router.push(`/student/lectures?keyword=${sidebarSearchKeyword.value}`)
  }
}

const navigateToRecent = () => {
  router.push('/student/recent')
}

const navigateToAnnotations = () => {
  router.push('/student/annotations')
}

const navigateToDownloads = () => {
  router.push('/student/downloads')
}

const navigateToProfile = () => {
  router.push('/student/profile')
}

const navigateToSettings = () => {
  router.push('/student/settings')
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

// 生命周期
onMounted(() => {
  // 初始化布局
  if (window.innerWidth < 768) {
    sidebarCollapsed.value = true
  }
})
</script>

<style scoped>
.student-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f7fa;
}

/* 顶部导航栏 */
.student-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 60px;
  padding: 0 20px;
  background-color: #fff;
  border-bottom: 1px solid #ebeef5;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.sidebar-toggle {
  width: 36px;
  height: 36px;
  border: none;
  background-color: transparent;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  transition: all 0.3s;
}

.sidebar-toggle:hover {
  background-color: #f0f2f5;
}

.logo {
  font-size: 18px;
  font-weight: bold;
  color: #1890ff;
}

.logo-text {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.main-nav {
  display: flex;
  gap: 20px;
}

.nav-item {
  padding: 8px 16px;
  color: #606266;
  text-decoration: none;
  border-radius: 4px;
  transition: all 0.3s;
  font-size: 14px;
  font-weight: 500;
}

.nav-item:hover {
  color: #1890ff;
  background-color: #ecf5ff;
}

.nav-item.active {
  color: #1890ff;
  background-color: #ecf5ff;
  border-bottom: 2px solid #1890ff;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.message-button {
  position: relative;
  width: 36px;
  height: 36px;
  border: none;
  background-color: transparent;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  transition: all 0.3s;
}

.message-button:hover {
  background-color: #f0f2f5;
}

.message-badge {
  position: absolute;
  top: 0;
  right: 0;
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  background-color: #f56c6c;
  color: #fff;
  font-size: 12px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-avatar {
  cursor: pointer;
}

/* 主要内容区 */
.student-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* 左侧侧边栏 */
.student-sidebar {
  width: 260px;
  background-color: #fff;
  border-right: 1px solid #ebeef5;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.student-sidebar.collapsed {
  width: 60px;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #ebeef5;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.collapse-button {
  width: 28px;
  height: 28px;
  border: none;
  background-color: transparent;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
}

.collapse-button:hover {
  background-color: #f0f2f5;
}

.category-tree {
  padding: 20px;
  flex: 1;
}

.quick-access {
  padding: 20px;
  border-top: 1px solid #ebeef5;
}

.quick-access h4 {
  margin: 0 0 15px 0;
  font-size: 14px;
  font-weight: bold;
  color: #303133;
}

.quick-access ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.quick-access li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  font-size: 14px;
  color: #606266;
}

.quick-access li:hover {
  background-color: #f5f7fa;
  color: #1890ff;
}

.sidebar-search {
  padding: 20px;
  border-top: 1px solid #ebeef5;
}

/* 中间内容区 */
.content-area {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #fafafa;
}

/* 底部页脚 */
.student-footer {
  background-color: #fff;
  border-top: 1px solid #ebeef5;
  padding: 20px;
  margin-top: auto;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  color: #909399;
}

.footer-links {
  display: flex;
  gap: 20px;
}

.footer-links a {
  color: #909399;
  text-decoration: none;
  transition: color 0.3s;
}

.footer-links a:hover {
  color: #1890ff;
}

.mobile-tip {
  display: flex;
  align-items: center;
  gap: 5px;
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
  .student-header {
    padding: 0 15px;
  }
  
  .main-nav {
    display: none;
  }
  
  .student-sidebar {
    position: fixed;
    left: 0;
    top: 60px;
    height: calc(100vh - 60px);
    z-index: 99;
    transform: translateX(-100%);
  }
  
  .student-sidebar:not(.collapsed) {
    transform: translateX(0);
  }
  
  .content-area {
    padding: 15px;
  }
  
  .footer-content {
    flex-direction: column;
    gap: 10px;
    text-align: center;
  }
}

@media (min-width: 769px) {
  .student-sidebar {
    transform: translateX(0) !important;
  }
}
</style>