<template>
  <aside
    class="app-sidebar"
    :class="{ 'collapsed': isCollapsed }"
    :style="{ width: sidebarWidth }"
  >
    <!-- 侧边栏内容 -->
    <div class="sidebar-content">
      <!-- 菜单列表 -->
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapsed"
        background-color="#fff"
        text-color="#303133"
        active-text-color="#409eff"
        :collapse-transition="false"
        class="sidebar-menu"
        @select="handleMenuSelect"
      >
        <!-- 管理员菜单 -->
        <template v-if="userRole === 'admin'">
          <el-sub-menu index="1" class="menu-group">
            <template #title>
              <el-icon><component :is="HomeFilled" /></el-icon>
              <span>仪表盘</span>
            </template>
            <el-menu-item index="/dashboard">
              <el-icon><component :is="HomeFilled" /></el-icon>
              <span>控制台</span>
            </el-menu-item>
            <el-menu-item index="/data-statistics">
              <el-icon><component :is="DataAnalysis" /></el-icon>
              <span>数据统计</span>
            </el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="2" class="menu-group">
            <template #title>
              <el-icon><component :is="User" /></el-icon>
              <span>用户管理</span>
            </template>
            <el-menu-item index="/user-management">
              <el-icon><component :is="User" /></el-icon>
              <span>用户列表</span>
            </el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="3" class="menu-group">
            <template #title>
              <el-icon><component :is="Menu" /></el-icon>
              <span>内容管理</span>
            </template>
            <el-menu-item index="/course-list">
              <el-icon><component :is="Document" /></el-icon>
              <span>课程列表</span>
            </el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="4" class="menu-group">
            <template #title>
              <el-icon><component :is="Setting" /></el-icon>
              <span>系统设置</span>
            </template>
            <el-menu-item index="/system-config">
              <el-icon><component :is="Setting" /></el-icon>
              <span>系统配置</span>
            </el-menu-item>
            <el-menu-item index="/category-management">
              <el-icon><component :is="Menu" /></el-icon>
              <span>分类管理</span>
            </el-menu-item>
          </el-sub-menu>
        </template>

        <!-- 教师菜单 -->
        <template v-else-if="userRole === 'teacher'">
          <el-sub-menu index="1" class="menu-group">
            <template #title>
              <el-icon><component :is="HomeFilled" /></el-icon>
              <span>仪表盘</span>
            </template>
            <el-menu-item index="/teacher-dashboard">
              <el-icon><component :is="HomeFilled" /></el-icon>
              <span>控制台</span>
            </el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="2" class="menu-group">
            <template #title>
              <el-icon><component :is="Document" /></el-icon>
              <span>讲义管理</span>
            </template>
            <el-menu-item index="/lecture-list">
              <el-icon><component :is="Document" /></el-icon>
              <span>讲义列表</span>
            </el-menu-item>
            <el-menu-item index="/upload-lecture">
              <el-icon><component :is="UploadFilled" /></el-icon>
              <span>上传讲义</span>
            </el-menu-item>
            <el-menu-item index="/share-management">
              <el-icon><component :is="Share" /></el-icon>
              <span>分享管理</span>
            </el-menu-item>
            <el-menu-item index="/annotation-editor">
              <el-icon><component :is="EditPen" /></el-icon>
              <span>批注编辑器</span>
            </el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="3" class="menu-group">
            <template #title>
              <el-icon><component :is="User" /></el-icon>
              <span>学生管理</span>
            </template>
            <el-menu-item index="/student-data">
              <el-icon><component :is="User" /></el-icon>
              <span>学生数据</span>
            </el-menu-item>
          </el-sub-menu>

          <el-menu-item index="/course-list" class="menu-item">
            <el-icon><component :is="Menu" /></el-icon>
            <span>课程列表</span>
          </el-menu-item>
        </template>

        <!-- 学生菜单 -->
        <template v-else-if="userRole === 'student'">
          <el-sub-menu index="1" class="menu-group">
            <template #title>
              <el-icon><component :is="HomeFilled" /></el-icon>
              <span>仪表盘</span>
            </template>
            <el-menu-item index="/student-dashboard">
              <el-icon><component :is="HomeFilled" /></el-icon>
              <span>控制台</span>
            </el-menu-item>
          </el-sub-menu>

          <el-menu-item index="/lecture-search" class="menu-item">
            <el-icon><component :is="Search" /></el-icon>
            <span>讲义搜索</span>
          </el-menu-item>

          <el-menu-item index="/my-collections" class="menu-item">
            <el-icon><component :is="Collection" /></el-icon>
            <span>我的收藏</span>
          </el-menu-item>

          <el-menu-item index="/my-annotations" class="menu-item">
            <el-icon><component :is="EditPen" /></el-icon>
            <span>我的批注</span>
          </el-menu-item>

          <el-menu-item index="/history" class="menu-item">
            <el-icon><component :is="Clock" /></el-icon>
            <span>浏览历史</span>
          </el-menu-item>
        </template>

        <!-- 通用菜单 -->
        <el-menu-item index="/profile" class="menu-item">
          <el-icon><component :is="User" /></el-icon>
          <span>个人中心</span>
        </el-menu-item>
      </el-menu>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '../../store/modules/app'
import { useAuthStore } from '../../store/modules/auth'
import {
  HomeFilled, Menu, Document, User, Setting, DataAnalysis, UploadFilled,
  Share, EditPen, Search, Collection, Clock
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const appStore = useAppStore()
const authStore = useAuthStore()

// 计算属性
const isCollapsed = computed(() => appStore.sidebarCollapsed)
const sidebarWidth = computed(() => isCollapsed.value ? '56px' : '220px')
const userRole = computed(() => {
  return authStore.userInfo?.role || localStorage.getItem('userRole') || 'student'
})

// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 方法
const handleMenuSelect = (index) => {
  router.push(index)
}
</script>

<style scoped>
.app-sidebar {
  background-color: #fff;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 99;
  transition: all 0.3s ease;
  overflow-y: auto;
  overflow-x: hidden;
}

.sidebar-content {
  padding: 20px 0;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.sidebar-menu {
  border-right: none;
  flex: 1;
}

.menu-group {
  margin-bottom: 8px;
}

.menu-group .el-sub-menu__title {
  font-weight: 500;
  color: #303133;
}

.menu-item {
  margin-bottom: 4px;
}

/* 滚动条样式 */
.app-sidebar::-webkit-scrollbar {
  width: 6px;
}

.app-sidebar::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.app-sidebar::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.app-sidebar::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 折叠状态样式 */
.app-sidebar.collapsed {
  overflow: visible;
}

.app-sidebar.collapsed .sidebar-content {
  padding: 20px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .app-sidebar {
    transform: translateX(-100%);
    transition: transform 0.3s ease;
  }
  
  .app-sidebar.open {
    transform: translateX(0);
  }
}
</style>