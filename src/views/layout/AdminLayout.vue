<template>
  <div class="admin-layout">
    <!-- 顶部导航栏 -->
    <div class="top-nav">
      <div class="nav-left">
        <div class="logo">
          <span class="logo-text">云讲义管理后台</span>
        </div>
        <div class="nav-buttons">
          <el-button 
            :type="activeNav === 'dashboard' ? 'primary' : 'default'" 
            size="small"
            @click="navigateTo('/admin/dashboard')"
            :class="{ 'active-nav': activeNav === 'dashboard' }"
          >
            仪表盘
          </el-button>
          <el-button 
            :type="activeNav === 'users' ? 'primary' : 'default'" 
            size="small"
            @click="navigateTo('/admin/users')"
            :class="{ 'active-nav': activeNav === 'users' }"
          >
            用户管理
          </el-button>
          <el-button 
            :type="activeNav === 'content' ? 'primary' : 'default'" 
            size="small"
            @click="navigateTo('/admin/content')"
            :class="{ 'active-nav': activeNav === 'content' }"
          >
            内容治理
          </el-button>
          <el-button 
            :type="activeNav === 'departments' ? 'primary' : 'default'" 
            size="small"
            @click="navigateTo('/admin/departments')"
            :class="{ 'active-nav': activeNav === 'departments' }"
          >
            班级与院系
          </el-button>
          <el-button 
            :type="activeNav === 'settings' ? 'primary' : 'default'" 
            size="small"
            @click="navigateTo('/admin/settings')"
            :class="{ 'active-nav': activeNav === 'settings' }"
          >
            系统设置
          </el-button>
          <el-button 
            :type="activeNav === 'data-center' ? 'primary' : 'default'" 
            size="small"
            @click="navigateTo('/admin/data-center')"
            :class="{ 'active-nav': activeNav === 'data-center' }"
          >
            数据中心
          </el-button>
        </div>
      </div>
      <div class="nav-right">
        <!-- 应急处理通道 -->
        <el-button size="small" type="danger" plain class="emergency-btn">
          <el-icon><Warning /></el-icon>
          应急处理
        </el-button>
        
        <!-- 安全模式徽章 -->
        <el-tooltip content="当前会话安全状态" placement="bottom">
          <div class="security-badge">
            <el-icon><Lock /></el-icon>
            安全模式
          </div>
        </el-tooltip>
        
        <!-- 消息通知 -->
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
        
        <!-- 用户信息 -->
        <el-dropdown>
          <div class="user-info">
            <el-avatar :size="32">{{ userInitial }}</el-avatar>
            <span class="user-name">{{ userName }}</span>
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item>个人中心</el-dropdown-item>
              <el-dropdown-item>修改密码</el-dropdown-item>
              <el-dropdown-item>安全设置</el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
    
    <!-- 主要内容区 -->
    <div class="main-container">
      <!-- 左侧侧边栏 -->
      <div class="sidebar" :class="{ 'collapsed': sidebarCollapsed }">
        <div class="sidebar-header">
          <el-button size="small" circle @click="toggleSidebar">
            <el-icon><Menu /></el-icon>
          </el-button>
          <h3 v-if="!sidebarCollapsed" class="sidebar-title">管理菜单</h3>
        </div>
        
        <el-menu
          :default-active="activeMenu"
          class="sidebar-menu"
          :collapse="sidebarCollapsed"
          @select="handleMenuSelect"
        >
          <!-- 仪表盘 -->
          <el-menu-item index="/admin/dashboard">
            <el-icon><PieChart /></el-icon>
            <template #title>仪表盘</template>
          </el-menu-item>
          
          <!-- 用户管理 -->
          <el-sub-menu index="users">
            <template #title>
              <el-icon><User /></el-icon>
              <span>用户管理</span>
            </template>
            <el-menu-item index="/admin/users/teachers">教师管理</el-menu-item>
            <el-menu-item index="/admin/users/students">学生管理</el-menu-item>
            <el-menu-item index="/admin/users/roles">角色权限</el-menu-item>
            <el-menu-item index="/admin/users/logs">操作日志</el-menu-item>
          </el-sub-menu>
          
          <!-- 内容治理 -->
          <el-sub-menu index="content">
            <template #title>
              <el-icon><Document /></el-icon>
              <span>内容治理</span>
            </template>
            <el-menu-item index="/admin/content/review">讲义审核</el-menu-item>
            <el-menu-item index="/admin/content/sensitive">敏感内容库</el-menu-item>
            <el-menu-item index="/admin/content/report">举报处理</el-menu-item>
            <el-menu-item index="/admin/content/annotation">批注巡查</el-menu-item>
          </el-sub-menu>
          
          <!-- 班级与院系 -->
          <el-sub-menu index="departments">
            <template #title>
              <el-icon><School /></el-icon>
              <span>班级与院系</span>
            </template>
            <el-menu-item index="/admin/departments/list">院系管理</el-menu-item>
            <el-menu-item index="/admin/departments/classes">班级管理</el-menu-item>
            <el-menu-item index="/admin/departments/assign">教师分配</el-menu-item>
          </el-sub-menu>
          
          <!-- 系统设置 -->
          <el-sub-menu index="settings">
            <template #title>
              <el-icon><Setting /></el-icon>
              <span>系统设置</span>
            </template>
            <el-menu-item index="/admin/settings/storage">存储策略</el-menu-item>
            <el-menu-item index="/admin/settings/security">安全策略</el-menu-item>
            <el-menu-item index="/admin/settings/notification">通知模板</el-menu-item>
            <el-menu-item index="/admin/settings/system">系统参数</el-menu-item>
          </el-sub-menu>
          
          <!-- 数据中心 -->
          <el-sub-menu index="data-center">
            <template #title>
              <el-icon><DataAnalysis /></el-icon>
              <span>数据中心</span>
            </template>
            <el-menu-item index="/admin/data-center/dashboard">平台数据看板</el-menu-item>
            <el-menu-item index="/admin/data-center/resources">资源使用分析</el-menu-item>
            <el-menu-item index="/admin/data-center/export">导出管理</el-menu-item>
          </el-sub-menu>
        </el-menu>
        
        <!-- 环境标识 -->
        <div class="environment-info">
          <div class="env-badge" :class="currentEnvironment === 'prod' ? 'prod' : 'test'">
            <el-icon v-if="currentEnvironment === 'prod'"><Check /></el-icon>
            <el-icon v-else><Warning /></el-icon>
            <span v-if="!sidebarCollapsed">{{ currentEnvironment === 'prod' ? '生产环境' : '测试环境' }}</span>
          </div>
          <el-button v-if="!sidebarCollapsed" size="small" type="info" plain class="env-toggle-btn">
            {{ currentEnvironment === 'prod' ? '切换测试环境' : '切换生产环境' }}
          </el-button>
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
    
    <!-- 应急处理弹窗 -->
    <el-dialog
      v-model="emergencyDialogVisible"
      title="🚨 应急处理"
      width="600px"
    >
      <div class="emergency-content">
        <el-alert
          title="⚠️ 紧急操作请谨慎执行"
          type="error"
          :closable="false"
          class="emergency-alert"
        />
        <div class="emergency-actions">
          <el-button size="small" type="danger" @click="handleEmergencyAction('freeze')">
            <el-icon><Lock /></el-icon>
            紧急冻结账号
          </el-button>
          <el-button size="small" type="danger" @click="handleEmergencyAction('clean')">
            <el-icon><Delete /></el-icon>
            清理异常数据
          </el-button>
          <el-button size="small" type="warning" @click="handleEmergencyAction('restart')">
            <el-icon><Refresh /></el-icon>
            服务重启
          </el-button>
          <el-button size="small" type="primary" @click="handleEmergencyAction('contact')">
            <el-icon><Phone /></el-icon>
            联系运维
          </el-button>
        </div>
        <div class="emergency-info">
          <h4>操作说明：</h4>
          <ul>
            <li>冻结范围：单账号/全院系/全校</li>
            <li>清理策略：保留最近7天数据</li>
            <li>重启提示：将导致5分钟服务中断</li>
            <li>联系运维：工作时间10分钟内响应</li>
          </ul>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../store/modules/auth'
import {
  Bell, Menu, PieChart, User, Document, School,
  Setting, DataAnalysis, Lock, Warning, Refresh, Phone,
  ArrowDown, Check
} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// 状态变量
const sidebarCollapsed = ref(false)
const emergencyDialogVisible = ref(false)
const currentEnvironment = ref('prod') // prod 或 test

// 通知数据
const notificationCount = ref(8)
const recentNotifications = ref([
  { id: 1, title: '检测到3份讲义含敏感词', time: '10分钟前' },
  { id: 2, title: '存储使用率达85%', time: '30分钟前' },
  { id: 3, title: '今日新增教师账号申请5个', time: '1小时前' },
  { id: 4, title: '学生张三异常登录', time: '2小时前' },
  { id: 5, title: '系统备份完成', time: '3小时前' }
])

// 当前激活的导航
const activeNav = computed(() => {
  const path = route.path
  if (path.includes('dashboard')) return 'dashboard'
  if (path.includes('users')) return 'users'
  if (path.includes('content')) return 'content'
  if (path.includes('departments')) return 'departments'
  if (path.includes('settings')) return 'settings'
  if (path.includes('data-center')) return 'data-center'
  return 'dashboard'
})

// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path
})

// 用户名
const userName = computed(() => {
  return authStore.userInfo?.name || '管理员'
})

// 用户头像初始化
const userInitial = computed(() => {
  return userName.value.charAt(0).toUpperCase()
})

// 切换侧边栏
const toggleSidebar = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

// 处理菜单选择
const handleMenuSelect = (key) => {
  router.push(key)
}

// 导航到指定路径
const navigateTo = (path) => {
  router.push(path)
}

// 处理退出登录
const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

// 处理应急操作
const handleEmergencyAction = (action) => {
  switch (action) {
    case 'freeze':
      ElMessage({
        message: '账号冻结功能已触发',
        type: 'warning'
      })
      break
    case 'clean':
      ElMessage({
        message: '异常数据清理功能已触发',
        type: 'warning'
      })
      break
    case 'restart':
      ElMessage({
        message: '服务重启功能已触发',
        type: 'warning'
      })
      break
    case 'contact':
      ElMessage({
        message: '运维联系功能已触发',
        type: 'info'
      })
      break
  }
  emergencyDialogVisible.value = false
}

// 检查登录状态
const checkLoginStatus = () => {
  if (!authStore.isLoggedIn) {
    router.push('/login')
    return false
  }
  return true
}

// 组件挂载
onMounted(() => {
  checkLoginStatus()
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f7fa;
}

/* 顶部导航栏 */
.top-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 64px;
  background-color: #fff;
  border-bottom: 1px solid #ebeef5;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 30px;
}

.logo {
  font-size: 18px;
  font-weight: bold;
  color: #722ED1;
}

.logo-text {
  margin-left: 8px;
}

.nav-buttons {
  display: flex;
  gap: 10px;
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
  height: 2px;
  background-color: #722ED1;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.security-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  background-color: #f0f5ff;
  border: 1px solid #adc6ff;
  border-radius: 16px;
  font-size: 12px;
  color: #1890ff;
  cursor: pointer;
  transition: all 0.3s ease;
}

.security-badge:hover {
  background-color: #e6f7ff;
  border-color: #91d5ff;
}

.emergency-btn {
  color: #f56c6c;
  border-color: #f56c6c;
}

.emergency-btn:hover {
  background-color: #fef0f0;
}

.notification-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  font-size: 10px;
  line-height: 16px;
  text-align: center;
  border-radius: 8px;
  background-color: #f56c6c;
  color: #fff;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 12px;
  border-radius: 20px;
  transition: all 0.3s ease;
}

.user-info:hover {
  background-color: #f5f7fa;
}

.user-name {
  font-size: 14px;
  color: #303133;
}

/* 主要内容区 */
.main-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* 左侧侧边栏 */
.sidebar {
  width: 240px;
  background-color: #fff;
  border-right: 1px solid #ebeef5;
  transition: all 0.3s ease;
  overflow-y: auto;
}

.sidebar.collapsed {
  width: 64px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #ebeef5;
}

.sidebar-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.sidebar-menu {
  margin-top: 16px;
}

.sidebar-menu .el-menu-item {
  height: 48px;
  line-height: 48px;
}

.sidebar-menu .el-sub-menu__title {
  height: 48px;
  line-height: 48px;
}

/* 环境标识 */
.environment-info {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  border-top: 1px solid #ebeef5;
  background-color: #fff;
}

.env-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
  margin-bottom: 12px;
}

.env-badge.prod {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
  color: #52c41a;
}

.env-badge.test {
  background-color: #fff7e6;
  border: 1px solid #ffd591;
  color: #fa8c16;
}

.env-toggle-btn {
  width: 100%;
  font-size: 12px;
}

/* 右侧内容区 */
.content-area {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background-color: #f5f7fa;
}

/* 应急处理弹窗 */
.emergency-content {
  padding: 20px 0;
}

.emergency-alert {
  margin-bottom: 20px;
}

.emergency-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.emergency-info {
  margin-top: 20px;
}

.emergency-info h4 {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}

.emergency-info ul {
  padding-left: 20px;
  font-size: 12px;
  color: #606266;
  line-height: 1.8;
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
@media (max-width: 1200px) {
  .nav-buttons {
    gap: 5px;
  }
  
  .nav-buttons .el-button {
    padding: 0 12px;
  }
  
  .sidebar {
    width: 200px;
  }
  
  .sidebar.collapsed {
    width: 64px;
  }
}

@media (max-width: 768px) {
  .top-nav {
    padding: 0 16px;
  }
  
  .nav-left {
    gap: 16px;
  }
  
  .logo-text {
    display: none;
  }
  
  .nav-buttons {
    display: none;
  }
  
  .nav-right {
    gap: 12px;
  }
  
  .user-name {
    display: none;
  }
  
  .sidebar {
    position: fixed;
    left: 0;
    top: 64px;
    bottom: 0;
    z-index: 1000;
    width: 240px;
    transform: translateX(0);
  }
  
  .sidebar.collapsed {
    transform: translateX(-100%);
  }
  
  .content-area {
    padding: 16px;
  }
}
</style>